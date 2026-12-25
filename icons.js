/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Line icons (24×24, stroke = currentColor) and coloured tiles for section headings. */
const ICONS = {
  today: '<rect x="3" y="4.5" width="18" height="16.5" rx="3.5"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/><path d="m9 15 2 2 4-4"/>',
  train: '<rect x="4.5" y="6" width="3.5" height="12" rx="1.2"/><rect x="16" y="6" width="3.5" height="12" rx="1.2"/><path d="M2 9.5v5M22 9.5v5M8 12h8"/>',
  food: '<path d="M5 3v7a3 3 0 0 0 3 3v8M11 3v7a3 3 0 0 1-3 3M8 3v6"/><path d="M18 21V3c-2.3 1.3-3.6 3.7-3.6 7.2V13H18"/>',
  body: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M7.5 10a6.4 6.4 0 0 1 9 0"/><path d="m12 11.5 1.6-2.4"/><path d="M8 16.5h8"/>',
  health: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/><path d="M3.2 12h5.3l1.5-2.5 2.5 5 2-3.5h6.3"/>',
  stats: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M8 16v-3M12.5 16V8.5M17 16v-6"/>',
  settings: '<path d="M4 6.5h9M17.5 6.5H20M4 12h3.5M11.5 12H20M4 17.5h11M19 17.5h1"/><circle cx="15.3" cy="6.5" r="2.2"/><circle cx="9.5" cy="12" r="2.2"/><circle cx="17" cy="17.5" r="2.2"/>',
  drop: '<path d="M12 21.5a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 12.5 5 14.5a7 7 0 0 0 7 7Z"/>',
  steps: '<path d="M4.5 16c-.7-2.6-1.2-5.7.2-7.8C5.9 6.6 8 7 8.4 9.3c.4 2.2-.7 4.6-1 6.7Z"/><path d="M4.8 18.8a1.7 1.7 0 0 0 3.2-.5v-1.1"/><path d="M19.5 12c.7-2.6 1.2-5.7-.2-7.8-1.2-1.6-3.3-1.2-3.7 1.1-.4 2.2.7 4.6 1 6.7Z"/><path d="M19.2 14.8a1.7 1.7 0 0 1-3.2-.5v-1.1"/>',
  weigh: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M7.5 10a6.4 6.4 0 0 1 9 0"/><path d="m12 11.5 1.6-2.4"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.3 12.2 2.6 2.6 4.8-5.3"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5Z"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  pose: '<circle cx="12" cy="5" r="2.2"/><path d="M12 7.6v6.2M12 13.8l-3.2 6.8M12 13.8l3.2 6.8M12 9.2 7.2 8.4 6 4.6M12 9.2l4.8-.8L18 4.6"/>',
  stretch: '<circle cx="12" cy="4.3" r="2.1"/><path d="M12 7.2v5.6M12 9.2 6.5 6M12 9.2 17.5 6M12 12.8l-4.5 7.4M12 12.8l3.2 3.3 3.4 3.9"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  play: '<path d="M7 4.8v14.4a.8.8 0 0 0 1.2.7l11.3-7.2a.8.8 0 0 0 0-1.4L8.2 4.1a.8.8 0 0 0-1.2.7Z" fill="currentColor"/>',
};
const icon = (name, size = 22, sw = 2) => `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;

// Heading emoji → tinted tile. Grouped by theme so colours carry meaning across the app.
const TILE_GROUPS = {
  coral: "🍽️🛒🔪📖🧑‍🍳🥗🍳🥚🍗🌙", violet: "🏋️💪🏅🏆🎯🔥⏱️⚡", mint: "✅📈💸₹💰👥🌿😌", sky: "⚖️📏📸💧👟📅⏰", pink: "💊🧪🩺❤️🔋🛌", amber: "👤👋🎉⭐🧮📚🗓️",
};
const TILE_OF = {};
Object.entries(TILE_GROUPS).forEach(([tint, s]) => [...new Intl.Segmenter().segment(s)].forEach(({ segment }) => { TILE_OF[segment.replace(/\uFE0F/g, "")] = tint; }));
const EMOJI_AT_START = /^\s*(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\uFE0F?\u20E3)*)\s*/u;
/** Turns a heading's leading emoji into a coloured tile (idempotent). */
function decorate(root) {
  if (!root) return;
  root.querySelectorAll("h2").forEach(h => {
    if (h.querySelector(".hico")) return;
    const t = h.firstChild;
    if (!t || t.nodeType !== 3) return;
    const m = t.textContent.match(EMOJI_AT_START);
    if (!m) return;
    const tint = TILE_OF[m[1].replace(/\uFE0F/g, "")] || ["violet", "coral", "mint", "sky", "pink", "amber"][m[1].codePointAt(0) % 6];
    t.textContent = t.textContent.slice(m[0].length);
    const s = document.createElement("span");
    s.className = `hico t-${tint}`; s.textContent = m[1];
    h.insertBefore(s, t); h.classList.add("hasico");
  });
}
