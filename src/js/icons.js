/** SVG-іконки, логотип та ілюстрація для картки прогресу. */
window.EduTask = window.EduTask || {};

(function (app) {
  const paths = {
    list: 'M9 6h12M9 12h12M9 18h12M2 5l1.5 1.5L6 4M2 11l1.5 1.5L6 10M2 17l1.5 1.5L6 16',
    calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1',
    stats: 'M4 20V10h3v10zm7 0V4h3v16zm7 0v-7h3v7z',
    user: 'M4 21v-2a8 6 0 0 1 16 0v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    plus: 'M5 12h14M12 5v14',
    check: 'M4 12l5 5L20 6',
    x: 'M6 6l12 12M6 18L18 6',
    bell: 'M5 10a7 7 0 1 1 14 0c0 4 2 5 2 7H3c0-2 2-3 2-7M10 20q2 3 4 0',
    search: 'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0ZM15 15l6 6',
    down: 'M6 9l6 6 6-6',
    back: 'M15 6l-6 6 6 6',
    next: 'M9 6l6 6-6 6',
    export: 'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
    filter: 'M3 7h10m4 0h4M3 17h4m4 0h10M17 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    sort: 'M3 6h12M3 11h8M3 16h5m10-9v13m-3-3 3 3 3-3',
    more: 'M4 12h.1M12 12h.1M20 12h.1',
    edit: 'M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
    trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
    book: 'M4 18V5a2 2 0 0 1 2-2h13v14H6a2 2 0 1 0 0 4h13v-4M8 7h7',
    undo: 'M8 4 3 9l5 5M3 9h12a6 6 0 0 1 0 12h-4',
  };

  function icon(name, size = 20) {
    const stroke = name === 'more' ? 3.3 : 1.8;
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  }

  const logo = `<div class="logo"><svg width="35" height="35" viewBox="0 0 36 36"><rect width="36" height="36" rx="11" fill="#b9fa40"/><path d="M8 11h10M8 17h6M8 23h4M16 21l4 4 9-14" stroke="#161912" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>EduTask</div>`;

  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');

  // Зошит у крапку та олівець.
  const art = `<svg class="art" viewBox="0 0 310 145" aria-hidden="true">
<g stroke="#99ba62" fill="none" opacity=".23">
${repeat(11, (i) => `<path d="M-20 ${115 + i * 6}Q45 ${-50 + i * 7} 160 ${50 + i * 5}T340 ${20 + i * 6}"/>`)}</g>
<g transform="translate(105 21) rotate(-13 61 53)" stroke="#131b10" stroke-width="2.3" stroke-linejoin="round">
<rect x="5" y="7" width="99" height="120" rx="10" fill="#749b37"/>
<rect x="2" y="3" width="99" height="120" rx="9" fill="#e4ecd8"/>
<rect width="99" height="116" rx="8" fill="#bbf84b"/>
<path d="M18 1v114" opacity=".32"/>
${repeat(7, (i) => `<rect x="-6" y="${10 + i * 15}" width="16" height="5" rx="2.5" fill="#fafee9"/>`)}
<rect x="29" y="22" width="55" height="48" rx="5" fill="#f5f8e8"/>
<path d="m38 35 3 3 5-7m-8 16 3 3 5-7m-8 16 3 3 5-7M53 35h22M53 47h17M53 59h22" fill="none" stroke-linecap="round"/>
<path d="M76 1v114" stroke="#293619" stroke-width="6"/>
</g>
<g transform="translate(238 24) rotate(23)" stroke="#121710" stroke-width="2.2" stroke-linejoin="round">
<path d="M0 5q0-6 7-6t7 6v86l-7 17-7-17Z" fill="#e5ebd8"/>
<path d="M0 13h14v78l-4-3-3 3-3-3-4 3Z" fill="#ccff68"/><path d="M0 8h14M5 14v73M10 14v73M4 101h6l-3 6Z"/></g>
<path fill="#cbff73" d="M70 30q0 14 14 14-14 0-14 14 0-14-14-14 14 0 14-14M267 81q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10M83 101l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>
</svg>`;

  app.icons = { icon, logo, art };
})(window.EduTask);
