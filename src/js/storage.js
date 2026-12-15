/** Збереження даних у localStorage браузера. */
window.EduTask = window.EduTask || {};

(function (app) {
  const KEY = 'edutask:1';

  /** Повертає збережені дані або null, якщо їх ще немає. Може кинути помилку. */
  function read() {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  }

  /** Зберігає дані й робить їх поточними. Повертає false, якщо сховище недоступне. */
  function save(next) {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      app.state.db = next;
      return true;
    } catch {
      app.ui.error('Не вдалося зберегти зміни. Перевірте доступ до сховища браузера.');
      return false;
    }
  }

  app.storage = { KEY, read, save };
})(window.EduTask);
