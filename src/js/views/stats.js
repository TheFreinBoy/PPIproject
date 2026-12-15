/** Сторінка «Статистика»: загальні числа та розподіл за дисциплінами. */
window.EduTask = window.EduTask || {};
window.EduTask.views = window.EduTask.views || {};

(function (app) {
  const D = Domain;
  const { icon } = app.icons;
  const { $, esc, dot } = app.ui;
  const v = app.views;

  function statistics() {
    const { tasks } = app.state.db;
    const s = D.stats(tasks);
    const late = D.filter(tasks, { state: 'late' }, Date.now()).length;
    const numbers = [
      ['Усього', s.total],
      ['Виконано', s.done],
      ['Не виконано', s.left],
      ['Прострочено', late],
    ]
      .map(([name, value]) => `<div class="card">${name}<strong>${value}</strong></div>`)
      .join('');

    const byCourse = app.data
      .courses()
      .map((c, i) => {
        const cs = D.stats(tasks.filter((t) => t.course === c));
        return `<button class="stat" data-act="course" data-i="${i}">${dot(c)}<span>${esc(c)}</span>${cs.done} із ${cs.total}${icon('next', 16)}</button>`;
      })
      .join('');

    $('#main').innerHTML =
      v.heading('Статистика') +
      v.progress(tasks) +
      `<div class="numbers">${numbers}</div><h3>За дисциплінами</h3><section class="card">${byCourse}</section>`;
  }

  Object.assign(app.views, { stats: statistics });
})(window.EduTask);
