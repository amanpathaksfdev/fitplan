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
  cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.7 12.4a1.6 1.6 0 0 0 1.6 1.2h8.2a1.6 1.6 0 0 0 1.6-1.2L21 7H6"/>',
  battery: '<rect x="2" y="7" width="17" height="10" rx="2.5"/><path d="M22 11v2M6 10v4M10 10v4"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.8 1.8 0 0 0 1.6 2.6h11.8a1.8 1.8 0 0 0 1.6-2.6L14 9V3"/><path d="M7.5 15h9"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pill: '<rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="m8.5 8.5 7 7"/>',
  skip: '<path d="M5 5l9 7-9 7z"/><path d="M18 5v14"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.3M8.2 13.2l7.6 4.3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5Z"/><path d="M4 21.5V4.5"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4M9 9.5h.01M15 9.5h.01"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0ZM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>',
  bowl: '<path d="M3 12h18a9 9 0 0 1-18 0Z"/><path d="M8 9c0-2 1.5-3 4-3s4 1 4 3"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>',
  ruler: '<rect x="2.5" y="8" width="19" height="8" rx="1.8"/><path d="M6.5 8v4M10.5 8v3M14.5 8v4M18.5 8v3"/>',
  camera: '<path d="M4 8h3l1.6-2.5h6.8L17 8h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 8Z"/><circle cx="12" cy="13.5" r="3.5"/>',
  bed: '<path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2h5c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3Z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  cal: '<rect x="3" y="4.5" width="18" height="16.5" rx="3.5"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/>',
  money: '<path d="M6 4h12M6 9h12M6 4c5 0 8 2 8 5s-3 5-8 5l7 6"/>',
  trend: '<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  idcard: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.4 1.7-2 3-2s2.4.6 3 2M14 10h4M14 14h3"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',
  warn: '<path d="M12 3 2 20h20Z"/><path d="M12 10v4M12 17h.01"/>',
  shuffle: '<path d="M3 6h3.5c4 0 5 12 9 12H21M3 18h3.5c1.5 0 2.6-1 3.5-2.4M21 6h-5.5c-1.8 0-3 1-4 2.4M18 3l3 3-3 3M18 15l3 3-3 3"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5Z"/>',
  play: '<path d="M7 4.8v14.4a.8.8 0 0 0 1.2.7l11.3-7.2a.8.8 0 0 0 0-1.4L8.2 4.1a.8.8 0 0 0-1.2.7Z" fill="currentColor"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-5 6-8 10-10"/>',
  fish: '<path d="M3 12c3-5 9-6 13-3l5-3v12l-5-3c-4 3-10 2-13-3Z"/><path d="M7.5 11.5h.01"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  pulse: '<path d="M3 12h4l2.5-6.5 4.5 13 2.5-6.5H21"/>',
  coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H16.5M8 3v2.5M12 3v2.5"/>',
  milk: '<path d="M8 2.5h8l1.5 4.5V21h-11V7Z"/><path d="M6.5 7h11M9.5 12.5h5M9.5 16h5"/>',
  egg: '<path d="M12 3c-3.5 0-6.5 6-6.5 10a6.5 6.5 0 0 0 13 0C18.5 9 15.5 3 12 3Z"/>',
};
const icon = (name, size = 22, sw = 2) => `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;

// Heading emoji → tinted tile. Grouped by theme so colours carry meaning across the app.
const TILE_GROUPS = {
  coral: "🍽️🛒🔪📖🧑‍🍳🥗🍳🥚🍗🌙", violet: "🏋️💪🏅🏆🎯🔥⏱️⚡", mint: "✅📈💸₹💰👥🌿😌", sky: "⚖️📏📸💧👟📅⏰", pink: "💊🧪🩺❤️🔋🛌", amber: "👤👋🎉⭐🧮📚🗓️",
};
const TILE_OF = {};
Object.entries(TILE_GROUPS).forEach(([tint, s]) => [...new Intl.Segmenter().segment(s)].forEach(({ segment }) => { TILE_OF[segment.replace(/\uFE0F/g, "")] = tint; }));
// Emoji → line icon. Mapped emoji are swapped for icons in headings, chips and buttons; anything unmapped stays as the emoji.
const EMOJI_ICON = {
  cart: "🛒", battery: "🔋", flask: "🧪🔬", clock: "🕒⏱⏰🕰⏳", pill: "💊", skip: "⏭", download: "💾⬇", share: "📤📲", target: "🎯", book: "📖📚🎓", smile: "😌🙂😊", trophy: "🏆🏅🎖👑",
  bowl: "🥗🥣🫘🍚🧀🥄", clipboard: "📋🧾📝", bolt: "⚡⚔💢🚀", ruler: "📏", camera: "📸📷🖼", bed: "🛌😴", bulb: "💡👆", lock: "🔒", edit: "✎✏🖊", plus: "➕", cal: "📅🗓", money: "₹💸💰🧮", trend: "📈",
  users: "👥🤝", idcard: "🪪", compass: "🧭", star: "⭐🎉🙌✨", warn: "⚠🚫", shuffle: "🔀🔁", moon: "🌙", food: "🍽🍳🍗🔪🧑‍🍳🍴", train: "🏋🦵", health: "🩺❤🩹", settings: "⚙💻", user: "👤👋🧑", pose: "🧍✋",
  stretch: "🧘", flame: "🔥🪔", drop: "💧🧊", coffee: "☕🍵🫖", milk: "🥛🍼", steps: "👟🚶", weigh: "⚖", check: "✅✔️",
  search: "🔍👀", pulse: "💪🦾", leaf: "🥬🌱🌿🥦🍃", fish: "🐟", sun: "🌅☀🌞", upload: "⬆", egg: "🥚", 
};
/** Line icon for a food by name: drinks, eggs, fish, meat, greens, bowls; plate for the rest. */
const FOOD_ICON = [[/coffee|chai|\btea\b|latte|cappuccino|espresso/i, "coffee"], [/milk|lassi|chaas|buttermilk|curd|yogh?urt|smoothie|shake|whey|kefir|paneer water/i, "milk"], [/water|coconut|juice|nimbu|lemon/i, "drop"], [/egg|omelet|omelette/i, "egg"], [/fish|salmon|tuna|prawn|shrimp|sardine/i, "fish"], [/salad|spinach|palak|broccoli|sprout|veg|greens|cucumber|methi|leaf/i, "leaf"], [/dal|rice|oats|poha|idli|khichdi|rajma|chana|chickpea|moong|upma|porridge|muesli|bowl|soup|curry|paneer|tofu|cheese|roti|chapati|bread|toast/i, "bowl"]];
const foodIcon = (name, size = 16) => { const hit = FOOD_ICON.find(([rx]) => rx.test(name || "")); return `<span class="ei em">${icon(hit ? hit[1] : "food", size, 2.2)}</span>`; };
const ICON_OF = {};
Object.entries(EMOJI_ICON).forEach(([name, s]) => [...new Intl.Segmenter().segment(s)].forEach(({ segment }) => { ICON_OF[segment.replace(/\uFE0F/g, "")] = name; }));
const EMOJI_AT_START = /^\s*(✎|\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\uFE0F?\u20E3)*)\s*/u;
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
    const ic = ICON_OF[m[1].replace(/\uFE0F/g, "")];
    s.className = `hico t-${tint}`; s.innerHTML = icon(ic || "star", 19, 2);
    h.insertBefore(s, t); h.classList.add("hasico");
  });
  root.querySelectorAll(".chip, .btn, .badge, .note, .sessstrip > *, .pstats span, .sp b, .tiny, .small, .avedit, h3, summary, summary b, summary > span").forEach(el => {
    const t = el.firstChild;
    if (!t || t.nodeType !== 3) return;
    const m = t.textContent.match(EMOJI_AT_START), ic = m && ICON_OF[m[1].replace(/\uFE0F/g, "")];
    if (!ic) return;
    t.textContent = t.textContent.slice(m[0].length);
    const s = document.createElement("span");
    s.className = "ei"; s.innerHTML = icon(ic, 15, 2.2);
    el.insertBefore(s, t);
  });
  iconify(root);
}

// Typographic marks the app draws on purpose; every other pictograph becomes a line icon, or is dropped.
const KEEP_GLYPH = new Set("✓✔✕✖✗✘☰☐☑❚★☆⌫♀♂");
const PICT_SRC = "(?:[\\u{1F000}-\\u{1FAFF}\\u2300-\\u23FF\\u2600-\\u27BF\\u2B00-\\u2BFF])(?:\\uFE0F|\\u200D[\\u{1F000}-\\u{1FAFF}\\u2600-\\u27BF]\\uFE0F?|[\\u{1F3FB}-\\u{1F3FF}])*";
const PICT_TEST = new RegExp(PICT_SRC, "u");
const hasPict = v => !!v && PICT_TEST.test(v);
const iconName = g => { const k = g.replace(/\uFE0F/g, ""); return ICON_OF[k] || ICON_OF[[...k][0]]; };
const ATTRS = ["title", "aria-label", "placeholder"];
/** No emoji ever reaches the screen. Idempotent. */
function iconify(root) {
  if (!root) return;
  const els = [...root.querySelectorAll("[title],[aria-label],[placeholder]")];
  els.forEach(e => ATTRS.forEach(a => { const v = e.getAttribute(a); if (hasPict(v)) e.setAttribute(a, v.replace(new RegExp(PICT_SRC, "gu"), g => (KEEP_GLYPH.has(g[0]) ? g : "")).replace(/\s{2,}/g, " ").trim()); }));
  if (!hasPict(root.textContent)) return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentElement && n.parentElement.closest("svg,script,style,textarea,.ei") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  const nodes = []; for (let n = tw.nextNode(); n; n = tw.nextNode()) if (hasPict(n.nodeValue)) nodes.push(n);
  nodes.forEach(n => {
    const text = n.nodeValue, inOpt = !!(n.parentElement && n.parentElement.closest("option")), rx = new RegExp(PICT_SRC, "gu"), frag = document.createDocumentFragment(); let last = 0, m;
    while ((m = rx.exec(text))) {
      if (KEEP_GLYPH.has(m[0][0])) continue;
      const nm = !inOpt && iconName(m[0]);
      frag.append(text.slice(last, m.index));
      if (nm) { const s = document.createElement("span"); s.className = "ei em"; s.innerHTML = icon(nm, "1.1em", 2.2); frag.append(s); }
      last = m.index + m[0].length;
      if (!nm && text[last] === " " && (m.index === 0 || text[m.index - 1] === " ")) last++;
    }
    frag.append(text.slice(last)); n.replaceWith(frag);
  });
}
