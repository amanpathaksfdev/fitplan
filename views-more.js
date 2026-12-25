/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Food, Body, Money and Stats views. */
/** Meals › Plan: targets, the weekly plan, last 7 days, shopping. */
function viewWeek() {
  const dk = UI.eatDay || L.weekdayKey(UI.viewDate), dp = dayPlanFor(dk), t = targets();
  const total = dp.meals.reduce((a, m) => ({ kcal: a.kcal + m.kcal, p: a.p + m.protein }), { kcal: 0, p: 0 });
  const ct = targets();
  let h = `<div class="card"><h2>🎯 Daily targets</h2><div class="grid3">${kpi("Calories", ct.kcal.toLocaleString("en-IN"), `${ct.kcalLo}–${ct.kcalHi}`)}${kpi("Protein", ct.protein + " g", `min ${ct.proteinMin} g`)}${kpi("Carbs", (ct.carbs || 0) + " g", "")}
    ${kpi("Fat", (ct.fat || 0) + " g", "")}${kpi("Fiber", (ct.fiber || 0) + " g", "")}${kpi("Water", ct.water + " L", "")}</div></div>`;
  h += `<div class="card"><h2>🍽️ Meal plan</h2><div class="chips" style="margin-bottom:8px">${WEEK.map(d => `<button class="chip ${d === dk ? "sel" : ""}" data-act="eatDay" data-v="${d}">${d}</button>`).join("")}</div>
    <div class="small mut">${esc(dp.title)} · ${esc(dp.tag)} · planned ${total.kcal} kcal / ${total.p} g protein · tap a meal for its recipe and swaps</div>
    ${dp.meals.map((m, i) => (m.kcal || m.protein) ? `<div class="item" data-act="mealDetail" data-day="${dk}" data-i="${i}"><div class="t">${esc(m.time)}</div><div class="body"><b>${esc(m.meal)}</b>${m.edited ? ' <span class="badge">edited</span>' : ""}
      <div class="small">${esc(m.desc)}</div>${m.supp ? `<div class="supp">💊 ${esc(m.supp)}</div>` : ""}${recipeChips(m)}</div><div class="kc">${m.kcal} kcal<br>P ${m.protein} · C ${m.carbs || 0} · F ${m.fat || 0}</div>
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
function spendSheet() {
  openSheet(`<div class="row between"><h2 style="margin:0">💸 Add a spend</h2><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
    <label class="f" style="margin-top:8px">Amount ₹</label><input type="number" inputmode="numeric" id="sp-amt" class="bigamt" placeholder="0">
    <div class="grid2" style="margin-top:8px"><div><label class="f">Category</label><select id="sp-cat">${SPEND_CATS.map(c => `<option>${c}</option>`).join("")}</select></div>
      <div><label class="f">Date</label><input type="date" id="sp-date" value="${UI.viewDate}"></div></div>
    <label class="f" style="margin-top:8px">Note</label><input id="sp-note" placeholder="e.g. Avvatar 2 kg">
    <button class="btn full okb" style="margin-top:12px" data-act="addSpend">Add spend</button>`);
  setTimeout(() => { const e = document.getElementById("sp-amt"); if (e) e.focus(); }, 80);
}
function viewMoney() {
  const plan = P(), wk = Math.round(weekShopCost()), others = Object.keys(PLAN).filter(n => n !== S.active && S.profiles[n]);
  const food = plan.food.map(f => f.id === "groceries" && wk > 0 ? { ...f, name: "Home groceries (from your meal plan)", weekly: wk } : f), b = L.budget({ ...plan, food }, D().overrides);
  const otherTotal = others.reduce((sum, n) => sum + L.budget(PLAN[n], S.profiles[n].overrides).total, 0);
  const kd = L.parseKey(UI.viewDate), month = UI.viewDate.slice(0, 7), dim = new Date(kd.getFullYear(), kd.getMonth() + 1, 0).getDate(), curMonth = TODAY.slice(0, 7);
  const dayN = month === curMonth ? Number(TODAY.slice(8)) : month < curMonth ? dim : 0, daysLeft = month === curMonth ? dim - dayN + 1 : 0;
  const spends = D().spends.filter(s => s.date.slice(0, 7) === month), spent = spends.reduce((a, s) => a + s.amount, 0);
  const cap = D().budgetCap > 0 ? D().budgetCap : b.total, pace = cap * dayN / dim, pct = cap > 0 ? Math.min(100, Math.round(spent / cap * 100)) : 0, pacePct = Math.round(dayN / dim * 100);
  const mon = kd.toLocaleDateString("en-IN", { month: "long" }), cls = spent > cap ? "bad" : spent > pace * 1.05 && month === curMonth ? "warn" : "ok";
  const status = !cap ? "Set a monthly budget to see your pace." : spent > cap ? `⚠️ ${inr(spent - cap)} over budget`
    : month === curMonth ? (spent > pace * 1.05 ? `Ahead of pace by ${inr(spent - pace)}. About ${inr((cap - spent) / daysLeft)} a day keeps you inside the budget.` : `On track · about ${inr((cap - spent) / daysLeft)} a day to spend, ${daysLeft} day${daysLeft === 1 ? "" : "s"} left`)
    : month < curMonth ? `Finished ${inr(cap - spent)} under budget` : "";
  let h = `<div class="card mhero"><div class="row between"><span class="kick">${esc(mon)} budget</span><button class="chip sel" data-act="spendSheet">＋ Add spend</button></div>
    <div class="mbig">${inr(spent)} <span>of ${inr(cap)}</span></div>
    <div class="mbar"><i class="${cls}" style="width:${pct}%"></i>${month === curMonth ? `<u style="left:${pacePct}%" title="where you should be today"></u>` : ""}</div>
    <div class="small" style="margin-top:6px">${status}</div>
    <div class="row wrap" style="gap:8px;margin-top:8px"><label class="small">My monthly budget ₹</label><input class="price" style="width:110px" type="number" inputmode="numeric" data-bcap value="${D().budgetCap || ""}" placeholder="${Math.round(b.total)}"></div>
    <div class="tiny mut" style="margin-top:4px">${D().budgetCap ? "" : "Empty means your plan's own estimate. "}Plan estimate ${inr(b.total)} a month: food ${inr(b.foodTotal)} + supplements ${inr(b.suppTotal)}${others.length ? ` · everyone on this phone ${inr(b.total + otherTotal)}` : ""}.</div></div>`;
  const learned = Object.keys(priceLearn()).length, foodPct = cap > 0 ? Math.round(b.foodTotal / cap * 100) : 0;
  h += `<div class="card"><h2>🍽️ What your meal plan costs</h2>${wk > 0 ? `<div class="grid3">${kpi("Per day", inr(wk / 7), "")}${kpi("Per week", inr(wk), "shopping")}${kpi("Per month", inr(wk * 30 / 7), "")}</div>
    <div class="tiny mut" style="margin-top:6px">Priced from this week's meals, your swaps and pack sizes, for one person. ${learned ? `Using what you really paid for ${learned} item${learned > 1 ? "s" : ""}; the rest are typical prices.` : "Typical prices until you enter what you pay on the grocery list."}${D().budgetCap ? ` Food is ${foodPct}% of your budget.` : ""}</div>
    <div class="row wrap" style="gap:6px;margin-top:8px"><span class="tiny mut">Prices in</span>${PRICE_LEVELS.map(([id, n]) => `<button class="chip ${(S.settings.priceLevel || "avg") === id ? "sel" : ""}" data-act="priceLevel" data-v="${id}">${n}</button>`).join("")}</div>`
    : `<div class="small mut">Your meals are mostly eaten out or ready-made, so there's nothing to price from a grocery list yet. The food lines below are editable estimates.</div>`}
    <button class="btn sec full" style="margin-top:8px" data-act="openGrocery">🛒 Open grocery list</button></div>`;
  const planned = { Groceries: (b.food.find(f => f.id === "groceries") || {}).monthly || 0, "Eating out": b.food.filter(f => f.id !== "groceries").reduce((a, f) => a + f.monthly, 0), Supplements: b.suppTotal };
  const byCat = SPEND_CATS.map(c => ({ c, v: spends.filter(s => s.cat === c).reduce((a, s) => a + s.amount, 0), p: planned[c] || 0 })).filter(x => x.v || x.p);
  h += `<div class="card"><h2>📊 Plan vs spent <span class="tiny mut">${esc(mon)}</span></h2>${byCat.map(x => { const r = x.p ? x.v / x.p : 0, k = !x.p ? "" : r > 1 ? "bad" : r > 0.8 ? "warn" : "ok";
    return `<div class="catrow"><div class="row between small"><b>${x.c}</b><span>${inr(x.v)}${x.p ? ` <span class="mut">of ${inr(x.p)}</span>` : ""}</span></div>${x.p ? `<div class="mbar sm"><i class="${k}" style="width:${Math.min(100, Math.round(r * 100))}%"></i></div>` : ""}</div>`; }).join("") || '<div class="small mut">Nothing logged this month.</div>'}</div>`;
  const list = [...spends].sort((a, c) => (a.date < c.date ? 1 : -1)), shown = UI.allSpends ? list : list.slice(0, 5);
  h += `<div class="card"><h2>🧾 Spends</h2>${list.length ? shown.map(s => `<div class="item"><div class="t">${shortDate(s.date)}</div><div class="body small"><b>${esc(s.cat)}</b> ${esc(s.note || "")}${s.src === "grocery" ? ' <span class="tiny mut">from grocery list</span>' : ""}</div><div class="kc"><b>${inr(s.amount)}</b></div><button class="chip" data-act="delSpend" data-id="${esc(s.id)}" aria-label="Delete">✕</button></div>`).join("")
    + (list.length > 5 ? `<button class="chip" style="margin-top:6px" data-act="spendAll">${UI.allSpends ? "Show less" : `Show all ${list.length}`}</button>` : "")
    : '<div class="small mut">No spends yet. Tap ＋ Add spend, or enter what you paid on the grocery list and it appears here.</div>'}</div>`;
  const unpriced = [...(plan.profile.supps || []).map(id => (Health.SUPPS.find(x => x.id === id) || {}).name), ...(plan.profile.customSupps || []).map(c => c.name)].filter(Boolean).filter(n => !b.supps.some(s => s.name === n));
  const suppBody = `<div class="row between" style="margin-bottom:6px"><span class="tiny mut">per month</span><button class="chip" data-act="suppEdit" data-i="-1">＋ Add</button></div>${b.supps.length ? `<table>
    <tr><th></th><th>Item</th><th class="r">Paid ₹</th><th class="r">/ month</th></tr>${b.supps.map(s => `<tr><td data-act="suppOn" data-id="${esc(s.id)}">${chk(s.on)}</td>
      <td data-act="suppEdit" ${String(s.id).startsWith("c") ? `data-i="${(plan.profile.customSupps || []).findIndex(c => c.id === s.id)}"` : `data-id="${esc(s.id)}"`}><b>${esc(s.name)}</b><div class="tiny mut">${[s.product, s.qty ? `${s.qty} ${s.unit || ""}`.trim() : "", s.qty ? `${s.perDay}/day` : "counted as one month"].filter(Boolean).map(esc).join(" · ")}</div></td><td class="r">${inr(s.price)}</td>
      <td class="r">${s.on ? inr(s.monthly) : `<span class="mut">${inr(s.monthly)}</span>`}</td></tr>`).join("")}
    <tr><td></td><td><b>Total</b></td><td></td><td class="r"><b>${inr(b.suppTotal)}</b></td></tr></table>` : `<div class="small mut">No supplement costs yet. Add what you take and what you paid; nothing is assumed.</div>`}
    ${unpriced.length ? `<div class="tiny mut" style="margin-top:6px">No price yet: ${unpriced.map(esc).join(", ")}. Tap one in Meals › Supps to add it.</div>` : ""}`;
  const foodBody = `<div class="tiny mut" style="margin-bottom:6px">Home groceries follow your meal plan until you type your own weekly amount.</div><table><tr><th>Item</th><th class="r">Weekly ₹</th><th class="r">/ month</th></tr>${b.food.map(f => `<tr><td>${esc(f.name)}${D().overrides.food[f.id] != null ? ` <button class="chip" data-act="foodReset" data-id="${esc(f.id)}">↺</button>` : ""}</td>
    <td class="r"><input class="price" type="number" inputmode="numeric" data-food="${esc(f.id)}" value="${f.weekly}"></td><td class="r">${inr(f.monthly)}</td></tr>`).join("")}
    <tr><td><b>Total</b></td><td></td><td class="r"><b>${inr(b.foodTotal)}</b></td></tr></table>`;
  const restockBody = `<div class="tiny mut" style="margin-bottom:6px">Set the date you opened each pack and the app counts down the days left.</div>${b.supps.filter(s => s.on).map(s => {
    const bought = D().purchases[s.id], left = L.daysLeft(s, bought, UI.viewDate), c = left == null ? "" : left <= 0 ? "bad" : left <= 7 ? "warn" : "good";
    return `<div class="item"><div class="body"><b>${esc(s.name)}</b><div class="tiny mut">${esc(s.pack)}</div></div><input type="date" data-buy="${esc(s.id)}" value="${bought || ""}" style="width:140px">
      <span class="badge ${c}" style="min-width:64px;text-align:center">${left == null ? "—" : left <= 0 ? "Buy now" : left + " days"}</span></div>`;
  }).join("") || '<div class="small mut">No supplements switched on.</div>'}`;
  return h + sect("m_supp", "💊 Supplements", `${inr(b.suppTotal)} a month`, suppBody) + sect("m_food", "🛒 Food lines", `${inr(b.foodTotal)} a month`, foodBody) + proteinValueCard() + sect("m_stock", "🗓️ Restock tracker", "when to buy again", restockBody);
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
