/* Weekly grocery list and meal-prep planner, both built from the current meal plan (including swaps). */
const weekPlan = () => Object.fromEntries(WEEK.map(wd => [wd, dayPlanFor(wd)]));
const handEdited = () => WEEK.reduce((a, wd) => a + dayPlanFor(wd).meals.filter(m => m.edited && !(m.parts || []).length && m.kcal).length, 0);

function groceryState() {
  const g = D().grocery = Object.assign({ at: null, checked: {}, people: 1 }, D().grocery || {});
  if (g.at && L.addDays(g.at, 6) < TODAY) { g.checked = {}; g.at = null; } // ticks are for one shopping week
  return g;
}
function groceryList() { return Nutrition.groceryList(WEEK.map(wd => dayPlanFor(wd)), FOODS.concat(recipeFoods()), groceryState().people); }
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
    ${edits ? `<div class="note" style="margin-top:6px">✎ ${edits} meal${edits > 1 ? "s were" : " was"} edited by hand, so ${edits > 1 ? "their" : "its"} ingredients aren't counted. Add them yourself, or use a swap instead.</div>` : ""}
    ${list.length ? list.map(c => `<h3>${esc(c.category)}</h3>${c.items.map(x => `<div class="item tick ${g.checked[x.key] ? "done" : ""}" data-act="gTick" data-k="${esc(x.key)}"><span class="box">${g.checked[x.key] ? "✅" : "⬜"}</span><div class="body"><b>${esc(x.name)}</b></div><div class="kc">${esc(x.text)}</div></div>`).join("")}`).join("")
      : '<div class="note info">Nothing to buy: every meal this week is eaten out.</div>'}
    <div class="tiny mut" style="margin-top:8px">Not included: spices, salt, ginger-garlic, lemon and coriander (stock up monthly), plus supplements (see the Health tab).</div>
    <div class="row wrap" style="margin-top:10px"><a class="btn okb" href="${waLink(groceryText(list, left && left < all.length))}" target="_blank" rel="noopener">Share on WhatsApp</a>
      <button class="btn ghost" data-act="gCopy">Copy</button>${Object.keys(g.checked).length ? '<button class="btn sec" data-act="gClear">Untick all</button>' : ""}</div>`);
}

// ---------- meal prep ----------
function prepDefaults() {
  const rest = WEEK.filter(wd => !P().days[wd].gym), first = rest[0] || "Sun", second = WEEK[(WEEK.indexOf(first) + 4) % 7];
  return [first, second];
}
function prepState() {
  const p = D().prep = Object.assign({ days: prepDefaults(), done: {}, at: null }, D().prep || {});
  if (p.at && L.addDays(p.at, 6) < TODAY) { p.done = {}; p.at = null; }
  return p;
}
function prepPlan() { return Nutrition.prepPlan(weekPlan(), prepState().days, groceryState().people); }
function prepSheet() {
  const st = prepState(), plan = prepPlan(), nights = WEEK.filter(wd => (plan.nightly[wd] || []).length);
  openSheet(`<div class="row between"><h2 style="margin:0">🔪 Meal prep</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="small mut" style="margin:4px 0 8px">Batch-cook from this week's meals. Cooked food keeps 3–4 days in the fridge, so there's a main session and a mid-week top-up.</div>
    <div class="row wrap" style="gap:6px"><span class="small">Prep days</span>${WEEK.map(wd => `<button class="chip ${st.days.includes(wd) ? "sel" : ""}" data-act="prepDay" data-v="${wd}">${wd}${P().days[wd].gym ? "" : " 😌"}</button>`).join("")}</div>
    ${plan.sessions.map(s => `<div class="rcard"><div class="row between"><b>${esc(s.day)} prep</b><span class="tiny mut">~${s.minutes} min · covers ${s.covers.join(", ")}</span></div>
      ${s.tasks.length ? s.tasks.map(t => { const k = `${s.day}:${t.key}`; return `<div class="item tick ${st.done[k] ? "done" : ""}" data-act="prepTick" data-k="${esc(k)}"><span class="box">${st.done[k] ? "✅" : "⬜"}</span><div class="body small">${esc(t.text)}</div><div class="kc tiny">${t.min} min</div></div>`; }).join("")
        : '<div class="small mut">Nothing to batch-cook for these days.</div>'}</div>`).join("")}
    ${nights.length ? `<h3>🌙 Night-before jobs</h3>${nights.map(wd => `<div class="small" style="padding:3px 0"><b>${wd} night:</b> ${plan.nightly[wd].map(esc).join(" · ")}</div>`).join("")}` : ""}
    <div class="tiny mut" style="margin-top:8px">Store food in airtight boxes and cool it within an hour of cooking. Reheat once only. Rice is best cooked fresh or kept 1 day at most.</div>
    <div class="row wrap" style="margin-top:10px"><button class="btn" data-act="openGrocery">🛒 Grocery list</button><a class="btn ghost" href="${waLink(prepText(plan))}" target="_blank" rel="noopener">Share</a></div>`);
}
function prepText(plan) {
  return `🔪 FitPlan meal prep\n\n${plan.sessions.map(s => `*${s.day} (~${s.minutes} min, for ${s.covers.join(", ")})*\n${s.tasks.map(t => `• ${t.text}`).join("\n")}`).join("\n\n")}`;
}
/** Food-tab card. */
function shopCard() {
  const list = groceryList(), n = list.reduce((a, c) => a + c.items.length, 0), g = groceryState(), done = list.flatMap(c => c.items).filter(x => g.checked[x.key]).length, plan = prepPlan();
  return `<div class="card"><h2>🛒 Shopping & prep</h2><div class="grid2">
    <button class="btn sec" data-act="openGrocery">🛒 Grocery list<br><span class="tiny">${n} items${done ? ` · ${done} ticked` : ""}</span></button>
    <button class="btn sec" data-act="openPrep">🔪 Meal prep<br><span class="tiny">${plan.sessions.map(s => `${s.day} ~${s.minutes} min`).join(" · ")}</span></button></div></div>`;
}
/** Today-tab nudge on prep days and on evenings with a night-before job. */
function prepNudge(k) {
  const wd = L.weekdayKey(k), plan = prepPlan(), s = plan.sessions.find(x => x.day === wd && x.tasks.length), night = plan.nightly[wd] || [];
  if (!s && !night.length) return "";
  return `<div class="card" data-act="openPrep">${s ? `<b>🔪 Prep day:</b> <span class="small">${s.tasks.length} batch jobs, about ${s.minutes} min, covering ${s.covers.join(", ")}.</span>` : ""}
    ${night.length ? `<div class="small"${s ? ' style="margin-top:4px"' : ""}><b>🌙 Tonight:</b> ${night.map(esc).join(" · ")}</div>` : ""}<div class="tiny mut">Tap for the full plan ›</div></div>`;
}
