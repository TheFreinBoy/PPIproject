/** Сторінка «Профіль»: ім’я, група, експорт і прибирання демо-даних. */
window.EduTask = window.EduTask || {};
window.EduTask.views = window.EduTask.views || {};

(function (app) {
  const { $, esc, btn } = app.ui;

  function profile() {
    const { db } = app.state;
    const cleanup = db.tasks.some((t) => t.demo)
      ? btn('cleanup', 'trash', 'Прибрати демонстраційні завдання', 'danger')
      : '';
    $('#main').innerHTML = `<h1>Профіль</h1><div class="card"><h2>${esc(db.name)}</h2><p>${esc(db.group)}</p>${btn('personal', 'edit', 'Редагувати профіль', 'secondary')}</div>
  <div class="card"><h3>Дані та налаштування</h3><p>Завдання зберігаються лише в цьому браузері. Час дедлайнів — київський. Нагадування з’являються в застосунку за добу до дедлайну.</p>
  ${btn('export', 'export', 'Експорт CSV', 'secondary')}
  ${cleanup}</div>`;
  }

  Object.assign(app.views, { profile });
})(window.EduTask);
