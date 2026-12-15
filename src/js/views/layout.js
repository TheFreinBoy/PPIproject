/** Бічне меню, верхня панель, нижня навігація та спільні блоки сторінок. */
window.EduTask = window.EduTask || {};
window.EduTask.views = window.EduTask.views || {};

(function (app) {
  const D = Domain;
  const { icon, logo, art } = app.icons;
  const { $, esc, btn, iconButton, dot, format, capitalize, deadline, badge } = app.ui;

  const PAGES = [
    ['tasks', 'list', 'Завдання'],
    ['calendar', 'calendar', 'Календар'],
    ['stats', 'stats', 'Статистика'],
    ['profile', 'user', 'Профіль'],
  ];

  function sidebarCourses() {
    const { db, course, page } = app.state;
    return app.data
      .courses()
      .map((c, i) => {
        const open = db.tasks.filter((t) => t.course === c && !t.done).length;
        const selected = course === c && page === 'tasks' ? 'selected' : '';
        return btn('course', '', `${dot(c)}<span>${esc(c)}</span><small>${open}</small>`, selected, `data-i="${i}"`);
      })
      .join('');
  }

  function updateBell() {
    const soon = app.state.db.tasks.some((t) => D.soon(t, Date.now()));
    $('#top [data-act=alerts]').classList.toggle('lit', soon);
  }

  function chrome() {
    const { db, page } = app.state;
    const nav = PAGES.map(([id, iconName, label]) =>
      btn('nav', iconName, label, page === id ? 'active' : '', `data-page="${id}"`),
    );
    const initials = db.name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => [...part][0])
      .join('')
      .toUpperCase();

    $('#side').innerHTML =
      logo +
      `<nav>${nav.slice(0, 3).join('')}</nav><h4>Дисципліни</h4><section>${sidebarCourses()}</section>
    <button class="profile" data-act="nav" data-page="profile"><b class="avatar">${esc(initials)}</b><span>${esc(db.name)}<small>${esc(db.group)}</small></span>${icon('next', 16)}</button>`;

    $('#mobile').innerHTML = nav.join('');

    const date = capitalize(format(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' }));
    $('#top').innerHTML =
      logo +
      `<span class="date">${icon('calendar', 18)}${date}</span>
    ${btn('export', 'export', '<span>Експорт CSV</span>', 'export', 'aria-label="Експорт CSV"')}
    ${iconButton('alerts', 'bell', 'Нагадування')}`;
    updateBell();
  }

  const heading = (title) => `<div class="heading"><h1>${title}</h1>${btn('add', 'plus', 'Нове завдання', 'primary')}</div>`;

  function progress(list) {
    const { percent, done, total } = D.stats(list);
    return `<section class="progress">${art}<div><div class="between"><strong>Мій прогрес</strong><b>${percent}%</b></div>
    <progress max="100" value="${percent}" aria-label="Відсоток виконання"></progress>
    <span>Виконано <b>${done} із ${total}</b> завдань</span></div></section>`;
  }

  function taskRow(t) {
    const toggleLabel = t.done ? 'Повернути до роботи' : 'Виконано';
    return `<article data-id="${t.id}" class="${D.status(t, Date.now())}">
    <button class="tick" data-act="toggle" aria-label="${toggleLabel}: ${esc(t.name)}" aria-pressed="${t.done}">${t.done ? icon('check', 16) : ''}</button>
    <button class="task" data-act="detail"><span class="about"><strong>${esc(t.name)}</strong><small>${dot(t.course)}${esc(t.course)}</small></span>
      <span class="due">${icon('clock', 16)}${deadline(t)}</span>${badge(t)}</button>
    ${iconButton('actions', 'more', 'Дії: ' + t.name)}
  </article>`;
  }

  function rows(list, emptyText = 'Нічого не знайдено', emptyAction = '') {
    if (!list.length) return `<div class="empty">${icon('book', 34)}<h3>${emptyText}</h3>${emptyAction}</div>`;
    return `<div class="rows">${list.map(taskRow).join('')}</div>`;
  }

  Object.assign(app.views, { chrome, updateBell, heading, progress, rows });
})(window.EduTask);
