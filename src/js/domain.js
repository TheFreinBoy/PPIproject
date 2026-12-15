/**
 * Бізнес-правила EduTask без доступу до DOM і сховища.
 * Дати зберігаються як мілісекунди UTC, а вводяться й показуються за Києвом.
 * Файл працює і в браузері (глобальний Domain), і в Node.js (require).
 */
const Domain = (() => {
  const DAY_MS = 24 * 60 * 60 * 1000;
  const HOUR_MS = 60 * 60 * 1000;
  const MAX_NAME = 120;
  const MAX_COURSE = 60;

  let zone = 'Europe/Kyiv';
  try {
    new Intl.DateTimeFormat('uk', { timeZone: zone });
  } catch {
    zone = 'Europe/Kiev';
  }

  const formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  /** "YYYY-MM-DD HH:mm" за Києвом. */
  const kyiv = (ms) => formatter.format(ms).replace(',', '');

  /** "YYYY-MM-DD" за Києвом. */
  const dateKey = (ms) => kyiv(ms).slice(0, 10);

  /** Зсув календарного дня "YYYY-MM-DD" на n днів. */
  const shift = (day, n) =>
    new Date(Date.parse(day + 'T00:00Z') + n * DAY_MS).toISOString().slice(0, 10);

  /** Перетворює дату й час за Києвом у мілісекунди UTC. */
  function instant(day, time) {
    if (!day && !time) return null;
    if (!day || !time) throw Error('Оберіть і дату, і час або очистьте обидва поля.');

    const wall = day + ' ' + time;
    const candidate = Date.parse(day + 'T' + time + 'Z');
    // Перевіряємо обидва сезонні зсуви; для повторної години беремо першу.
    for (let hours = 4; hours >= 1; hours--) {
      const stamp = candidate - hours * HOUR_MS;
      if (Number.isFinite(stamp) && kyiv(stamp) === wall) return stamp;
    }
    throw Error('Такого часу в Києві немає. Оберіть інший час.');
  }

  function validate(name, course) {
    name = name.trim();
    course = course.trim();
    if (!name) throw Error('Вкажіть назву завдання');
    if ([...name].length > MAX_NAME) throw Error('Назва довша за 120 символів');
    if (!course) throw Error('Оберіть дисципліну');
    if ([...course].length > MAX_COURSE) throw Error('Назва дисципліни довша за 60 символів');
    return { name, course };
  }

  const labels = { new: 'Нове', late: 'Прострочено', done: 'Виконано' };

  function status(task, now) {
    if (task.done) return 'done';
    if (task.due != null && now > task.due) return 'late';
    return 'new';
  }

  /** До дедлайну більше 0 і не більше 24 годин. */
  const soon = (task, now) =>
    !task.done && task.enabled && task.due != null && task.due > now && task.due - now <= DAY_MS;

  /** Автоматичне нагадування показується один раз на кожен строк. */
  const notify = (task, now) => soon(task, now) && task.shown !== task.due;

  /** Застосовує зміни до завдання; зміна строку скидає позначку показу. */
  function change(old, fields) {
    return {
      ...old,
      ...fields,
      ...validate(fields.name, fields.course),
      shown: old.due === fields.due ? old.shown : null,
    };
  }

  function stats(list) {
    const total = list.length;
    const done = list.filter((t) => t.done).length;
    return {
      total,
      done,
      left: total - done,
      percent: total ? Math.round((100 * done) / total) : 0,
    };
  }

  function filter(list, { course = '', state = '', q = '', sort = 'created' }, now) {
    const query = q.trim().toLowerCase();
    const matches = list.filter(
      (t) =>
        (!course || t.course === course) &&
        (!state || (state === 'open' ? !t.done : status(t, now) === state)) &&
        t.name.toLowerCase().includes(query),
    );
    const byDue = (a, b) => (sort === 'due' ? (a.due ?? Infinity) - (b.due ?? Infinity) : 0);
    return matches.sort((a, b) => byDue(a, b) || b.created - a.created);
  }

  /** CSV з BOM; формули на початку клітинки екрануються апострофом. */
  function csv(list, now) {
    const cell = (value) =>
      '"' + String(value).replace(/^(?=[=+@\-\t\r])/, "'").replaceAll('"', '""') + '"';
    const header = ['Назва', 'Дисципліна', 'Статус', 'Дедлайн'];
    const rows = list.map((t) => [
      t.name,
      t.course,
      labels[status(t, now)],
      t.due == null ? '' : kyiv(t.due),
    ]);
    return '﻿' + [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
  }

  return { kyiv, dateKey, shift, instant, validate, status, labels, soon, notify, change, stats, filter, csv, zone };
})();

if (typeof module !== 'undefined') module.exports = Domain;
