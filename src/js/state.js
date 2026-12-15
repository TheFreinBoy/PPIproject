/** Стан застосунку: дані користувача та поточні фільтри інтерфейсу. */
window.EduTask = window.EduTask || {};

(function (app) {
  const D = Domain;

  const DEFAULT_COURSES = ['Програмування', 'Бази даних', 'Вища математика', 'Англійська мова', 'Вебдизайн'];
  const PALETTE = ['#bf9afb', '#62c9fd', '#ffb573', '#68dfc1', '#ff91af', '#d4eb71', '#a1a8ff'];

  const today = () => D.dateKey(Date.now());
  const uid = () => crypto.getRandomValues(new Uint32Array(4)).join('-');

  const state = {
    db: null,
    page: 'tasks',
    course: '',
    state: '',
    q: '',
    sort: 'created',
    day: today(),
    month: today().slice(0, 7),
  };

  /** Стандартні дисципліни плюс ті, що користувач додав сам. */
  const courses = () => [...new Set([...DEFAULT_COURSES, ...state.db.tasks.map((t) => t.course)])];

  const courseColor = (course) => PALETTE[courses().indexOf(course) % PALETTE.length];

  function resetFilters() {
    state.course = '';
    state.state = '';
    state.q = '';
    state.sort = 'created';
  }

  // [назва, індекс дисципліни, зсув у днях, час, опис, виконано]
  const DEMO_ROWS = [
    ['Лабораторна №3: тестування ПЗ', 0, 0, '23:59', 'Підготувати тести для EduTask і додати результати до звіту.'],
    ['Спроєктувати ER-діаграму', 1, 1, '16:00', 'Визначити сутності та зв’язки між таблицями.'],
    ['Розв’язати задачі з інтегралів', 2, -1, '18:30', 'Вправи 12–18 із практикуму.'],
    ['Підготувати презентацію «My career»', 3, 2, '14:00', 'Підготувати 5 слайдів і усну доповідь.'],
    ['Прототип мобільного застосунку', 4, -2, '12:00', 'Зібрати інтерактивний прототип у Figma.', true],
    ['Практична №4: SQL-запити', 1, 4, '10:00', 'Використати JOIN та GROUP BY.'],
    ['Реалізувати пошук завдань', 0, -3, '15:30', 'Перевірити пошук без урахування регістру.', true],
    ['Повторити часи англійської мови', 3, -4, '10:00', 'Виконати вправи з підручника.', true],
  ];

  function demo() {
    const tasks = DEMO_ROWS.map(([name, courseIndex, offset, time, desc, done = false], i) => {
      const due = D.instant(D.shift(today(), offset), time);
      return {
        id: uid(),
        name,
        course: DEFAULT_COURSES[courseIndex],
        desc,
        due,
        done,
        created: Date.now() - i * 60000,
        enabled: true,
        shown: D.dateKey(due) === today() ? due : null,
        demo: true,
      };
    });
    return { name: 'Олександр Шевченко', group: 'КС-23', tasks };
  }

  app.state = state;
  app.data = { courses, courseColor, resetFilters, demo, today, uid };
})(window.EduTask);
