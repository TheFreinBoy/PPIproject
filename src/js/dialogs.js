/** Діалоги: створення й редагування, деталі, нагадування, видалення, фільтри, профіль. */
window.EduTask = window.EduTask || {};

(function (app) {
  const D = Domain;
  const { icon } = app.icons;
  const { $, modal, esc, btn, dot, deadline, badge, toast, popup, form, select } = app.ui;
  const { save } = app.storage;
  const NEW_COURSE = '+new';

  function initialDate(task, isNew) {
    if (task.due != null) return D.kyiv(task.due).split(' ');
    if (isNew && app.state.page === 'calendar') return [app.state.day, '23:59'];
    return ['', ''];
  }

  function initialCourse(task) {
    if (task) return task.course;
    return app.state.page === 'tasks' ? app.state.course : '';
  }

  /** Форма завдання. Без аргументу створює нове. */
  function edit(task) {
    const isNew = !task;
    const old = task || { id: app.data.uid(), done: false, enabled: true };
    const [date, time] = initialDate(old, isNew);
    const courseOptions = [
      ['', 'Оберіть дисципліну'],
      ...app.data.courses().map((c) => [c, c]),
      [NEW_COURSE, '＋ Додати дисципліну'],
    ];

    form(
      isNew ? 'Нове завдання' : 'Редагувати завдання',
      `
  <label>Назва завдання *<input autofocus name="name" placeholder="Введіть назву" value="${esc(old.name)}"></label>
  <label>Опис<textarea rows="3" name="desc" placeholder="Додайте деталі">${esc(old.desc)}</textarea></label>
  ${select('Дисципліна *', 'course', courseOptions, initialCourse(task))}
  <label hidden id="custom">Нова дисципліна<input name="custom" maxlength="60" placeholder="Назва дисципліни"></label>
  <div class="between"><b>Дедлайн · Київ</b>${btn('clearDate', '', 'Очистити')}</div>
  <div class="dates"><input type="date" name="day" min="1900-01-01" max="9999-12-31" aria-label="Дата" value="${date}"><input type="time" name="time" aria-label="Час" value="${time}"></div>
  <label class="switch"><input name="enabled" type="checkbox" ${old.enabled ? 'checked' : ''}>Нагадати за 24 години</label>`,
      'Зберегти',
      (f) => submitTask(old, isNew, f),
    );

    $('select[name=course]').onchange = (event) => {
      $('#custom').hidden = event.target.value !== NEW_COURSE;
      if (!$('#custom').hidden) $('#custom input').focus();
    };
  }

  function submitTask(old, isNew, f) {
    const { db, page } = app.state;
    const fields = {
      name: f.name,
      desc: f.desc.trim(),
      course: f.course === NEW_COURSE ? f.custom : f.course,
      enabled: !!f.enabled,
      due: D.instant(f.day, f.time),
    };
    if (fields.course.trim() === NEW_COURSE) throw Error('Введіть іншу назву дисципліни');

    const value = D.change(old, fields);
    // created строго зростає, щоб нове завдання завжди було першим.
    if (isNew) value.created = Math.max(Date.now(), (db.tasks[0]?.created || 0) + 1);

    const tasks = [value, ...db.tasks.filter((a) => a.id !== old.id)].sort((a, b) => b.created - a.created);
    if (!save({ ...db, tasks })) return;

    if (page === 'calendar' && value.due != null) {
      app.state.day = D.dateKey(value.due);
      app.state.month = app.state.day.slice(0, 7);
      app.go(page);
    } else {
      app.go('tasks');
    }
    toast(isNew ? 'Завдання створено' : 'Зміни збережено');
  }

  /** Деталі завдання або коротке меню дій (menu = true). */
  function detail(task, menu = false) {
    const info = menu
      ? ''
      : `${badge(task)}<p class="desc">${esc(task.desc || 'Без опису')}</p>
    <div class="meta">${dot(task.course)}${esc(task.course)}</div>
    <div class="meta">${icon('clock', 17)}${deadline(task, true)}</div>
    ${task.due != null ? `<div class="meta">${icon('bell', 17)}${task.enabled ? 'Нагадування за 24 години' : 'Нагадування вимкнено'}</div>` : ''}`;

    popup(
      menu ? 'Дії із завданням' : 'Деталі завдання',
      `<section data-id="${task.id}"><h3>${esc(task.name)}</h3>
  ${info}
    <div class="stack">${btn('toggle', task.done ? 'undo' : 'check', task.done ? 'Повернути до роботи' : 'Виконано', 'primary')}
    ${btn('edit', 'edit', 'Редагувати', 'secondary')}${btn('delete', 'trash', 'Видалити', 'danger')}</div></section>`,
    );
  }

  /** Нагадування. auto = true — лише ті, що ще не показувались для поточного строку. */
  function alerts(auto = false) {
    const { db } = app.state;
    const now = Date.now();
    const list = db.tasks.filter((t) => (auto ? D.notify(t, now) : D.soon(t, now))).sort((a, b) => a.due - b.due);
    if (auto && !list.length) return;

    const items = list
      .map((t) => `<button class="alert" data-id="${t.id}" data-act="detail"><strong>${esc(t.name)}</strong><small>${deadline(t)}</small></button>`)
      .join('');
    popup(
      'Нагадування',
      list.length ? '<p>До дедлайну залишилося не більше доби.</p>' + items : '<p>На найближчі 24 години нагадувань немає.</p>',
    );

    if (list.some((t) => t.shown !== t.due)) {
      save({ ...db, tasks: db.tasks.map((t) => (list.includes(t) ? { ...t, shown: t.due } : t)) });
    }
  }

  /** Видалення одного завдання або (без аргументу) усіх демонстраційних. */
  function remove(task) {
    const text = task
      ? `<p>«${esc(task.name)}» буде видалено без можливості відновлення.</p>`
      : '<p>Буде видалено всі початкові приклади, включно зі змінами в них. Створені вами завдання залишаться.</p>';
    form(
      task ? 'Видалити завдання?' : 'Прибрати приклади?',
      text,
      'Видалити',
      () => {
        const { db } = app.state;
        const tasks = db.tasks.filter((a) => (task ? a.id !== task.id : !a.demo));
        if (save({ ...db, tasks })) {
          app.go('tasks');
          toast(task ? 'Завдання видалено' : 'Приклади видалено');
        }
      },
      'danger',
    );
  }

  function filters() {
    const { course, state, sort } = app.state;
    form(
      'Фільтри й сортування',
      select('Дисципліна', 'course', [['', 'Усі дисципліни'], ...app.data.courses().map((c) => [c, c])], course) +
        select('Статус', 'state', [['', 'Усі статуси'], ['open', 'Активні'], ['new', 'Нові'], ['done', 'Виконані'], ['late', 'Прострочені']], state) +
        select('Порядок', 'sort', [['created', 'Спочатку нові'], ['due', 'Найближчі дедлайни']], sort) +
        btn('reset', 'undo', 'Скинути фільтри'),
      'Застосувати',
      (f) => {
        Object.assign(app.state, { course: f.course, state: f.state, sort: f.sort });
        modal.close();
        app.render();
      },
    );
  }

  function personal() {
    const { db } = app.state;
    form(
      'Мій профіль',
      `<label>Ім’я<input autofocus name="name" maxlength="60" value="${esc(db.name)}"></label>
      <label>Група<input name="group" maxlength="40" value="${esc(db.group)}"></label>`,
      'Зберегти',
      (f) => {
        if (!f.name.trim()) throw Error('Введіть ім’я');
        if (save({ ...db, name: f.name.trim(), group: f.group.trim() })) {
          modal.close();
          app.render();
        }
      },
    );
  }

  function downloadCsv() {
    const blob = new Blob([D.csv(app.state.db.tasks, Date.now())], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'EduTask-' + app.data.today() + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  app.dialogs = { edit, detail, alerts, remove, filters, personal, downloadCsv };
})(window.EduTask);
