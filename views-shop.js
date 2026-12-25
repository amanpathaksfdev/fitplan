/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Weekly grocery list and meal-prep planner, both built from the current meal plan (including swaps). */
const weekPlan = () => Object.fromEntries(WEEK.map(wd => [wd, dayPlanFor(wd)]));
const handEdited = () => WEEK.reduce((a, wd) => a + dayPlanFor(wd).meals.filter(m => m.edited && !(m.parts || []).length && m.kcal).length, 0);

function groceryState() {
  const g = D().grocery = D().grocery || {};
  ["at", "checked", "people"].forEach((k, i) => { if (g[k] == null) g[k] = [null, {}, 1][i]; }); // fill in place so references stay valid
  if (g.at && L.addDays(g.at, 6) < TODAY) { g.checked = {}; g.at = null; g.extra = []; } // ticks and recipe extras are for one shopping week
  return g;
}
const groceryInfo = () => (D().groceryInfo = D().groceryInfo || {});
function groceryMeta(k) { const m = groceryInfo()[k]; return m ? [m.brand, m.qty ? `${m.qty} ${m.unit || ""}`.trim() : "", m.price !== "" && m.price != null ? "₹" + Number(m.price).toLocaleString("en-IN") : ""].filter(Boolean).map(esc).join(" · ") : ""; }
function groceryItemSheet(k) {
  const it = groceryList().flatMap(c => c.items.map(x => ({ ...x, category: c.category }))).find(x => x.key === k); if (!it) return grocerySheet();
  const m = groceryInfo()[k] || {}, list = GROC_BRANDS[it.category] || [...new Set(Object.values(GROC_BRANDS).flat())].sort();
  UI.gKey = k;
  openSheet(`<div class="row between"><h2 style="margin:0">🛒 ${esc(it.name)}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="small mut" style="margin:4px 0">On your list: ${esc(it.text)}</div>
    <label class="f" style="margin-top:8px">Brand</label>${brandPick("gi-brand", m.brand, list)}
    <div class="grid2" style="margin-top:8px"><div><label class="f">Quantity bought</label><input id="gi-qty" type="number" inputmode="decimal" min="0" value="${esc(m.qty == null ? "" : m.qty)}" placeholder="e.g. 1"></div>
      <div><label class="f">Unit</label><select id="gi-unit">${["kg", "g", "L", "ml", "pack", "dozen", "pcs"].map(u => `<option ${(m.unit || "pack") === u ? "selected" : ""}>${u}</option>`).join("")}</select></div></div>
    <label class="f" style="margin-top:8px">Price paid (₹)</label><input id="gi-price" type="number" inputmode="decimal" min="0" value="${esc(m.price == null ? "" : m.price)}" placeholder="e.g. 62">
    <div class="tiny mut" style="margin-top:6px">Remembered for next week, so you only type it once.</div>
    <button class="btn full okb" style="margin-top:12px" data-act="gInfoSave">Save</button>${groceryInfo()[k] ? '<button class="btn full danger" style="margin-top:6px" data-act="gInfoClear">Clear details</button>' : ""}`);
}
function groceryList() {
  const extra = (groceryState().extra || []).flatMap(x => x.ing.map(([i, g]) => ["i:" + i, g * x.serv]));
  return Nutrition.groceryList(WEEK.map(wd => dayPlanFor(wd)).concat(extra.length ? [{ meals: [{ abs: true, parts: extra }] }] : []), FOODS.concat(recipeFoods()), groceryState().people);
}
function groceryText(list, onlyLeft) {
  const c = groceryState().checked, ppl = groceryState().people;
  const body = list.map(g => { const items = g.items.filter(x => !onlyLeft || !c[x.key]); return items.length ? `*${g.category}*\n${items.map(x => `${c[x.key] ? "✅" : "☐"} ${x.name}: ${x.text}`).join("\n")}` : ""; }).filter(Boolean).join("\n\n");
  return `🛒 FitPlan grocery list (1 week${ppl > 1 ? `, ${ppl} people` : ""})${onlyLeft ? ": still to buy" : ""}\n\n${body}\n\nSpices, salt, ginger-garlic and supplements not included.`;
}
function grocerySheet() {
  const g = groceryState(), list = groceryList(), all = list.flatMap(x => x.items), left = all.filter(x => !g.checked[x.key]).length, edits = handEdited();
  const outMeals = WEEK.reduce((a, wd) => a + dayPlanFor(wd).meals.filter(m => m.where === "out").length, 0);
  openSheet(`<div class="row between"><h2 style="margin:0">🛒 Grocery list</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="small mut" style="margin:4px 0 8px">One week of home-cooked meals from your plan, swaps included, rounded up to pack sizes. <span id="g-left">${left}</span> of ${all.length} left to buy.</div>
    <div class="row wrap" style="gap:6px;margin-bottom:6px"><span class="small">Shopping for</span>${[1, 2, 3, 4].map(n => `<button class="chip ${g.people === n ? "sel" : ""}" data-act="gPeople" data-v="${n}">${n} ${n === 1 ? "person" : "people"}</button>`).join("")}</div>
    ${outMeals ? `<div class="tiny mut">${outMeals} eat-out meals this week aren't on the list.</div>` : ""}
    ${(g.extra || []).length ? `<div class="small" style="margin-top:6px"><b>Also from recipes:</b> ${g.extra.map((x, i) => `<span class="chip">${esc(x.name)} ×${x.serv} <button class="chip" style="padding:0 6px" data-act="groceryExtraDel" data-i="${i}">✕</button></span>`).join(" ")}</div>` : ""}
    ${edits ? `<div class="note" style="margin-top:6px">✎ ${edits} meal${edits > 1 ? "s were" : " was"} edited by hand, so ${edits > 1 ? "their" : "its"} ingredients aren't counted. Add them yourself, or use a swap instead.</div>` : ""}
    ${list.length ? list.map(c => `<h3>${esc(c.category)}</h3>${c.items.map(x => `<div class="item tick ${g.checked[x.key] ? "done" : ""}" data-act="gTick" data-k="${esc(x.key)}"><span class="box">${g.checked[x.key] ? "✅" : "⬜"}</span><div class="body"><b>${esc(x.name)}</b>${groceryMeta(x.key) ? `<div class="gmeta">${groceryMeta(x.key)}</div>` : ""}</div><div class="kc">${esc(x.text)}</div><button class="gedit" data-act="gInfo" data-k="${esc(x.key)}" aria-label="Brand and price for ${esc(x.name)}">${groceryInfo()[x.key] ? "✎" : "＋"}</button></div>`).join("")}`).join("")
      : '<div class="note info">Nothing to buy: every meal this week is eaten out.</div>'}
    ${(() => { const inf = groceryInfo(), pr = all.map(x => inf[x.key]).filter(m => m && m.price !== "" && m.price != null), t = pr.reduce((a, m) => a + Number(m.price), 0); return pr.length ? `<div class="gtotal"><b>₹${t.toLocaleString("en-IN")}</b> <span class="mut">priced so far · ${pr.length} of ${all.length} items</span></div>` : '<div class="tiny mut" style="margin-top:6px">Tap ＋ on an item to add its brand, quantity and price.</div>'; })()}
    <div class="tiny mut" style="margin-top:8px">Not included: spices, salt, ginger-garlic, lemon and coriander (stock up monthly), plus supplements (see Meals › Supplements).</div>
    <div class="row wrap" style="margin-top:10px"><a class="btn okb" href="${waLink(groceryText(list, left && left < all.length))}" target="_blank" rel="noopener">Share on WhatsApp</a>
      <button class="btn ghost" data-act="gCopy">Copy</button>${Object.keys(g.checked).length ? '<button class="btn sec" data-act="gClear">Untick all</button>' : ""}</div>`);
}

// ---------- meal prep ----------
function prepDefaults() {
  const rest = WEEK.filter(wd => !P().days[wd].gym), first = rest[0] || "Sun", second = WEEK[(WEEK.indexOf(first) + 4) % 7];
  return [first, second];
}
function prepState() {
  const p = D().prep = D().prep || {};
  if (!p.days) p.days = prepDefaults(); if (!p.done) p.done = {}; if (p.at === undefined) p.at = null;
  if (p.at && L.addDays(p.at, 6) < TODAY) { p.done = {}; p.at = null; }
  return p;
}
function prepPlan() { return Nutrition.prepPlan(weekPlan(), prepState().days, groceryState().people); }
function prepSheet() {
  const st = prepState(), plan = prepPlan(), nights = WEEK.filter(wd => (plan.nightly[wd] || []).length);
  openSheet(`<div class="row between"><h2 style="margin:0">🧑‍🍳 Meal prep</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="small mut" style="margin:4px 0 8px">Batch-cook from this week's meals. Cooked food keeps 3–4 days in the fridge, so there's a main session and a mid-week top-up.</div>
    <div class="row wrap" style="gap:6px"><span class="small">Prep days</span>${WEEK.map(wd => `<button class="chip ${st.days.includes(wd) ? "sel" : ""}" data-act="prepDay" data-v="${wd}">${wd}${P().days[wd].gym ? "" : " 😌"}</button>`).join("")}</div>
    ${plan.sessions.map(s => { const tasks = s.tasks.concat(prepExtras(s.day)).map(t => swappedTask(s.day, t)).filter(t => t.text), mins = tasks.reduce((a, t) => a + t.min, 0);
      return `<div class="rcard"><div class="row between"><b>${esc(s.day)} prep</b><span class="tiny mut">~${mins} min · covers ${s.covers.join(", ")}</span></div>
      ${tasks.length ? tasks.map(t => { const k = `${s.day}:${t.key}`; return `<div class="item tick ${st.done[k] ? "done" : ""} ${t.skipped ? "skipped" : ""}" data-act="prepTick" data-k="${esc(k)}"><span class="box">${st.done[k] ? "✅" : "⬜"}</span><div class="body small">${t.swapped ? '<span class="badge">swapped</span> ' : ""}${esc(t.text)}</div><div class="kc tiny">${t.min ? t.min + " min" : ""}<br>${t.recipe ? `<button class="chip" data-act="recipeOpen" data-id="${esc(t.recipe)}">📖</button>` : ""}<button class="chip" data-act="prepSwap" data-k="${esc(k)}" data-label="${esc(t.skipped || t.swapped ? "" : t.text)}">⇄</button></div></div>`; }).join("")
        : '<div class="small mut">Nothing to batch-cook for these days.</div>'}
      <button class="chip" style="margin-top:6px" data-act="prepSwap" data-k="${esc(s.day)}:extra${Object.keys(prepSwaps()).filter(k => k.startsWith(s.day + ":extra")).length + 1}" data-label="">＋ Add a prep item</button></div>`; }).join("")}
    ${nights.length ? `<h3>🌙 Night-before jobs</h3>${nights.map(wd => `<div class="small" style="padding:3px 0"><b>${wd} night:</b> ${plan.nightly[wd].map(esc).join(" · ")}</div>`).join("")}` : ""}
    <div class="tiny mut" style="margin-top:8px">Store food in airtight boxes and cool it within an hour of cooking. Reheat once only. Rice is best cooked fresh or kept 1 day at most.</div>
    <div class="row wrap" style="margin-top:10px"><button class="btn" data-act="openGrocery">🛒 Grocery list</button><a class="btn ghost" href="${waLink(prepText(plan))}" target="_blank" rel="noopener">Share</a></div>`);
}
function prepText(plan) {
  return `🧑‍🍳 FitPlan meal prep\n\n${plan.sessions.map(s => `*${s.day} (~${s.minutes} min, for ${s.covers.join(", ")})*\n${s.tasks.map(t => `• ${t.text}`).join("\n")}`).join("\n\n")}`;
}
/** Food-tab card. */
function shopCard() {
  const list = groceryList(), n = list.reduce((a, c) => a + c.items.length, 0), g = groceryState(), done = list.flatMap(c => c.items).filter(x => g.checked[x.key]).length, plan = prepPlan();
  return `<div class="card"><h2>🛒 Shopping & prep</h2><div class="grid2">
    <button class="btn sec" data-act="openGrocery">🛒 Grocery list<br><span class="tiny">${n} items${done ? ` · ${done} ticked` : ""}</span></button>
    <button class="btn sec" data-act="openPrep">🧑‍🍳 Meal prep<br><span class="tiny">${plan.sessions.map(s => `${s.day} ~${s.minutes} min`).join(" · ")}</span></button></div></div>`;
}
/** Reminder time for tonight's jobs: 30 min after dinner. */
function nightTime(k) { const d = dayPlan(k).meals.find(m => /Dinner/.test(m.meal)); return d ? Sched.fmt(Sched.toMin(d.time) + 30) : "20:30"; }
const nightJobs = k => prepPlan().nightly[L.weekdayKey(k)] || [];
const prepToday = k => prepPlan().sessions.find(x => x.day === L.weekdayKey(k) && x.tasks.length);
/** Today-tab nudge on prep days and on evenings with a night-before job. */
function prepNudge(k) {
  const wd = L.weekdayKey(k), plan = prepPlan(), s = plan.sessions.find(x => x.day === wd && x.tasks.length), night = plan.nightly[wd] || [];
  if (!s && !night.length) return "";
  return `<div class="card" data-act="openPrep">${s ? `<b>🧑‍🍳 Prep day:</b> <span class="small">${s.tasks.length} batch jobs, about ${s.minutes} min, covering ${s.covers.join(", ")}.</span>` : ""}
    ${night.length ? `<div class="small"${s ? ' style="margin-top:4px"' : ""}><b>🌙 Tonight:</b> ${night.map(esc).join(" · ")}</div>` : ""}<div class="tiny mut">Tap for the full plan ›</div></div>`;
}
