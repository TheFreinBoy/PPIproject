/** Спільні елементи інтерфейсу: кнопки, форматування, діалог і сповіщення. */
window.EduTask = window.EduTask || {};

(function (app) {
  const D = Domain;
  const { icon } = app.icons;

  const $ = (selector) => document.querySelector(selector);
  const modal = $('#modal');

  const esc = (value) =>
    String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');

  /** Кнопка з дією data-act, яку обробляє main.js. */
  const btn = (act, iconName, text, cls = 'plain', attrs = '') =>
    `<button type="button" data-act="${act}" class="${cls}" ${attrs}>${iconName ? icon(iconName) : ''}${text}</button>`;

  /** Кнопка лише з іконкою. */
  const iconButton = (act, iconName, label, attrs = '') =>
    btn(act, iconName, '', 'ib', `aria-label="${esc(label)}" title="${esc(label)}" ${attrs}`);

  const dot = (course) => `<i class="dot" style="background:${app.data.courseColor(course)}"></i>`;

  const format = (ms, options) => new Intl.DateTimeFormat('uk-UA', { timeZone: D.zone, ...options }).format(ms);

  const capitalize = (text) => text[0].toUpperCase() + text.slice(1);

  /** Підпис дедлайну: «Сьогодні, 12:00», «3 бер., 09:00» або повна дата. */
  function deadline(task, full = false) {
    if (task.due == null) return 'Без дедлайну';
    const today = app.data.today();
    const day = D.dateKey(task.due);
    let label;
    if (!full && day === today) label = 'Сьогодні';
    else if (!full && day === D.shift(today, 1)) label = 'Завтра';
    else {
      label = format(task.due, {
        day: 'numeric',
        month: full ? 'long' : 'short',
        year: full || day.slice(0, 4) !== today.slice(0, 4) ? 'numeric' : undefined,
      });
    }
    return label + ', ' + D.kyiv(task.due).slice(-5);
  }

  function badge(task) {
    const status = D.status(task, Date.now());
    return `<span class="badge ${status}">${D.labels[status]}</span>`;
  }

  let toastTimer;
  function toast(message) {
    $('#notice').textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ($('#notice').textContent = ''), 3500);
  }

  /** Показує помилку в діалозі, а якщо він закритий — у сповіщенні. */
  function error(message) {
    if (modal.open) $('#error').textContent = message;
    else toast(message);
  }

  function popup(title, content) {
    modal.innerHTML =
      `<div class="dialoghead"><h2 id="modalTitle">${title}</h2>${iconButton('close', 'x', 'Закрити')}</div>` +
      `<div id="error" role="alert"></div>${content}`;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    modal.querySelector('[autofocus]')?.focus();
  }

  /** Діалог із формою; помилка з onSubmit показується над формою. */
  function form(title, body, submitText, onSubmit, kind = 'primary') {
    popup(
      title,
      `<form>${body}<div class="actions">${btn('close', '', 'Скасувати', 'secondary')}` +
        `<button type="submit" class="${kind}">${submitText}</button></div></form>`,
    );
    modal.querySelector('form').onsubmit = (event) => {
      event.preventDefault();
      try {
        onSubmit(Object.fromEntries(new FormData(event.target)));
      } catch (err) {
        $('#error').textContent = err.message;
        modal.scrollTop = 0;
      }
    };
  }

  function select(label, name, items, value) {
    const options = items
      .map(([v, text]) => `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(text)}</option>`)
      .join('');
    return `<label>${label}<select name="${name}">${options}</select></label>`;
  }

  // Закриття діалогу кліком по затемненню.
  modal.onclick = (event) => {
    if (event.target !== modal) return;
    const r = modal.getBoundingClientRect();
    const outside = event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom;
    if (outside) modal.close();
  };

  app.ui = { $, modal, esc, btn, iconButton, dot, format, capitalize, deadline, badge, toast, error, popup, form, select };
})(window.EduTask);
