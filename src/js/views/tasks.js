/** Сторінка «Мої завдання»: прогрес, вкладки статусу, пошук і список. */
window.EduTask = window.EduTask || {};
window.EduTask.views = window.EduTask.views || {};

(function (app) {
  const D = Domain;
  const { icon } = app.icons;
  const { $, esc, btn, iconButton } = app.ui;
  const v = app.views;

  const TABS = [
    ['', 'Усі'],
    ['open', 'Активні'],
    ['done', 'Виконані'],
    ['late', 'Прострочені'],
  ];

  function tasks() {
    const { db, q } = app.state;
    $('#main').innerHTML =
      v.heading('Мої завдання') +
      v.progress(db.tasks) +
      `<div class="bar">
    <div id="tabs"></div><label class="search">${icon('search', 18)}<input type="search" aria-label="Пошук завдань" placeholder="Пошук" value="${esc(q)}"></label>
    ${iconButton('filters', 'filter', 'Фільтри й сортування')}</div><div id="results"></div>`;
    $('.search input').oninput = (event) => {
      app.state.q = event.target.value;
      results();
    };
    results();
  }

  function activeFilters() {
    const { course, state, sort } = app.state;
    const parts = [course, state === 'new' ? 'Нові' : '', sort === 'due' ? 'За дедлайном' : ''].filter(Boolean);
    return `<div class="tags">${esc(parts.join(' · '))}${btn('reset', 'x', 'Скинути')}</div>`;
  }

  /** Перемальовує лише вкладки та список, щоб не втрачати фокус у полі пошуку. */
  function results() {
    const { db, course, state, q, sort } = app.state;
    const list = D.filter(db.tasks, { course, state, q, sort }, Date.now());

    $('#tabs').innerHTML = TABS.map(([value, name]) => {
      const count = value === '' ? `<small>${db.tasks.length}</small>` : '';
      return btn('tab', '', name + count, state === value ? 'on' : '', `data-state="${value}"`);
    }).join('');

    const filtered = course || sort !== 'created' || state === 'new';
    const body = db.tasks.length
      ? v.rows(list, 'Нічого не знайдено', btn('reset', '', 'Скинути фільтри', 'secondary'))
      : v.rows([], 'Завдань поки немає', btn('add', 'plus', 'Нове завдання', 'primary'));
    $('#results').innerHTML = (filtered ? activeFilters() : '') + body;
  }

  Object.assign(app.views, { tasks, results });
})(window.EduTask);
