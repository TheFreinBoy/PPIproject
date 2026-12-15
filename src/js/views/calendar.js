/** Сторінка «Календар»: сітка місяця та дедлайни обраного дня. */
window.EduTask = window.EduTask || {};
window.EduTask.views = window.EduTask.views || {};

(function (app) {
  const D = Domain;
  const { $, btn, iconButton, dot, format, capitalize } = app.ui;
  const v = app.views;

  const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
  const CELLS = 42; // 6 тижнів

  const dueOn = (key) => app.state.db.tasks.filter((t) => t.due != null && D.dateKey(t.due) === key);

  function dayCell(key) {
    const { day, month } = app.state;
    const tasks = dueOn(key);
    let cls = '';
    if (key === day) cls = 'picked';
    else if (key === app.data.today()) cls = 'today';
    else if (key.slice(0, 7) !== month) cls = 'muted';
    const dots = tasks.slice(0, 4).map((t) => dot(t.course)).join('');
    return `<button data-act="day" data-date="${key}" class="${cls}" aria-label="${key}, завдань: ${tasks.length}">${+key.slice(-2)}<span>${dots}</span></button>`;
  }

  function calendar() {
    const { day, month } = app.state;
    const first = month + '-01';
    const offset = (new Date(first + 'T12:00Z').getUTCDay() + 6) % 7; // понеділок — перший день
    const days = Array.from({ length: CELLS }, (_, i) => dayCell(D.shift(first, i - offset)));
    const title = capitalize(format(D.instant(first, '12:00'), { month: 'long', year: 'numeric' }));
    const dayTasks = dueOn(day).sort((a, b) => a.due - b.due);

    $('#main').innerHTML =
      v.heading('Календар') +
      `<section class="card"><div class="between">${iconButton('prev', 'back', 'Попередній місяць')}
    <h3>${title}</h3>${iconButton('next', 'next', 'Наступний місяць')}</div>
    <div class="grid">${WEEKDAYS.map((d) => '<small>' + d + '</small>').join('')}${days.join('')}</div></section>
    <div class="between"><h3>${format(D.instant(day, '12:00'), { day: 'numeric', month: 'long' })}</h3>${btn('today', '', 'Сьогодні', 'secondary')}</div>` +
      v.rows(dayTasks, 'На цей день дедлайнів немає');
  }

  Object.assign(app.views, { calendar });
})(window.EduTask);
