/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Food, Body, Money and Stats views. */
/** Meals › Plan: targets, the weekly plan, last 7 days, shopping. */
function viewWeek() {
  const dk = UI.eatDay || L.weekdayKey(UI.viewDate), dp = dayPlanFor(dk), t = targets();
  const total = dp.meals.reduce((a, m) => ({ kcal: a.kcal + m.kcal, p: a.p + m.protein }), { kcal: 0, p: 0 });
  const ct = targets();
  let h = `<div class="card"><h2>🎯 Daily targets</h2><div class="grid3">${kpi("Calories", ct.kcal.toLocaleString("en-IN"), `${ct.kcalLo}–${ct.kcalHi}`)}${kpi("Protein", ct.protein + " g", `min ${ct.proteinMin} g`)}${kpi("Carbs", (ct.carbs || 0) + " g", "")}
    ${kpi("Fat", (ct.fat || 0) + " g", "")}${kpi("Fiber", (ct.fiber || 0) + " g", "")}${kpi("Water", ct.water + " L", "")}</div></div>`;
  h += moneyStrip(dk) + `<div class="card"><h2>🍽️ Meal plan</h2><div class="chips" style="margin-bottom:8px">${WEEK.map(d => `<button class="chip ${d === dk ? "sel" : ""}" data-act="eatDay" data-v="${d}">${d}</button>`).join("")}</div>
    <div class="small mut">${esc(dp.title)} · ${esc(dp.tag)} · planned ${total.kcal} kcal / ${total.p} g protein${dayMealCost(dk) ? ` · ≈ ${inr(dayMealCost(dk))}` : ""} · tap a meal for its recipe and swaps</div>
    ${dp.meals.map((m, i) => (m.kcal || m.protein) ? `<div class="item" data-act="mealDetail" data-day="${dk}" data-i="${i}"><div class="t">${esc(m.time)}</div><div class="body"><b>${esc(m.meal)}</b>${m.edited ? ' <span class="badge">edited</span>' : ""}
      <div class="small">${esc(m.desc)}</div>${m.supp ? `<div class="supp">💊 ${esc(m.supp)}</div>` : ""}${recipeChips(m)}</div><div class="kc">${m.kcal} kcal<br>P ${m.protein} · C ${m.carbs || 0} · F ${m.fat || 0}${costChip(m)}</div>
      <button class="chip" data-act="editMeal" data-day="${dk}" data-i="${i}">✎</button></div>` : "").join("")}</div>`;
  const days = Array.from({ length: 7 }, (_, i) => L.addDays(UI.viewDate, i - 6));
  const rows = days.map(k => ({ k, tot: D().logs[k] ? L.dayTotals(dayPlan(k), D().logs[k]) : null }));
  const logged = rows.filter(r => r.tot && (r.tot.kcal || r.tot.protein));
  const avg = f => (logged.length ? Math.round(logged.reduce((a, r) => a + r.tot[f], 0) / logged.length) : 0);
  h += `<div class="card"><h2>📈 Last 7 days</h2><div class="grid2" style="margin-bottom:8px">${kpi("Avg calories", logged.length ? avg("kcal") : "—", `target ${t.kcal}`)}${kpi("Avg protein", logged.length ? avg("protein") + " g" : "—", `minimum ${t.proteinMin} g`)}</div>
    <table><tr><th>Day</th><th class="r">kcal</th><th class="r">Protein</th><th class="r">On target</th></tr>${rows.map(r => {
      const ok = r.tot && r.tot.protein >= t.proteinMin && r.tot.kcal >= t.kcalLo * 0.9 && r.tot.kcal <= t.kcalHi;
      return `<tr><td>${fmtDate(r.k)}</td><td class="r">${r.tot ? r.tot.kcal : "—"}</td><td class="r">${r.tot ? r1(r.tot.protein) + " g" : "—"}</td><td class="r">${r.tot && r.tot.kcal ? (ok ? "✅" : "⚠️") : ""}</td></tr>`;
    }).join("")}</table></div>`;
  h += shopCard();
  if (D().customFoods.length) h += `<div class="card"><h2>🥗 My foods</h2>${D().customFoods.map((f, i) => `<div class="item"><div class="body small"><b>${esc(f.name)}</b></div><div class="kc">${f.kcal} kcal · ${f.protein} g</div><button class="chip" data-act="delMyFood" data-i="${i}">✕</button></div>`).join("")}</div>`;
  return h;
}

function viewBody() {
  const p = P(), pts = weights(), ma = L.movingAverage(pts), k = UI.viewDate, adv = currentAdvice(k), rate = L.weeklyRate(pts, k), adj = D().adjust, t = targets();
  const startW = pts.length ? pts[0].value : p.bwStart, nowW = ma.length ? ma[ma.length - 1].value : startW, end = L.addDays(S.start, 84), goalW = goalWeight();
  const from = [S.start, pts.length ? pts[0].date : S.start, L.addDays(k, -28)].sort()[0], to = [end, k].sort()[1], l = getLog(k);
  const eta = rate != null && rate < 0 && nowW > goalW ? fmtDate(L.addDays(k, Math.round(((nowW - goalW) / -rate) * 7))) : null;
  const lastAdj = adj.history[adj.history.length - 1];
  let adjHtml = "";
  if (adv.delta) adjHtml = L.canAdjust(adj.history, k)
    ? `<button class="btn ${adv.delta < 0 ? "" : "okb"} full" style="margin-top:8px" data-act="applyAdjust">Apply: ${adv.delta > 0 ? "+" : ""}${adv.delta} kcal → new target ${t.kcal + adv.delta} kcal</button>`
    : `<div class="tiny mut" style="margin-top:6px">Last change on ${fmtDate(lastAdj.date)}. Give it 2 weeks; next change possible from ${fmtDate(L.addDays(lastAdj.date, 14))}.</div>`;
  let h = goalMode() === "cut" && ma.length && nowW <= goalW
    ? `<div class="note good">🎯 <b>Goal weight reached (${goalW} kg)!</b> Switch to <b>Maintain</b>, or a <b>Lean bulk</b> to build muscle. <div class="row" style="margin-top:6px"><button class="btn sm" data-act="setGoal" data-v="maintain">Maintain</button><button class="btn sm okb" data-act="setGoal" data-v="bulk">Lean bulk</button></div></div>` : "";
  h += `<div class="card"><h2>⚖️ Weight <span class="badge ${adv.level === "good" ? "good" : adv.level === "warn" ? "warn" : ""}">${rate == null ? "collecting data" : (rate > 0 ? "+" : "") + rate.toFixed(2) + " kg/wk"}</span></h2>
    <label class="f">Morning weight on ${fmtDate(k)} (kg)</label><input type="number" inputmode="decimal" step="0.1" data-field="weight" value="${l.weight || ""}" placeholder="e.g. 72.4" style="margin-bottom:10px">
    <div class="grid3" style="margin-bottom:10px">${kpi("Start", startW.toFixed(1), "kg")}${kpi("Now (7-day avg)", nowW.toFixed(1), `${nowW - startW >= 0 ? "+" : ""}${(nowW - startW).toFixed(1)} kg`)}${kpi("Goal", goalW, goalMode() === "cut" ? `${Math.max(0, nowW - goalW).toFixed(1)} kg to go` : { maintain: "maintaining", bulk: "lean bulk" }[goalMode()])}</div>
    ${lineChart({ from, to, series: [{ points: [{ date: S.start, value: p.bwStart }, { date: end, value: p.goal }], color: "#a5a9c8", dash: "6 5", width: 2 },
      { points: pts, color: "#b5adff", line: false, dots: true }, { points: ma, color: accent() }], hlines: [{ value: goalW, color: "#12b886", label: `goal ${goalW} kg` }] })}
    <div class="tiny mut">Dots = daily weigh-ins · solid line = 7-day average · dashed = the plan (${p.bwStart} → ${p.goal} kg over 12 weeks)</div>
    <div class="note ${adv.level === "good" ? "good" : adv.level === "warn" ? "warn" : "info"}" style="margin-top:10px"><b>Check-in:</b> ${esc(adv.text)}${eta ? `<br>At this rate you reach ${goalW} kg around <b>${eta}</b>.` : ""}${adjHtml}</div>
    ${adj.history.length ? `<div class="tiny mut">Calorie changes: ${adj.history.map(a => `${shortDate(a.date)} ${a.delta > 0 ? "+" : ""}${a.delta}`).join(" · ")} · now ${t.kcal} kcal <a href="#" data-act="undoAdjust">undo last</a></div>` : ""}</div>`;
  h += adaptiveCard(k);
  const wv = latest("waist"), nv = latest("neck"), bf = wv && nv ? L.navyBodyFat(p.height, wv.value, nv.value) : null;
  h += `<div class="card"><h2>📏 Measurements (cm) <span class="tiny mut">${fmtDate(k)}</span></h2><div class="grid3">${MEAS.map(([f, lb]) => `<div><label class="f">${lb}</label><input type="number" inputmode="decimal" step="0.5" data-field="${f}" value="${l[f] || ""}" placeholder="cm"></div>`).join("")}</div>
    <table style="margin-top:10px"><tr><th>Measure</th><th class="r">First</th><th class="r">Latest</th><th class="r">Change</th></tr>${MEAS.map(([f, lb]) => {
      const s = series(f); if (!s.length) return "";
      const d = s[s.length - 1].value - s[0].value;
      return `<tr><td>${lb}</td><td class="r">${s[0].value}</td><td class="r">${s[s.length - 1].value}</td><td class="r" style="color:${(f === "waist" || f === "hips") ? (d <= 0 ? "var(--ok)" : "var(--bad)") : (d >= 0 ? "var(--ok)" : "var(--mut)")}">${d > 0 ? "+" : ""}${d.toFixed(1)}</td></tr>`;
    }).join("") || `<tr><td colspan="4" class="mut">Measure once a week (Sunday morning). Waist + neck give a body-fat estimate.</td></tr>`}</table>
    ${bf != null ? `<div class="note info" style="margin-top:10px"><b>Estimated body fat: ${bf.toFixed(1)}%</b> (US Navy method, from waist ${wv.value} cm + neck ${nv.value} cm + height ${p.height} cm) · lean mass ≈ ${(nowW * (1 - bf / 100)).toFixed(1)} kg. It's an estimate, so watch the trend, not the exact number.</div>` : ""}</div>`;
  h += `<div class="card"><h2>📸 Progress photos</h2><div class="small mut">Same spot, same light, every 2 weeks. Photos stay on this phone only (they're not in backups).</div>
    <div class="row" style="margin:8px 0"><select id="photoPose">${["Front", "Side", "Back"].map(x => `<option ${x === UI.photoPose ? "selected" : ""}>${x}</option>`).join("")}</select>
    <label class="btn" style="flex:none">📷 Add photo<input type="file" id="photoFile" accept="image/*" class="hide"></label></div><div id="photos" data-async class="small mut">Loading photos…</div></div>`;
  h += `<div class="card"><h2>⚖️ Recent weigh-ins</h2><table><tr><th>Date</th><th class="r">Weight</th><th class="r">7-day avg</th></tr>${ma.slice(-10).reverse().map(m => `<tr><td>${fmtDate(m.date)}</td><td class="r">${pts.find(q => q.date === m.date).value.toFixed(1)}</td><td class="r">${m.value.toFixed(1)}</td></tr>`).join("") || `<tr><td colspan="3" class="mut">No weigh-ins yet.</td></tr>`}</table></div>`;
  return h;
}

/** Fills the photo gallery after the Body view renders (IndexedDB is async). */
function loadPhotos() {
  const box = document.getElementById("photos");
  if (!box) return;
  PDB.all().then(all => {
    const mine = all.filter(x => x.who === S.active).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const sig = mine.map(x => x.id).join() + "|" + UI.cmpA + "|" + UI.cmpB + "|" + UI.cmpMode + "|" + UI.photoPose; // unchanged photos: leave the grid alone (no flicker)
    if (box.dataset.sig === sig && box.firstChild) return;
    box.dataset.sig = sig;
    UI.photoUrls.forEach(u => URL.revokeObjectURL(u)); UI.photoUrls = [];
    if (!mine.length) { box.innerHTML = "No photos yet."; return; }
    const url = ph => { const u = URL.createObjectURL(ph.blob); UI.photoUrls.push(u); return u; };
    const dates = [...new Set(mine.map(x => x.date))];
    const pose = UI.photoPose, a = UI.cmpA || dates[dates.length - 1], b = UI.cmpB || dates[0];
    const pick = d => mine.find(x => x.date === d && x.pose === pose);
    let h = `<div class="photos">${mine.slice(0, 12).map(ph => `<figure><img src="${url(ph)}" alt="${esc(ph.pose)}"><figcaption>${shortDate(ph.date)} · ${esc(ph.pose)}</figcaption><button data-act="delPhoto" data-id="${esc(ph.id)}">✕</button></figure>`).join("")}</div>`;
    if (dates.length > 1) {
      const sel = (id, v) => `<select id="${id}">${dates.map(d => `<option value="${d}" ${d === v ? "selected" : ""}>${fmtDate(d)}</option>`).join("")}</select>`;
      const pa = pick(a), pb = pick(b);
      const slide = UI.cmpMode !== "side" && pa && pb;
      h += `<h3>Compare (${esc(pose)}) <span class="seg2"><button class="chip ${slide ? "sel" : ""}" data-act="cmpMode" data-v="slide">Slider</button><button class="chip ${slide ? "" : "sel"}" data-act="cmpMode" data-v="side">Side by side</button></span></h3>`;
      h += slide
        ? `<div class="row" style="gap:8px;margin-bottom:8px"><div style="flex:1"><div class="tiny mut">Before</div>${sel("cmpA", a)}</div><div style="flex:1"><div class="tiny mut">After</div>${sel("cmpB", b)}</div></div>
          <div class="ba" style="--p:50"><img src="${url(pb)}" alt="After, ${esc(fmtDate(b))}"><img class="fg" src="${url(pa)}" alt="Before, ${esc(fmtDate(a))}"><span class="baL l">Before · ${esc(shortDate(a))}</span><span class="baL r">After · ${esc(shortDate(b))}</span><span class="baH"><i>‹ ›</i></span><input type="range" class="baR" min="0" max="100" value="50" aria-label="Drag to compare before and after"></div>`
        : `<div class="cmp"><div>${sel("cmpA", a)}${pa ? `<img src="${url(pa)}" style="margin-top:6px">` : `<div class="tiny mut">No ${pose} photo</div>`}</div>
        <div>${sel("cmpB", b)}${pb ? `<img src="${url(pb)}" style="margin-top:6px">` : `<div class="tiny mut">No ${pose} photo</div>`}</div></div>`;
    }
    box.innerHTML = h;
  }).catch(e => { box.textContent = "Photos unavailable in this browser: " + e.message; });
}

/** Cheapest protein: ₹ per 25 g from the groceries and powders you entered prices for. */
function proteinValueCard() {
  const inf = (typeof groceryInfo === "function" ? groceryInfo() : {}), ING = Nutrition.INGREDIENTS, pr = P().profile || {};
  const foods = Protein.foods(Object.entries(inf).filter(([k]) => ING[k]).map(([k, m]) => ({ key: k, name: ING[k][0], brand: m.brand, price: m.price, qty: m.qty, unit: m.unit, per100: ING[k][2] })));
  const powders = Protein.powders(["whey", "plant"].filter(id => (pr.suppInfo || {})[id]).map(id => { const m = pr.suppInfo[id]; return { key: id, name: id === "whey" ? "Whey protein" : "Plant protein", brand: m.brand, price: m.price, qty: m.qty, unit: m.unit, perServing: 24 }; }));
  const rows = Protein.rank(foods, powders);
  if (!rows.length) return `<div class="card"><h2>💪 Protein value</h2><div class="small mut">See what 25 g of protein costs from each thing you buy. Add a price and quantity to your groceries (Meals › Grocery list) or whey (Meals › Supps), then compare here.</div></div>`;
  const max = rows[rows.length - 1].per25;
  return `<div class="card"><h2>💪 Protein value <span class="tiny mut">₹ per 25 g protein</span></h2>${rows.map((r, i) => `<div class="pv ${i === 0 && rows.length > 1 ? "best" : ""}"><span class="pvn">${esc(r.name)}</span><span class="pvp">₹${r.per25}<small>per 25 g</small></span>
    <span class="pvb">${esc([r.brand, "₹" + r.price.toLocaleString("en-IN") + " for " + r.protein + " g"].filter(Boolean).join(" · "))}</span><div class="pvbar"><i style="width:${Math.max(8, Math.round(r.per25 / max * 100))}%"></i></div></div>`).join("")}
    <div class="tiny mut" style="margin-top:6px">Raw weight from your latest price and quantity. A shorter bar is cheaper protein. Whey assumes 24 g a scoop.</div></div>`;
}
const wsOf = k => L.addDays(k, -((L.parseKey(k).getDay() + 6) % 7));
const AMT_CHIPS = [100, 200, 500, 1000];
function spendSheet(cat) {
  const c = SPEND_CATS.includes(cat) ? cat : "Groceries";
  openSheet(`<div class="row between"><h2 style="margin:0">💸 Add a spend</h2><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
    <input type="number" inputmode="numeric" id="sp-amt" class="bigamt" placeholder="₹ 0" style="margin-top:10px">
    <div class="chips" style="margin:8px 0">${AMT_CHIPS.map(n => `<button class="chip" data-act="spAmt" data-v="${n}">₹${n}</button>`).join("")}</div>
    <input type="hidden" id="sp-cat" value="${c}">
    <div class="chips" id="sp-cats">${SPEND_CATS.map(x => `<button class="chip ${x === c ? "sel" : ""}" data-act="spCat" data-v="${x}">${x}</button>`).join("")}</div>
    <details style="margin-top:10px"><summary class="small mut">Date and note (optional)</summary><div class="grid2" style="margin-top:6px"><div><label class="f">Date</label><input type="date" id="sp-date" value="${TODAY}"></div>
      <div><label class="f">Note</label><input id="sp-note" placeholder="e.g. Avvatar 2 kg"></div></div></details>
    <button class="btn full okb" style="margin-top:12px" data-act="addSpend">Add spend</button>`);
}
/** One week of the budget: what the plan says it costs, what was spent, and the budget the person set (or the plan's own). */
function moneyWeek(off = UI.moneyWk || 0) {
  const plan = P(), wk = Math.round(weekShopCost()), ws = L.addDays(wsOf(TODAY), 7 * off), we = L.addDays(ws, 6);
  const food = plan.food.map(f => f.id === "groceries" && wk > 0 ? { ...f, name: "Home groceries (from your meal plan)", weekly: wk } : f), b = L.budget({ ...plan, food }, D().overrides);
  const planG = (b.food.find(f => f.id === "groceries") || {}).weekly || 0, planO = b.food.filter(f => f.id !== "groceries").reduce((a, f) => a + f.weekly, 0);
  const spendIn = (from, to, cats) => D().spends.filter(s => s.date >= from && s.date <= to && (!cats || cats.includes(s.cat))).reduce((a, s) => a + s.amount, 0);
  const defCap = Math.max(100, Math.round((planG + planO) / 50) * 50), cap = D().weekCap > 0 ? D().weekCap : defCap;
  const weeks = [1, 2, 3, 4, 5, 6].map(i => { const f = L.addDays(wsOf(TODAY), -7 * i); return { ws: f, v: spendIn(f, L.addDays(f, 6), ["Groceries", "Eating out"]) }; }).reverse();
  const seen = weeks.slice(-4).filter(w => w.v > 0), usual = seen.length >= 2 ? Math.round(seen.reduce((a, w) => a + w.v, 0) / seen.length / 50) * 50 : 0;
  return { b, wk, ws, we, planG, planO, defCap, cap, weeks, usual, off,
    g: spendIn(ws, we, ["Groceries"]), o: spendIn(ws, we, ["Eating out"]), other: spendIn(ws, we, ["Supplements", "Gym", "Other"]), list: D().spends.filter(s => s.date >= ws && s.date <= we) };
}
function viewMoney() {
  if (moneyMode() !== "track") return `<div class="card"><h2>💰 Budget</h2><div class="small">${moneyMode() === "off" ? "Food costs are switched off." : "You're seeing cost estimates only."} Turn on <b>Track spending</b> to log what you buy, set a weekly limit and see your trend.</div>
    <div class="row wrap" style="margin-top:10px"><button class="btn okb" data-act="setMoney" data-v="track">Track spending</button>${moneyMode() === "off" ? '<button class="btn sec" data-act="setMoney" data-v="est">Show estimates</button>' : ""}</div></div>`;
  const m = moneyWeek(), { b, wk, cap, defCap } = m, spent = m.g + m.o, plan = P();
  const dayIdx = (new Date().getDay() + 6) % 7, daysLeft = 7 - dayIdx, pace = cap * (dayIdx + 1) / 7, cur = m.off === 0;
  const pct = cap > 0 ? Math.min(100, Math.round(spent / cap * 100)) : 0, cls = spent > cap ? "bad" : cur && spent > pace * 1.05 ? "warn" : "ok";
  const label = cur ? "This week" : m.off === -1 ? "Last week" : `${shortDate(m.ws)} – ${shortDate(m.we)}`;
  const status = spent > cap ? `⚠️ ${inr(spent - cap)} over this week's budget` : !cur ? `${inr(cap - spent)} under budget`
    : spent === 0 && !m.list.length ? `About ${inr(cap / 7)} a day fits your budget` : spent > pace * 1.05 ? `Ahead of pace by ${inr(spent - pace)}. About ${inr((cap - spent) / daysLeft)} a day keeps you inside the budget.` : `On track · about ${inr((cap - spent) / daysLeft)} a day left`;
  let h = `<div class="card mhero"><div class="row between"><div class="wknav"><button class="chip" data-act="weekGo" data-v="-1" aria-label="Previous week">‹</button><span class="kick">${esc(label)}</span><button class="chip" data-act="weekGo" data-v="1" aria-label="Next week" ${cur ? "disabled" : ""}>›</button></div>
    <button class="chip sel" data-act="spendSheet">＋ Add spend</button></div>
    <div class="mbig">${inr(spent)} <span>of ${inr(cap)}</span></div>
    <div class="mbar"><i class="${cls}" style="width:${pct}%"></i>${cur ? `<u style="left:${Math.round((dayIdx + 1) / 7 * 100)}%" title="where you should be today"></u>` : ""}</div>
    <div class="small" style="margin-top:6px">${status}</div>
    <div class="capset"><span class="tiny mut">Weekly food budget</span><div class="stepper"><button class="chip" data-act="capStep" data-v="-100" aria-label="Lower budget">−</button><b>${inr(cap)}</b><button class="chip" data-act="capStep" data-v="100" aria-label="Raise budget">＋</button></div>
      ${D().weekCap > 0 && D().weekCap !== defCap ? `<button class="chip" data-act="capReset">Plan estimate ${inr(defCap)}</button>` : ""}</div>
    ${m.usual && Math.abs(m.usual - cap) >= 100 ? `<div class="note info" style="margin-top:8px">📈 Your usual week lately is <b>${inr(m.usual)}</b>. <button class="chip" data-act="capUse" data-v="${m.usual}">Use that</button></div>` : ""}</div>`;
  const row = (name, v, p, act, sub, extra = "") => { const r = p ? v / p : 0, k = !p ? "" : r > 1 ? "bad" : r > 0.8 ? "warn" : "ok";
    return `<div class="catrow" data-act="${act}" ${extra}><div class="row between"><b>${name}</b><span>${inr(v)} <span class="mut small">of ${inr(p)}</span></span></div><div class="mbar sm"><i class="${k}" style="width:${Math.min(100, Math.round(r * 100))}%"></i></div><div class="tiny mut" style="margin-top:3px">${sub}</div></div>`; };
  h += `<div class="card"><h2>${cur ? "This week" : esc(label)} <span class="tiny mut">spent vs plan</span></h2>${row("🛒 Groceries", m.g, m.planG, "openGrocery", wk > 0 ? `Your meals need about ${inr(m.planG)} of shopping. Tick items as you buy them and they count here.` : "Open the grocery list")}
    ${m.planO > 0 ? row("🍽️ Eating out", m.o, m.planO, "spendSheet", "Tap to add a restaurant or takeaway spend", 'data-cat="Eating out"') : ""}
    ${m.other ? `<div class="tiny mut" style="margin-top:8px">Also ${inr(m.other)} on supplements, gym and other. These are not part of the weekly food budget.</div>` : ""}</div>`;
  if (m.weeks.some(w => w.v > 0)) {
    const top = Math.max(cap, ...m.weeks.map(w => w.v), spent) || 1, cols = [...m.weeks, { ws: m.ws, v: spent, now: true }].slice(-6);
    h += `<div class="card"><h2>📈 Your weeks</h2><div class="wtrend">${cols.map(w => `<div class="wcol"><div class="wbar"><i class="${w.v > cap ? "bad" : ""} ${w.now ? "now" : ""}" style="height:${Math.round(w.v / top * 100)}%"></i><u style="bottom:${Math.round(cap / top * 100)}%"></u></div><span>${esc(shortDate(w.ws))}</span></div>`).join("")}</div>
      <div class="tiny mut" style="margin-top:6px">Bars are groceries plus eating out. The line is your budget. ${m.usual ? `Your usual week is ${inr(m.usual)}.` : "A few more weeks and the app will suggest a budget from your own pattern."}</div></div>`;
  }
  if (m.list.length) {
    const list = [...m.list].sort((a, c) => (a.date < c.date ? 1 : -1)), shown = UI.allSpends ? list : list.slice(0, 5);
    h += `<div class="card"><h2>🧾 Spends</h2>${shown.map(s => `<div class="item"><div class="t">${shortDate(s.date)}</div><div class="body small"><b>${esc(s.cat)}</b> ${esc(s.note || "")}${s.est ? ' <span class="tiny mut">estimate</span>' : ""}</div><div class="kc"><b>${inr(s.amount)}</b></div><button class="chip" data-act="delSpend" data-id="${esc(s.id)}" aria-label="Delete">✕</button></div>`).join("")}
      ${list.length > 5 ? `<button class="chip" style="margin-top:6px" data-act="spendAll">${UI.allSpends ? "Show less" : `Show all ${list.length}`}</button>` : ""}</div>`;
  }
  const unpriced = suppsNeedPrice(plan.profile);
  const unpricedRows = unpriced.map(u => `<tr><td></td><td data-act="suppEdit" ${u.i >= 0 ? `data-i="${u.i}"` : `data-id="${esc(u.id)}"`}><b>${esc(u.name)}</b><div class="tiny">${needTag}</div></td><td class="r"><span class="needp">add ›</span></td><td class="r mut">–</td></tr>`).join("");
  const suppBody = `<div class="row between" style="margin-bottom:6px"><span class="tiny mut">per month</span><button class="chip" data-act="suppEdit" data-i="-1">＋ Add</button></div>${b.supps.length || unpriced.length ? `<table>
    <tr><th></th><th>Item</th><th class="r">Paid ₹</th><th class="r">/ month</th></tr>${b.supps.map(s => `<tr><td data-act="suppOn" data-id="${esc(s.id)}">${chk(s.on)}</td>
      <td data-act="suppEdit" ${String(s.id).startsWith("c") ? `data-i="${(plan.profile.customSupps || []).findIndex(c => c.id === s.id)}"` : `data-id="${esc(s.id)}"`}><b>${esc(s.name)}</b><div class="tiny mut">${[s.product, s.qty ? `${s.qty} ${s.unit || ""}`.trim() : "", s.qty ? `${s.perDay}/day` : "counted as one month"].filter(Boolean).map(esc).join(" · ")}</div></td><td class="r">${inr(s.price)}</td>
      <td class="r">${s.on ? inr(s.monthly) : `<span class="mut">${inr(s.monthly)}</span>`}</td></tr>`).join("")}${unpricedRows}
    <tr><td></td><td><b>Total</b></td><td></td><td class="r"><b>${inr(b.suppTotal)}</b></td></tr></table>` : `<div class="small mut">No supplement costs yet.</div>`}
`;
  const foodBody = `<div class="tiny mut" style="margin-bottom:6px">Home groceries follow your meal plan until you type your own weekly amount.</div><table><tr><th>Item</th><th class="r">Weekly ₹</th><th class="r">/ month</th></tr>${b.food.map(f => `<tr><td>${esc(f.name)}${D().overrides.food[f.id] != null ? ` <button class="chip" data-act="foodReset" data-id="${esc(f.id)}">↺</button>` : ""}</td>
    <td class="r"><input class="price" type="number" inputmode="numeric" data-food="${esc(f.id)}" value="${f.weekly}"></td><td class="r">${inr(f.monthly)}</td></tr>`).join("")}
    <tr><td><b>Total</b></td><td></td><td class="r"><b>${inr(b.foodTotal)}</b></td></tr></table>`;
  const restock = b.supps.filter(s => s.on).map(s => {
    const bought = D().purchases[s.id], left = L.daysLeft(s, bought, TODAY), c = left == null ? "" : left <= 0 ? "bad" : left <= 7 ? "warn" : "good";
    return `<div class="item"><div class="body"><b>${esc(s.name)}</b><div class="tiny mut">${esc(s.pack)}</div></div><input type="date" data-buy="${esc(s.id)}" value="${bought || ""}" style="width:140px">
      <span class="badge ${c}" style="min-width:64px;text-align:center">${left == null ? "—" : left <= 0 ? "Buy now" : left + " days"}</span></div>`;
  }).join("");
  const more = `${wk > 0 ? `<div class="small">Cooking your plan costs about <b>${inr(wk / 7)}</b> a day, <b>${inr(wk * 30 / 7)}</b> a month for one person. ${Object.keys(priceLearn()).length ? `Using what you really paid for ${Object.keys(priceLearn()).length} item${Object.keys(priceLearn()).length > 1 ? "s" : ""}.` : "Typical prices until you enter what you pay on the grocery list."}</div>` : ""}
    <div class="row wrap" style="gap:6px;margin:8px 0"><span class="tiny mut">Grocery prices in your city</span>${PRICE_LEVELS.map(([id, n]) => `<button class="chip ${(S.settings.priceLevel || "avg") === id ? "sel" : ""}" data-act="priceLevel" data-v="${id}">${n}</button>`).join("")}</div>
    <h3>Supplements</h3>${suppBody}<h3>Food lines</h3>${foodBody}${restock ? `<h3>Restock tracker</h3><div class="tiny mut" style="margin-bottom:6px">Set the date you opened each pack and the app counts down the days left.</div>${restock}` : ""}`;
  const pv = proteinValueCard();
  const needCard = unpriced.length ? `<div class="card needcard"><h2>💊 Add prices for your supplements</h2><div class="tiny mut" style="margin:-4px 0 8px">You picked these in setup. Add the brand and price so the budget is accurate.</div>
    <div class="chips">${unpriced.map(u => `<button class="chip needchip" data-act="suppEdit" ${u.i >= 0 ? `data-i="${u.i}"` : `data-id="${esc(u.id)}"`}>● ${esc(u.name)}</button>`).join("")}</div></div>` : "";
  return h + needCard + sect("m_more", "⚙️ Prices, supplements & more", `${inr(b.total)} a month plan${unpriced.length ? ` · <b class="needp">${unpriced.length} need price</b>` : ""}`, more) + (pv.includes("See what 25 g") ? "" : pv);
}

function viewRecipes() { return recipesCard(); }

function viewStats() {
  const t = targets(), k = UI.viewDate, wi = weekInfo(k), last14 = Array.from({ length: 14 }, (_, i) => L.addDays(k, i - 13));
  const tot = last14.map(d => (D().logs[d] ? L.dayTotals(dayPlan(d), D().logs[d]) : { kcal: 0, protein: 0 }));
  const sc7 = Array.from({ length: 7 }, (_, i) => scoreFor(L.addDays(k, -i))).filter(x => x != null);
  const weekStart = L.addDays(S.start, Math.max(wi.w - 1, 0) * 7);
  let doneW = 0, planned = 0;
  for (let i = 0; i < 7; i++) { const d = L.addDays(weekStart, i); if (workoutOn(d)) { planned++; if (D().logs[d] && D().logs[d].workout && D().logs[d].workout.done) doneW++; } }
  const allDone = Object.values(D().logs).filter(l => l.workout && l.workout.done).length, st = streakNow(k), prs = allPRs();
  let h = `<button class="btn full okb" style="margin-bottom:12px" data-act="report">📤 Share weekly report on WhatsApp</button>`;
  h += `<div class="grid2" style="margin-bottom:12px">${kpi("Streak", `${st} day${st === 1 ? "" : "s"}`, (scoreFor(k) || 0) >= 70 ? "daily score ≥ 70%" : "counts days ≥ 70%")}
    ${kpi("Avg score (7 days)", sc7.length ? Math.round(sc7.reduce((a, b) => a + b, 0) / sc7.length) + "%" : "—", `${sc7.length} days logged`)}
    ${kpi("Workouts this week", `${doneW} / ${planned}`, wi.w >= 1 ? wi.label : "program week")}${kpi("PRs", prs.length, `${allDone} workouts logged`)}</div>`;
  h += `<div class="card"><h2>🏆 Personal records</h2>${prs.length ? prs.slice(0, 5).map(p => `<div class="item"><div class="t">${shortDate(p.date)}</div><div class="body small"><b>${esc(p.ex)}</b></div><div class="kc"><b>${p.w} kg × ${p.r}</b><br>est. 1RM ${p.e1.toFixed(1)}</div></div>`).join("") + (prs.length > 5 ? `<details data-acc="prsmore"${UI.open.prsmore ? " open" : ""}><summary class="tiny mut">Show ${Math.min(prs.length, 15) - 5} more</summary>${prs.slice(5, 15).map(p => `<div class="item"><div class="t">${shortDate(p.date)}</div><div class="body small"><b>${esc(p.ex)}</b></div><div class="kc"><b>${p.w} kg × ${p.r}</b><br>est. 1RM ${p.e1.toFixed(1)}</div></div>`).join("")}</details>` : "")
    : `<div class="small mut">Beat your best set on any lift and it shows up here.</div>`}</div>`;
  const cRec = muscleRecoveryCard(k) + recoveryTrendCard(k), cBadge = duoCard() + challengeCard() + badgesCard();
  let cStr = strengthLevelsCard() + volumeCard(k), cNut = "";
  cNut += `<div class="card"><h2>🔥 Calories (14 days)</h2>${barChart({ items: last14.map((d, i) => ({ label: L.parseKey(d).getDate(), value: tot[i].kcal })), band: [t.kcalLo, t.kcalHi] })}<div class="tiny mut">Green band = your target range (${t.kcalLo}–${t.kcalHi} kcal).</div></div>`;
  cNut += `<div class="card"><h2>🥚 Protein (14 days)</h2>${barChart({ items: last14.map((d, i) => ({ label: L.parseKey(d).getDate(), value: tot[i].protein })), band: [t.proteinMin, t.protein, 1.4] })}<div class="tiny mut">Green = at or above your ${t.proteinMin} g minimum.</div></div>`;
  const heat = Array.from({ length: 28 }, (_, i) => L.addDays(k, i - 27));
  cNut += `<div class="card"><h2>📅 Consistency (28 days)</h2><div class="heat">${heat.map(d => { const s = scoreFor(d), c = s == null ? "var(--chip)" : s >= 80 ? "#12b886" : s >= 50 ? "#f59f00" : "#f03e3e";
    return `<div style="background:${c};color:${s == null ? "var(--mut)" : "#fff"}" title="${fmtDate(d)}: ${s == null ? "no log" : s + "%"}">${L.parseKey(d).getDate()}</div>`; }).join("")}</div>
    <div class="tiny mut" style="margin-top:6px">Green ≥ 80% · amber ≥ 50% · red below 50% · grey = nothing logged</div></div>`;
  const names = [...new Set(allExercises().filter(e => e.start != null || exHistory(e.name, "9999-99-99").length).map(e => e.name))], ex = findEx(UI.statEx || names[0]) || findEx(names[0]);
  const hist = exHistory(ex.name, "9999-99-99"), top = hist.map(s => ({ date: s.date, value: Math.max(...s.sets.map(x => x.w || 0)) }));
  const best = hist.flatMap(s => s.sets).reduce((a, x) => Math.max(a, L.e1rm(x.w || 0, x.r)), 0);
  cStr += `<div class="card"><h2>💪 Strength progress</h2><select id="statEx">${names.map(n => `<option ${n === ex.name ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>
    ${top.length ? lineChart({ from: [S.start, top[0].date].sort()[0], to: [L.addDays(S.start, 84), k].sort()[1], series: [{ points: top, color: accent(), dots: true }],
      hlines: ex.start != null ? [{ value: ex.start, color: "#a5a9c8", label: `start ${ex.start} kg` }, { value: ex.target, color: "#12b886", label: `wk-12 target ${ex.target} kg` }] : [] })
      + `<div class="small">Top set: <b>${top[top.length - 1].value} kg</b> · best estimated 1-rep max: <b>${best.toFixed(1)} kg</b> · sessions: ${top.length}</div>`
      : `<div class="mut small" style="margin-top:8px">Log this exercise in Train to see your progress line${ex.target ? ` against the week-12 target (${ex.target} kg)` : ""}.</div>`}</div>`;
  return h + sect("s_str", "💪 Strength", "levels, volume, lift trends", cStr, true) + sect("s_nut", "🍽️ Nutrition and consistency", "calories, protein, 28-day heatmap", cNut)
    + sect("s_rec", "🔋 Recovery", "muscles, readiness trend", cRec) + sect("s_badge", "🏅 Challenges and badges", "", cBadge);
}
