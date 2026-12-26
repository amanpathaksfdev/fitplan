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

function gymEntryRow(role, it, e) {
  const m = e ? Gym.macrosOf(e) : null, bits = e ? [m.kcal >= 5 ? `+${Math.round(m.kcal)} kcal` : "", m.protein >= 1 ? `+${Math.round(m.protein)} g protein` : "", m.caffeine ? `${m.caffeine} mg caffeine` : ""].filter(Boolean) : [];
  return `<div class="item gymsup"><div class="body"><b>${esc(it.name)}</b><div class="tiny mut">${esc(it.ev)}</div>
    ${e ? `<div class="tiny"><b>${esc(Gym.scoopText(e))}</b>${bits.length ? " · " + bits.join(" · ") : ""}</div><label class="tiny mut">Scoop size <input type="number" inputmode="decimal" min="1" max="100" step="0.5" data-gsz="${role}|${it.id}" value="${e.g || it.g}" style="width:62px;padding:4px 6px;font-size:14px"> g</label>` : ""}</div>
    <div class="stepper"><button data-act="gymQty" data-r="${role}" data-id="${it.id}" data-d="-0.5" aria-label="Less">−</button><span class="v">${e ? e.n : 0}</span><button data-act="gymQty" data-r="${role}" data-id="${it.id}" data-d="0.5" aria-label="More">+</button></div></div>`;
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
    <button class="btn sec full" style="margin-top:8px" data-act="gymOther">＋ Another supplement</button>
    <div class="tiny mut" style="margin-top:8px">Scoops count in the meal's calories and protein, and tick off in Supps. They apply to every training day.</div>`;
  openSheet(`<div class="row between"><div><div class="tiny mut">${esc(wo.title)} · ${esc(gymAtOn(k))} · ${esc(m.time)}</div><h2 style="margin:2px 0">${role === "pre" ? "⚡ Before your session" : "💪 After your session"}</h2></div><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>${body}`);
}

function gymChanged() { save(); render(); gymSheet(UI.gymRole); }
Object.assign(actions, {
  gymOpen: el => gymSheet(el.dataset.r),
  gymOther: () => suppSheet(-1),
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
  const key = e.target.dataset && e.target.dataset.gsz;
  if (!key) return;
  const [role, id] = key.split("|"), x = gymStack()[role].find(s => s.id === id), g = Number(e.target.value);
  if (!x) return;
  if (g > 0 && g <= 100) x.g = g; else delete x.g;
  UI.gymRole = role; gymChanged();
});
