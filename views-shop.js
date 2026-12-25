/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Weekly grocery list and meal-prep planner, both built from the current meal plan (including swaps). */
const weekPlan = () => Object.fromEntries(WEEK.map(wd => [wd, dayPlanFor(wd)]));
// ---------- prices: rough defaults × city level, replaced by what this person really paid ----------
const PRICE_LEVELS = [["low", "Lower", 0.85], ["avg", "Typical", 1], ["high", "Premium", 1.25]];
const PCS_G = { egg: 50, banana: 120, apple: 180 }, UNIT_G = { kg: 1000, g: 1, L: 1000, ml: 1 };
const priceScale = () => (PRICE_LEVELS.find(x => x[0] === S.settings.priceLevel) || PRICE_LEVELS[1])[2];
const priceLearn = () => (D().priceLearn = D().priceLearn || {});
const priceRate = id => priceLearn()[id] || (Nutrition.PRICE[id] || 0) * priceScale();
const mealCostOf = parts => Nutrition.mealCost(parts, priceRate);
// ---------- money mode: each person chooses how much of the ₹ side they want ----------
const MONEY_MODES = [["off", "No costs"], ["est", "Estimates"], ["track", "Track spending"]];
const MONEY_HINT = { off: "No ₹ anywhere in the app.", est: "Rough costs from your meal plan and grocery list. You type nothing.", track: "Estimates, plus what you buy and spend, a weekly limit and your trends." };
const moneyMode = () => ((P() && P().profile) || {}).money || "est";
const moneyOn = () => moneyMode() !== "off";
/** Rough cost of one planned meal (0 when eaten out, hand-edited or priced as a ready-made item). */
const mealCostShown = m => (moneyOn() && m.where !== "out" && (m.parts || []).length ? Math.round(mealCostOf(m.parts)) : 0);
const costChip = m => { const c = mealCostShown(m); return c > 0 ? `<div class="gest">≈ ${inr(c)}</div>` : ""; };
const dayMealCost = wd => dayPlanFor(wd).meals.reduce((a, m) => a + mealCostShown(m), 0);
const weekLimit = () => (D().weekCap > 0 ? D().weekCap : 0);
/** One-line money summary at the top of Meals and Plan. Tapping opens the week's cost (or the Budget page when tracking). */
function moneyStrip(wd) {
  const mode = moneyMode(); if (mode === "off") return "";
  const dayC = Math.round(dayMealCost(wd)), when = wd === L.weekdayKey(TODAY) ? "Today's" : `${wd}'s`, dayTxt = dayC > 0 ? `${when} meals ≈ ${inr(dayC)}` : "";
  if (mode === "track") {
    const m = moneyWeek(), spent = m.g + m.o, left = m.cap - spent, pct = m.cap > 0 ? Math.min(100, Math.round(spent / m.cap * 100)) : 0, cls = spent > m.cap ? "bad" : spent > m.cap * 0.85 ? "warn" : "ok";
    return `<div class="card mstrip" data-act="tab" data-v="budget"><div class="row between"><div><div class="tiny mut">THIS WEEK</div><b class="mstrip-n">${inr(spent)} <span>of ${inr(m.cap)}</span></b></div>
      <span class="mstat ${cls}">${left >= 0 ? `${inr(left)} left` : `Over by ${inr(-left)}`}</span></div><div class="mbar sm"><i class="${cls}" style="width:${pct}%"></i></div>
      <div class="tiny mut" style="margin-top:6px">${dayTxt ? dayTxt + " · " : ""}Tap for your spending ›</div></div>`;
  }
  const wk = Math.round(weekShopCost()), lim = weekLimit(), over = lim > 0 && wk > lim;
  if (!(wk > 0)) return "";
  return `<div class="card mstrip" data-act="weekCost"><div class="row between"><div><div class="tiny mut">THIS WEEK'S GROCERIES</div><b class="mstrip-n">≈ ${inr(wk)}${lim ? ` <span>of ${inr(lim)}</span>` : ""}</b></div>
    ${lim ? `<span class="mstat ${over ? "bad" : "ok"}">${over ? `Over by ${inr(wk - lim)}` : `${inr(lim - wk)} under`}</span>` : '<span class="mstat">No limit</span>'}</div>
    ${lim ? `<div class="mbar sm"><i class="${over ? "bad" : wk > lim * 0.9 ? "warn" : "ok"}" style="width:${Math.min(100, Math.round(wk / lim * 100))}%"></i></div>` : ""}
    <div class="row between" style="margin-top:6px"><span class="tiny mut">${dayTxt ? dayTxt + " · " : ""}Tap for the week ›</span>${over ? '<button class="chip sel" style="white-space:nowrap" data-act="cheaper">💸 Make it cheaper</button>' : ""}</div></div>`;
}
/** The week's food cost by day, the limit, savings and the switch to tracking real spend. */
function weekCostSheet() {
  const wk = Math.round(weekShopCost()), lim = weekLimit(), over = lim > 0 && wk > lim, days = WEEK.map(wd => ({ wd, c: Math.round(dayMealCost(wd)) })), top = Math.max(1, ...days.map(d => d.c)), m = moneyWeek();
  openSheet(`<div id="wc-sheet"><div class="row between"><h2 style="margin:0">💰 This week's food cost</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="mbig" style="margin-top:8px">≈ ${inr(wk)} <span>groceries</span></div>
    <div class="tiny mut">From this week's grocery list (pack sizes included). Prices are typical for your city; real prices you enter teach the app.</div>
    <h3>Meals by day</h3>${days.map(d => `<div class="row" style="gap:8px;margin:5px 0"><span class="small" style="width:34px">${d.wd}</span><div class="mbar sm" style="flex:1;margin:0"><i style="width:${Math.round(d.c / top * 100)}%"></i></div><b class="small" style="width:56px;text-align:right">${d.c ? inr(d.c) : "–"}</b></div>`).join("")}
    ${m.planO > 0 ? `<div class="tiny mut" style="margin-top:6px">Eating out (about ${inr(m.planO)} a week) is not in this number.</div>` : ""}
    <h3>Weekly limit</h3>${lim ? `<div class="capset"><div class="stepper"><button class="chip" data-act="limitStep" data-v="-100" aria-label="Lower limit">−</button><b>${inr(lim)}</b><button class="chip" data-act="limitStep" data-v="100" aria-label="Raise limit">＋</button></div><button class="chip" data-act="limitNone">Remove limit</button></div>
      <div class="small" style="margin-top:6px">${over ? `⚠️ The plan is ${inr(wk - lim)} over.` : `✅ ${inr(lim - wk)} under.`}</div>`
      : `<div class="small mut">No limit set. A limit lets the app tell you when the plan costs too much.</div><button class="btn sec sm" style="margin-top:6px" data-act="limitSet">Set a limit</button>`}
    ${wk > 0 ? `<button class="btn full ${over ? "" : "sec"}" style="margin-top:10px" data-act="cheaper">💸 Make it cheaper${over ? ` (get under ${inr(lim)})` : " (trim about 10%)"}</button>
      <div class="tiny mut" style="margin-top:4px">Swaps costly meals for similar ones with the same calories and protein. You can undo it.</div>` : ""}
    ${(D().cheapUndo || []).length ? '<button class="btn ghost sm" style="margin-top:6px" data-act="cheaperUndo">↺ Undo the last savings</button>' : ""}
    <div class="row wrap" style="gap:6px;margin-top:10px"><span class="tiny mut">Typical prices in</span>${PRICE_LEVELS.map(([id, n]) => `<button class="chip ${(S.settings.priceLevel || "avg") === id ? "sel" : ""}" data-act="priceLevel" data-v="${id}">${n}</button>`).join("")}</div>
    <div class="note info" style="margin-top:10px">Want to see what you actually spend? <button class="chip sel" data-act="setMoney" data-v="track" data-close="1">Track spending</button></div>
    <button class="btn full okb" style="margin-top:10px" data-act="openGrocery">🛒 Open the grocery list</button></div>`);
}
/** Swaps the costliest meals for cheaper ones with the same calories and protein until the week is under target. Returns what changed. */
function makeCheaper(target) {
  const before = Math.round(weekShopCost()), cands = [], undo = [];
  WEEK.forEach(wd => dayPlanFor(wd).meals.forEach((m, i) => {
    if (!m.slotKind || m.where === "out" || !(m.parts || []).length || m.parts.some(([id]) => String(id).startsWith("f:"))) return;
    const c0 = mealCostOf(m.parts), best = mealAlternatives(wd, i).map(a => ({ a, s: c0 - mealCostOf(a.parts || []) })).filter(x => x.s >= 5).sort((x, y) => y.s - x.s)[0];
    if (best) cands.push({ wd, i, ...best });
  }));
  cands.sort((x, y) => y.s - x.s);
  let cur = before;
  for (const c of cands) {
    if (cur <= target) break;
    const e = D().mealEdits[c.wd] = D().mealEdits[c.wd] || {};
    undo.push({ wd: c.wd, i: c.i, prev: e[c.i] });
    e[c.i] = altEdit(c.a); cur = Math.round(weekShopCost());
  }
  D().cheapUndo = undo;
  return { before, after: cur, swaps: undo.length };
}
const itemEst = x => (String(x.key).startsWith("f:") || !x.grams ? null : x.grams / 1000 * priceRate(x.key));
/** Grams in a bought quantity, or null when the unit can't be turned into weight (pack, pcs of something unknown). */
function boughtGrams(key, qty, unit) {
  if (UNIT_G[unit]) return qty * UNIT_G[unit];
  if (PCS_G[key] && (unit === "pcs" || unit === "dozen")) return qty * (unit === "dozen" ? 12 : 1) * PCS_G[key];
  return null;
}
/** Week's shopping list for one person: the basis of the food estimate on the Budget page. */
function weekShopCost() { return groceryList(1).flatMap(c => c.items).reduce((a, x) => a + (itemEst(x) || 0), 0); }
/** What the person paid for a list item: teaches the price estimate and lands in this week's Groceries spend. */
function groceryPaid(key, f) {
  const sid = `g:${key}:${weekStartKey()}`, price = Number(f.price);
  if (moneyMode() !== "track") { learnPrice(key, f); return; }
  D().spends = D().spends.filter(s => s.id !== sid);
  if (!(price > 0)) { if (groceryState().checked[key]) groceryTicked(key, true); return; }
  const it = groceryList().flatMap(c => c.items).find(x => x.key === key);
  D().spends.push({ id: sid, date: TODAY, cat: "Groceries", amount: price, note: it ? it.name : key, src: "grocery" });
  learnPrice(key, f);
}
function learnPrice(key, f) {
  const price = Number(f.price), qty = Number(f.qty), grams = qty > 0 ? boughtGrams(key, qty, f.unit) : null, base = Nutrition.PRICE[key] || 0;
  if (price > 0 && grams && base) { const perKg = price / (grams / 1000); if (perKg >= base * 0.3 && perKg <= base * 4) priceLearn()[key] = Math.round(perKg * 100) / 100; }
}
/** Ticking an item as bought counts its estimate as spent until the real price is typed in. */
function groceryTicked(key, on) {
  if (moneyMode() !== "track") return;
  const sid = `g:${key}:${weekStartKey()}`, has = D().spends.find(s => s.id === sid);
  if (!on) { if (has && has.est) D().spends = D().spends.filter(s => s !== has); return; }
  if (has) return;
  const it = groceryList().flatMap(c => c.items).find(x => x.key === key), e = it ? itemEst(it) : null;
  if (e > 0) D().spends.push({ id: sid, date: TODAY, cat: "Groceries", amount: Math.round(e), note: it.name, src: "grocery", est: true });
}
const weekStartKey = () => L.addDays(TODAY, -((new Date().getDay() + 6) % 7));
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
    <div class="small mut" style="margin:4px 0">On your list: ${esc(it.text)}${moneyOn() && itemEst(it) != null ? ` · estimate ≈ ${inr(itemEst(it))}` : ""}</div>
    <label class="f" style="margin-top:8px">Brand</label>${brandPick("gi-brand", m.brand, list)}
    <div class="grid2" style="margin-top:8px"><div><label class="f">Quantity bought</label><input id="gi-qty" type="number" inputmode="decimal" min="0" value="${esc(m.qty == null ? "" : m.qty)}" placeholder="e.g. 1"></div>
      <div><label class="f">Unit</label><select id="gi-unit">${["kg", "g", "L", "ml", "pack", "dozen", "pcs"].map(u => `<option ${(m.unit || "pack") === u ? "selected" : ""}>${u}</option>`).join("")}</select></div></div>
    <label class="f" style="margin-top:8px">Price paid (₹)</label><input id="gi-price" type="number" inputmode="decimal" min="0" value="${esc(m.price == null ? "" : m.price)}" placeholder="e.g. 62">
    <div class="tiny mut" style="margin-top:6px">Remembered for next week, so you only type it once.</div>
    <button class="btn full okb" style="margin-top:12px" data-act="gInfoSave">Save</button>${groceryInfo()[k] ? '<button class="btn full danger" style="margin-top:6px" data-act="gInfoClear">Clear details</button>' : ""}`);
}
function groceryList(people = groceryState().people) {
  const extra = (groceryState().extra || []).flatMap(x => x.ing.map(([i, g]) => ["i:" + i, g * x.serv]));
  return Nutrition.groceryList(WEEK.map(wd => dayPlanFor(wd)).concat(extra.length ? [{ meals: [{ abs: true, parts: extra }] }] : []), FOODS.concat(recipeFoods()), people);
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
    ${list.length ? list.map(c => `<h3>${esc(c.category)}</h3>${c.items.map(x => `<div class="item tick ${g.checked[x.key] ? "done" : ""}" data-act="gTick" data-k="${esc(x.key)}"><span class="box"></span><div class="body"><b>${esc(x.name)}</b>${groceryMeta(x.key) ? `<div class="gmeta">${groceryMeta(x.key)}</div>` : ""}</div><div class="kc">${esc(x.text)}${moneyOn() && itemEst(x) != null ? `<div class="gest">≈ ${inr(itemEst(x))}</div>` : ""}</div><button class="gedit" data-act="gInfo" data-k="${esc(x.key)}" aria-label="Brand and price for ${esc(x.name)}">${groceryInfo()[x.key] ? "✎" : "＋"}</button></div>`).join("")}`).join("")
      : '<div class="note info">Nothing to buy: every meal this week is eaten out.</div>'}
    ${(() => { const inf = groceryInfo(), est = all.reduce((a, x) => a + (itemEst(x) || 0), 0), pr = all.filter(x => inf[x.key] && inf[x.key].price !== "" && inf[x.key].price != null),
      paid = pr.reduce((a, x) => a + Number(inf[x.key].price), 0), estPr = pr.reduce((a, x) => a + (itemEst(x) || 0), 0), diff = estPr > 0 ? Math.round((paid / estPr - 1) * 100) : null;
      if (!moneyOn()) return "";
      return `<div class="gtotal"><b>≈ ${inr(est)}</b> <span class="mut">estimated for ${all.length} items${g.people > 1 ? ` · ${g.people} people` : ""}</span>
        ${pr.length ? `<div class="small" style="margin-top:2px">You paid <b>${inr(paid)}</b> on ${pr.length} item${pr.length > 1 ? "s" : ""}${diff != null ? ` <span class="${diff > 8 ? "gup" : diff < -8 ? "gdn" : "mut"}">(${diff > 0 ? "+" : ""}${diff}% vs estimate)</span>` : ""}. Prices you enter replace the estimate next time.</div>` : '<div class="tiny mut" style="margin-top:4px">Tap ＋ on an item to enter what you paid. It also lands in your Budget.</div>'}
        <div class="row wrap" style="gap:6px;margin-top:6px"><span class="tiny mut">Typical prices in</span>${PRICE_LEVELS.map(([id, n]) => `<button class="chip ${(S.settings.priceLevel || "avg") === id ? "sel" : ""}" data-act="priceLevel" data-v="${id}">${n}</button>`).join("")}</div></div>`; })()}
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
      ${tasks.length ? tasks.map(t => { const k = `${s.day}:${t.key}`; return `<div class="item tick ${st.done[k] ? "done" : ""} ${t.skipped ? "skipped" : ""}" data-act="prepTick" data-k="${esc(k)}"><span class="box"></span><div class="body small">${t.swapped ? '<span class="badge">swapped</span> ' : ""}${esc(t.text)}</div><div class="kc tiny">${t.min ? t.min + " min" : ""}<br>${t.recipe ? `<button class="chip" data-act="recipeOpen" data-id="${esc(t.recipe)}">📖</button>` : ""}<button class="chip" data-act="prepSwap" data-k="${esc(k)}" data-label="${esc(t.skipped || t.swapped ? "" : t.text)}">⇄</button></div></div>`; }).join("")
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
/** This week's grocery list hasn't been started (nothing ticked since the week began). */
function groceryMissing() { const g = groceryState(); return !g.at && groceryList().some(c => c.items.length); }
function groceryNudge() {
  if (!groceryMissing()) return "";
  const n = groceryList().reduce((a, c) => a + c.items.length, 0);
  return `<div class="card needcard" data-act="openGrocery"><b>🛒 This week's grocery list isn't done</b><div class="tiny mut">${n} items for your plan. Open it, tick what you buy and add what you paid.${moneyOn() ? " Prices make your weekly estimate more accurate." : ""} ›</div></div>`;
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
