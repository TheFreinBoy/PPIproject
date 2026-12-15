/** Точка входу: навігація, обробка кліків, завантаження й періодичне оновлення. */
window.EduTask = window.EduTask || {};

(function (app) {
  'use strict';

  const D = Domain;
  const { $, modal, toast } = app.ui;
  const { views, dialogs, state } = app;
  const REFRESH_MS = 30000;

  function render() {
    views.chrome();
    views[state.page]();
  }

  function go(page) {
    state.page = page;
    app.data.resetFilters();
    modal.close();
    render();
    window.scrollTo(0, 0);
  }

  function toggleDone(task) {
    const { db } = state;
    const tasks = db.tasks.map((a) => (a === task ? { ...a, done: !a.done } : a));
    if (app.storage.save({ ...db, tasks })) {
      modal.close();
      render();
      toast(task.done ? 'Завдання повернуто до роботи' : 'Статус «Виконано» збережено');
    }
  }

  function selectCourse(index) {
    const course = app.data.courses()[index];
    const toggleOff = state.page === 'tasks' && state.course === course;
    app.data.resetFilters();
    state.page = 'tasks';
    state.course = toggleOff ? '' : course;
    render();
    window.scrollTo(0, 0);
  }

  function moveCalendar(action, date) {
    if (action === 'day') state.day = date;
    else if (action === 'today') state.day = app.data.today();
    else state.day = D.shift(state.month + '-01', action === 'next' ? 32 : -1).slice(0, 7) + '-01';
    state.month = state.day.slice(0, 7);
    views.calendar();
  }

  const actions = {
    nav: (b) => go(b.dataset.page),
    course: (b) => selectCourse(+b.dataset.i),
    tab: (b) => {
      state.state = b.dataset.state;
      views.results();
    },
    filters: () => dialogs.filters(),
    reset: () => go('tasks'),
    add: () => dialogs.edit(),
    edit: (b, t) => dialogs.edit(t),
    clearDate: () => {
      $('input[name=day]').value = $('input[name=time]').value = '';
    },
    close: () => modal.close(),
    detail: (b, t) => dialogs.detail(t),
    actions: (b, t) => dialogs.detail(t, true),
    delete: (b, t) => dialogs.remove(t),
    cleanup: () => dialogs.remove(),
    toggle: (b, t) => toggleDone(t),
    alerts: () => dialogs.alerts(),
    export: () => dialogs.downloadCsv(),
    prev: (b) => moveCalendar('prev'),
    next: (b) => moveCalendar('next'),
    today: (b) => moveCalendar('today'),
    day: (b) => moveCalendar('day', b.dataset.date),
    personal: () => dialogs.personal(),
  };

  // Усі кнопки мають data-act, тому достатньо одного обробника.
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-act]');
    if (!button) return;
    const id = button.closest('[data-id]')?.dataset.id;
    const task = state.db.tasks.find((t) => t.id === id);
    actions[button.dataset.act]?.(button, task);
  });

  function load() {
    try {
      const saved = app.storage.read();
      state.db = saved || app.data.demo();
      if (!saved) app.storage.save(state.db);
    } catch {
      state.db = app.data.demo();
      toast('Сховище недоступне. Дозвольте збереження даних у браузері.');
    }
    render();
    dialogs.alerts(true);
  }

  // Синхронізація між вкладками.
  window.addEventListener('storage', (event) => {
    if (event.key !== app.storage.KEY) return;
    modal.close();
    load();
    toast('Список оновлено в іншій вкладці');
  });

  function refresh() {
    if (document.hidden || modal.open) return;
    if (state.page === 'tasks') {
      if (!document.activeElement.closest('article')) views.results();
      views.updateBell();
    } else {
      render();
    }
    dialogs.alerts(true);
  }

  document.addEventListener('visibilitychange', refresh);
  setInterval(refresh, REFRESH_MS);

  app.render = render;
  app.go = go;
  load();
})(window.EduTask);
