/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Gym supplements (creatine, whey, BCAA, pre-workout…) and pre-gym fuel on the pre and post rows of a training day. Logic lives in gym.js. */
const gymStack = () => { const d = D(); d.gymStack = d.gymStack || { pre: [], post: [] }; d.gymStack.pre = d.gymStack.pre || []; d.gymStack.post = d.gymStack.post || []; return d.gymStack; };
const hmMin = t => { const [h, m] = String(t || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
/** The pill on a training day's pre and post rows. */
const gymPill = role => `<button class="chip span" data-act="gymOpen" data-r="${role}">${role === "pre" ? "⚡ Fuel & supplements" : "💪 Post-gym supplements"}</button>`;

/** What to eat before this session. Swaps: better-fitting versions of the planned snack. Top-ups: a quick carb added on top when the row is short on carbs (so the meal structure stays yours). */
function fuelPlan(k) {
  const dp = dayPlan(k), wo = workoutOn(k), r = Gym.rows(dp.meals), t = r.snack >= 0 ? r.snack : r.pre, row = dp.meals[t], wd = L.weekdayKey(k), pr = P().profile;
  const at = hmMin(gymAtOn(k)), load = Gym.sessionLoad(wo ? wo.exercises : []), gap = Math.max(10, (at - hmMin(row.time) + 1440) % 1440);
  const target = Gym.preTarget({ weight: pr.weight, minutes: load.minutes, lowerShare: load.lowerShare, gapMin: gap });
  const tpl = dayPlanFor(wd).meals[t], goal = tpl && tpl.kcal ? tpl.kcal : 150, cur = Gym.rankPre([row], target, goal)[0];
  let swaps = [], tops = [];
  if (tpl && tpl.slotKind && tpl.kcal && !cur.fits) {
    const alts = Nutrition.alternatives({ ...pr, protein: proteinPowder(pr) }, P().calc, tpl, FOODS, 14);
    swaps = Gym.rankPre(alts, target, goal, 320).filter(x => x.score < cur.score - 0.3).slice(0, 3).map(x => ({ ...x, kind: "edit", wd, i: t, alt: x.c }));
  }
  if (!cur.fits) {
    const need = Math.max(10, target.carbs[0] - (row.carbs || 0)), seen = new Set();
    const want = { carbs: [need, need + 20], protein: [0, 6], fatMax: Math.min(target.fatMax, 6), fiberMax: target.fiberMax, prefer: target.prefer };
    const pool = Nutrition.eatable(pr, FOODS, (pr.fastDays || []).includes(wd)).filter(f => f.kcal >= 40 && f.kcal <= 260 && !seen.has(f.name) && seen.add(f.name));
    tops = Gym.rankPre(pool, want, 110, 260).slice(0, 4).map(x => ({ ...x, kind: "stack", wd, i: t, alt: x.c }));
  }
  UI.fuel = swaps.concat(tops);
  return { row, t, at, gap, load, target, swaps, tops, cur, hasSwap: !!swaps.length };
}
const topRow = (x, n) => `<div class="item"><div class="body"><b>${foodIcon(x.c.name)}${esc(x.c.name)}</b><div class="tiny mut">${esc(x.c.serving || "")} · ${Math.round(x.c.kcal)} kcal · ${x.tags.map(esc).join(" · ")}</div></div><button class="btn sm okb" data-act="fuelPick" data-k="${n}">Add</button></div>`;

const gymInfo = id => ((P().profile || {}).suppInfo || {})[id] || {};
const SLOT_NAME = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", pre: "Before gym", post: "After gym", bed: "Bedtime" };
/** Brand, label protein (powders), pack size and price of a gym supplement: a summary once saved, the form until then. Same record as Supps, so the Budget and Restock tracker pick it up. */
function gymProduct(it, info) {
  const id = it.id, powder = Gym.POWDERS.includes(id), ok = info.brand && (!powder || Number(info.protein) > 0), unit = info.unit || "scoops";
  const bits = [powder ? `${info.protein} g protein per ${info.serve || it.g} g scoop` : "", info.qty ? `${info.qty} ${unit}` : "", Number(info.price) > 0 ? "₹" + Number(info.price).toLocaleString("en-IN") : ""].filter(Boolean).map(esc);
  if (ok && UI.gymEditProd !== id) return `<div class="tiny" style="margin-top:4px">🏷 ${esc(info.brand)}${bits.length ? " · " + bits.join(" · ") : ""}${Number(info.price) > 0 ? "" : " " + needTag} <button class="chip mini" data-act="gymProd" data-id="${id}">Edit</button></div>`;
  const opened = (D().purchases || {})[id] || TODAY;
  return `<div class="note info" style="margin-top:6px"><div class="small"><b>Which ${esc(it.name.replace(/ \(.*\)$/, "").toLowerCase())} do you use?</b></div><div class="tiny mut" style="margin:2px 0 6px">Asked once. Copy from the pack so counts and costs are exact. It also goes to your Budget and Restock.</div>
    ${brandPick("gb-brand-" + id, info.brand, SUPP_BRANDS[id] || BR_PROT)}
    ${powder ? `<div class="grid2" style="margin-top:6px"><div><label class="f">Protein per scoop (g)</label><input id="gb-prot-${id}" type="number" inputmode="decimal" min="1" max="100" value="${esc(info.protein || "")}" placeholder="e.g. 24"></div>
      <div><label class="f">Scoop size (g)</label><input id="gb-serve-${id}" type="number" inputmode="decimal" min="1" max="100" value="${esc(info.serve || "")}" placeholder="e.g. ${it.g}"></div></div>` : ""}
    <div class="grid2" style="margin-top:6px"><div><label class="f">Scoops in the pack</label><input id="gb-qty-${id}" type="number" inputmode="decimal" min="0" value="${esc(info.qty || "")}" placeholder="e.g. 60"></div>
      <div><label class="f">Price paid (₹)</label><input id="gb-price-${id}" type="number" inputmode="decimal" min="0" value="${esc(info.price || "")}" placeholder="e.g. 2499"></div></div>
    <label class="f" style="margin-top:6px">Pack opened on</label><input id="gb-open-${id}" type="date" value="${esc(opened)}" max="${TODAY}">
    <button class="btn sm okb" style="margin-top:8px" data-act="gymProdSave" data-id="${id}">Save</button></div>`;
}
const SLOT_WITH = { breakfast: "with breakfast", lunch: "with lunch", dinner: "with dinner", pre: "before training", post: "after training", bed: "before bed" };
/** The day's supplements in the order they are taken around meals, each with the research-based time. Taken ones can move; the rest can be added. */
function gymDaily(k, dp, role) {
  const pr = P().profile || {}, taking = pr.supps || [], custom = pr.customSupps || [], gymIds = Gym.ITEMS.map(x => x.id), gr = Gym.rows(dp.meals);
  const std = id => Health.SUPPS.find(s => s.id === id);
  const list = taking.filter(id => !gymIds.includes(id) && !Gym.POWDERS.includes(id) && std(id))
    .map(id => ({ id, name: std(id).name, best: std(id).slot, slot: std(id).slot === "weekly" ? "weekly" : gymInfo(id).slot || std(id).slot, label: SUPP_LABEL[id] || std(id).name, note: Gym.suppNote(id) }))
    .concat(custom.map(c => ({ id: c.id, name: c.name, best: c.slot, slot: c.slot, label: c.name, note: "Your own. Take it at the time you chose and follow the label." })));
  const rowOf = s => {
    let i = dp.meals.findIndex(x => (x.supp || "").split(" · ").includes(s.label));
    if (i >= 0) return i;
    const sl = s.slot === "weekly" ? "dinner" : s.slot;
    return sl === "pre" ? gr.pre : sl === "post" ? gr.post : dp.meals.findIndex(x => ({ breakfast: /Breakfast/, lunch: /Lunch/, dinner: /Dinner/, bed: /Bedtime/ }[sl] || /^$/).test(x.meal));
  };
  const groups = {};
  list.forEach(s => { const i = rowOf(s); (groups[i] = groups[i] || []).push(s); });
  const order = Object.keys(groups).map(Number).sort((a, b) => (a < 0 ? 9999 : hmMin(dp.meals[a].time)) - (b < 0 ? 9999 : hmMin(dp.meals[b].time)));
  const clash = Gym.suppClash(list.map(s => ({ id: s.id, slot: s.slot })));
  const here = role === "pre" ? gr.pre : gr.post;
  const add = Health.SUPPS.filter(s => !s.rx && !taking.includes(s.id) && !gymIds.includes(s.id) && !Gym.POWDERS.includes(s.id));
  const item = s => `<div class="item"><div class="body"><b>${esc(s.name)}</b>${suppOwned(s.id) ? "" : ' <span class="tiny" style="color:var(--bad)">not bought yet</span>'}${s.slot === "weekly" ? ' <span class="tiny" style="color:var(--ok)">Sundays</span>' : ""}<div class="tiny mut">${esc(s.note)}</div>
      ${s.best && s.slot !== s.best && s.slot !== "weekly" && SLOT_NAME[s.best] ? `<button class="chip mini" style="margin-top:4px" data-act="suppBest" data-id="${esc(s.id)}">↺ Best time: ${esc(SLOT_NAME[s.best])}</button>` : ""}</div>
      ${s.slot === "weekly" ? "" : `<select data-sslot="${esc(s.id)}" aria-label="When to take ${esc(s.name)}" style="width:104px;font-size:13px">${Object.keys(SLOT_NAME).map(x => `<option value="${x}" ${s.slot === x ? "selected" : ""}>${SLOT_NAME[x]}</option>`).join("")}</select>`}</div>`;
  return `<div class="small" style="margin:14px 0 2px"><b>Your supplements through the day</b> <span class="tiny mut">in order around meals</span></div>
    ${order.length ? order.map(i => { const m = dp.meals[i], sl = groups[i][0].slot === "weekly" ? "dinner" : groups[i][0].slot;
      return `<div class="tiny" style="margin:10px 0 0;color:var(--ok)"><b>${i >= 0 ? esc(m.time) + " · " + esc(m.meal) : "Any time"}</b> · ${esc(SLOT_WITH[sl] || "")}${i === here ? ' <span class="badge">this sheet</span>' : ""}</div>${groups[i].map(item).join("")}`; }).join("") : `<div class="tiny mut">None picked in setup yet. Add some below.</div>`}
    ${clash.map(c => `<div class="note warn" style="margin-top:6px">${esc(c)}</div>`).join("")}
    ${add.length ? `<details style="margin-top:10px"><summary class="small"><b>＋ Add a supplement</b> <span class="tiny mut">${add.length} suggestions</span></summary>${add.map(s => `<div class="item"><div class="body"><b>${esc(s.name)}</b> <span class="tiny" style="color:var(--ok)">${esc(s.slot === "weekly" ? "Sundays" : SLOT_WITH[s.slot] || "")}</span><div class="tiny mut">${esc(Gym.suppNote(s.id))}</div></div><button class="btn sm sec" data-act="suppEdit" data-id="${esc(s.id)}">Add</button></div>`).join("")}</details>` : ""}`;
}

function gymEntryRow(role, it, e) {
  const info = gymInfo(it.id), m = e ? Gym.macrosOf(e, info) : null, bits = e ? [m.kcal >= 5 ? `+${Math.round(m.kcal)} kcal` : "", m.protein >= 1 ? `+${Math.round(m.protein)} g protein` : "", m.caffeine ? `${m.caffeine} mg caffeine` : ""].filter(Boolean) : [];
  return `<div class="item gymsup"><div class="body"><b>${esc(it.name)}</b><div class="tiny mut">${esc(it.ev)}</div>
    ${e ? `<div class="tiny"><b>${esc(Gym.scoopText(e, info))}</b>${bits.length ? " · " + bits.join(" · ") : ""}</div><label class="tiny mut">Scoop size <input type="number" inputmode="decimal" min="1" max="100" step="0.5" data-gsz="${role}|${it.id}" value="${e.g || info.serve || it.g}" style="width:62px;padding:4px 6px;font-size:14px"> g</label>` : ""}</div>
    <div class="stepper"><button data-act="gymQty" data-r="${role}" data-id="${it.id}" data-d="-0.5" aria-label="Less">−</button><span class="v">${e ? e.n : 0}</span><button data-act="gymQty" data-r="${role}" data-id="${it.id}" data-d="0.5" aria-label="More">+</button></div></div>${e ? gymProduct(it, info) : ""}`;
}

function gymSheet(role) {
  const k = UI.viewDate, wo = workoutOn(k);
  if (!wo) return toast("Rest day: no session to fuel");
  const dp = dayPlan(k), r = Gym.rows(dp.meals), idx = role === "pre" ? r.pre : r.post, m = dp.meals[idx];
  if (!m) return;
  UI.gymRole = role;
  const st = gymStack()[role], caf = role === "pre" ? Gym.caffeineNote(st, hmMin(gymAtOn(k))) : "";
  let body = "";
  if (role === "pre") {
    const f = fuelPlan(k), t = f.target, hasFood = (gymStack().pre || []).some(Gym.isMeal);
    body += `<div class="note info"><b>Fuel for this session</b><div class="small" style="margin-top:4px">${f.load.minutes ? `About ${f.load.minutes} min${f.load.lowerShare >= 0.5 ? ", leg-heavy" : ""}. ` : ""}Eat ${t.carbs[0]}–${t.carbs[1]} g carbs, under ${t.fatMax} g fat, easy on fibre, ${f.gap >= 60 ? Math.round(f.gap / 15) * 15 + " min" : "about " + f.gap + " min"} before you start.</div>
      <details class="tiny mut" style="margin-top:4px"><summary>Why this</summary>${t.why.map(esc).join(" ")}</details>
      <div class="small" style="margin-top:6px"><b>Your plan now:</b> ${esc(f.row.desc)}${f.row.kcal ? ` · ${f.row.kcal} kcal · ${Math.round(f.row.carbs)} g carbs` : ""} ${f.row.kcal ? (f.cur.fits ? "✓ fits" : "· could be better") : "· no food yet"}</div></div>`;
    body += f.tops.length ? `<div class="small" style="margin:10px 0 4px"><b>${f.row.kcal ? "Add a quick carb" : "Add something light"}</b> <span class="tiny mut">keeps your plan, adds energy</span></div>${f.tops.map((x, n) => topRow(x, f.swaps.length + n)).join("")}` : f.cur.fits ? `<div class="tiny mut" style="margin-top:8px">This already fits what the session needs.</div>` : "";
    body += f.swaps.length ? `<div class="small" style="margin:10px 0 4px"><b>Or swap the snack</b> <span class="tiny mut">same calories, better fit</span></div>${f.swaps.map((x, n) => swapRow(x.alt, "fuelPick", n, mealCostOf(f.row.parts || []))).join("")}` : "";
    if (hasFood) body += `<button class="btn sec sm" style="margin-top:6px" data-act="fuelClear">Remove the food I added</button>`;
  } else {
    body += `<div class="note info"><b>After training</b><div class="small" style="margin-top:4px">Aim for 20–40 g protein with some carbs within about 2 hours. Your post-gym meal has ${Math.round(m.protein)} g protein now${m.protein < 20 ? ", so a whey scoop below would get you there" : ""}.</div><div class="tiny mut" style="margin-top:4px">Total protein for the day matters more than the exact minute (ISSN 2017).</div></div>`;
  }
  body += `<div class="small" style="margin:12px 0 4px"><b>Supplements ${role === "pre" ? "before" : "after"} the session</b></div>${Gym.forSlot(role).map(it => gymEntryRow(role, it, st.find(e => e.id === it.id))).join("")}
    ${caf ? `<div class="note warn" style="margin-top:8px">${esc(caf)}</div>` : ""}
    ${gymDaily(k, dp, role)}
    <button class="btn sec full" style="margin-top:8px" data-act="gymOther">＋ Add your own supplement</button>
    <div class="tiny mut" style="margin-top:8px">Scoops count in the meal's calories and protein, and tick off in Supps. They apply to every training day.</div>`;
  openSheet(`<div class="row between"><div><div class="tiny mut">${esc(wo.title)} · ${esc(gymAtOn(k))} · ${esc(m.time)}</div><h2 style="margin:2px 0">${role === "pre" ? "⚡ Before your session" : "💪 After your session"}</h2></div><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>${body}`);
}

function gymChanged() { save(); render(); gymSheet(UI.gymRole); }
Object.assign(actions, {
  gymOpen: el => gymSheet(el.dataset.r),
  gymOther: () => suppSheet(-1),
  suppBest: el => { const pr = D().profile; if ((pr.suppInfo || {})[el.dataset.id]) delete pr.suppInfo[el.dataset.id].slot; PLAN[S.active] = buildPlan(pr); gymChanged(); },
  gymProd: el => { UI.gymEditProd = el.dataset.id; gymSheet(UI.gymRole); },
  gymProdSave: el => {
    const id = el.dataset.id, g = x => { const n = document.getElementById(x + id); return n ? n.value.trim() : ""; }, powder = Gym.POWDERS.includes(id), prot = Number(g("gb-prot-")), serve = Number(g("gb-serve-"));
    if (powder && !(prot > 0 && prot <= 100)) return toast("Enter the protein per scoop from the label");
    const brand = brandVal("gb-brand-" + id);
    if (!brand) return toast("Choose the brand");
    const pr = D().profile, info = (pr.suppInfo = pr.suppInfo || {}), old = info[id] || {}, open = g("gb-open-");
    info[id] = { ...old, brand, unit: old.unit || "scoops", qty: g("gb-qty-"), price: g("gb-price-"), perDay: old.perDay || "", per: old.per || "day", ...(powder ? { protein: prot, serve: serve > 0 ? serve : "" } : {}) };
    if (open) (D().purchases = D().purchases || {})[id] = open;
    PLAN[S.active] = buildPlan(pr); UI.gymEditProd = null; save(); render(); gymSheet(UI.gymRole); toast("Saved");
  },
  gymQty: el => {
    const role = el.dataset.r, list = gymStack()[role], it = Gym.item(el.dataset.id);
    let e = list.find(x => x.id === it.id);
    const n = Math.max(0, Math.min(6, (e ? e.n : 0) + Number(el.dataset.d) + (!e && Number(el.dataset.d) > 0 ? 0.5 : 0)));
    if (!e && n > 0) list.push((e = { id: it.id, n }));
    if (e) e.n = n;
    if (!n) gymStack()[role] = list.filter(x => x.id !== it.id);
    UI.gymRole = role; gymChanged();
  },
  fuelPick: el => {
    const f = (UI.fuel || [])[Number(el.dataset.k)];
    if (!f) return;
    if (f.kind === "edit") (D().mealEdits[f.wd] = D().mealEdits[f.wd] || {})[f.i] = altEdit(f.alt);
    else {
      const a = f.alt, nm = a.serving && a.serving.length < 26 ? `${a.name} (${a.serving})` : a.name;
      gymStack().pre = gymStack().pre.filter(x => !Gym.isMeal(x)).concat({ id: "meal", name: nm, kcal: Math.round(a.kcal), protein: a.protein, carbs: a.carbs, fat: a.fat, fiber: a.fiber });
    }
    UI.gymRole = "pre"; gymChanged(); toast(`Pre-gym: ${f.alt.name}`);
  },
  fuelClear: () => { gymStack().pre = gymStack().pre.filter(x => !Gym.isMeal(x)); UI.gymRole = "pre"; gymChanged(); },
});
document.addEventListener("change", e => {
  const sid = e.target.dataset && e.target.dataset.sslot;
  if (sid) {
    const pr = D().profile, c = (pr.customSupps || []).find(x => x.id === sid);
    if (c) c.slot = e.target.value; else ((pr.suppInfo = pr.suppInfo || {})[sid] = pr.suppInfo[sid] || {}).slot = e.target.value;
    PLAN[S.active] = buildPlan(pr); gymChanged(); return toast(`${SLOT_NAME[e.target.value]}`);
  }
  const key = e.target.dataset && e.target.dataset.gsz;
  if (!key) return;
  const [role, id] = key.split("|"), x = gymStack()[role].find(s => s.id === id), g = Number(e.target.value);
  if (!x) return;
  if (g > 0 && g <= 100) x.g = g; else delete x.g;
  UI.gymRole = role; gymChanged();
});

/** The supplements due on a meal row, as tick-able chips (read-only on future days). */
function suppLine(m, l, fut) {
  const items = L.supplementItems({ meals: [m] }), planned = fut ? [] : m.suppPlanned || [];
  if (!items.length && !planned.length) return "";
  return `<div class="supps">${planned.map(s => `<button class="chip suppchip plan" data-act="suppHave" data-id="${esc(s.id)}">🛒 ${esc(s.label)} · not bought</button>`).join("")}${items.map(s => { const on = !!l.supps[s.key]; return fut ? `<span class="chip suppchip">💊 ${esc(s.label)}</span>` : `<button class="chip suppchip ${on ? "sel" : ""}" data-act="supp" data-key="${esc(s.key)}">${on ? "✓" : "💊"} ${esc(s.label)}</button>`; }).join("")}</div>`;
}
/** Meals tab: prices still missing, then supplements worth adding for this person with the reason. */
function suppSuggestCard(k) {
  const pr = P().profile || {}, need = isFuture(k) ? "" : suppNeedCard(true), list = Gym.suggestSupps(pr, D().suppSkip, { fastDay: (pr.fastDays || []).includes(L.weekdayKey(k)) }).filter(x => Health.SUPPS.find(s => s.id === x.id));
  if (!list.length) return need;
  return need + `<div class="card"><h2>💊 Worth considering</h2><div class="tiny mut" style="margin:-4px 0 6px">Picked from your diet, goal and training. General information, not medical advice.</div>
    ${list.map(x => { const d = Health.SUPPS.find(s => s.id === x.id);
      return `<div class="item"><div class="body"><b>${esc(d.name)}</b> <span class="tiny" style="color:var(--ok)">${esc(d.slot === "weekly" ? "Sundays with dinner" : SLOT_WITH[d.slot] || "")}</span><div class="tiny mut">${esc(x.why)}</div>
        <div class="chips" style="margin-top:6px"><button class="chip sel" data-act="suppEdit" data-id="${esc(d.id)}">＋ Add</button><button class="chip" data-act="suppSkip" data-id="${esc(d.id)}">Not for me</button></div></div></div>`; }).join("")}</div>`;
}
/** Tap on a "not bought" chip: confirm you have it, add the pack, or drop it from the plan. */
function suppHaveSheet(id) {
  const d = Health.SUPPS.find(s => s.id === id);
  if (!d) return;
  openSheet(`<div class="row between"><h2 style="margin:0">🛒 ${esc(d.name)}</h2><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
    <div class="small" style="margin-top:8px">You picked this in setup, but there is no pack for it yet. It stays off your checklist and score until you have it.</div>
    <button class="btn full okb" style="margin-top:12px" data-act="suppHaveYes" data-id="${esc(id)}">I have it, start reminding me</button>
    <button class="btn full sec" style="margin-top:6px" data-act="suppEdit" data-id="${esc(id)}">Add brand, price and pack</button>
    <button class="btn full danger" style="margin-top:6px" data-act="suppHaveNo" data-id="${esc(id)}">Not buying it, remove from my plan</button>`);
}
Object.assign(actions, {
  suppHave: el => suppHaveSheet(el.dataset.id),
  suppHaveYes: el => { const pr = D().profile; ((pr.suppInfo = pr.suppInfo || {})[el.dataset.id] = pr.suppInfo[el.dataset.id] || {}).have = true; save(); closeSheet(); render(); toast("Added to your checklist"); },
  suppHaveNo: el => { closeSheet(); actions.suppToggle({ dataset: { id: el.dataset.id } }); toast("Removed from your plan"); },
  suppSkip: el => { (D().suppSkip = D().suppSkip || []).push(el.dataset.id); save(); render(); } });
