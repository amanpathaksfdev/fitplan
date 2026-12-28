/* Gritlab (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Today and Train views. */
function dateBar(k) {
  const wi = weekInfo(k);
  return `<div class="datebar"><button data-act="day" data-d="-1" aria-label="Previous day">${icon("left", 20, 2.4)}</button>
    <div class="d"><b>${fmtDate(k)}${k === TODAY ? " · Today" : ""}</b><span class="small mut">${wi.label}</span>
    ${wi.phLabel ? ` <span class="badge ${wi.ph}">${wi.phLabel}</span>` : ""}${k !== TODAY ? ` <a href="#" data-act="today">Go to today</a>` : ""}</div>
    <button data-act="day" data-d="1" aria-label="Next day">${icon("right", 20, 2.4)}</button></div>`;
}

/** Apple-style activity rings: calories, protein, water, steps, with the daily score in the middle. */
function ringsSvg(rows, score, plan) {
  const size = 150, c = size / 2;
  let g = "";
  rows.forEach((r, i) => {
    const rad = 69 - i * 12, circ = 2 * Math.PI * rad, p = Math.min(1, r.v / r.t), over = r.over && r.v > r.t * 1.03, col = over ? "#f08c00" : r.color;
    g += `<circle class="trk" cx="${c}" cy="${c}" r="${rad}" fill="none" stroke-width="9.5"/>`
      + `<circle cx="${c}" cy="${c}" r="${rad}" fill="none" stroke="${col}" stroke-width="9.5" stroke-linecap="round" stroke-dasharray="${(circ * p).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${c} ${c})" class="ringarc${over ? " over" : ""}"/>`;
  });
  return `<svg viewBox="0 0 ${size} ${size}" class="rings">${g}<text class="lbl" x="${c}" y="${c + 3}"${plan ? "" : " data-cu"} text-anchor="middle" style="font-size:${plan ? 13 : 15}px;font-weight:800">${plan ? "Planned" : score + "%"}</text><text x="${c}" y="${c + 14}" text-anchor="middle" style="font-size:8px">${plan ? "day ahead" : "score"}</text></svg>`;
}
function scoreBox(k) {
  const dp = dayPlan(k), l = getLog(k), t = targets(), sc = L.dailyScore(dp, l, t), tot = sc.totals, fut = isFuture(k);
  if (fut) {
    const tgt = [["Calories", "#ff6b4a", `${t.kcal} kcal`], ["Protein", "#12b886", `${t.proteinMin} g`], ["Water", "#22b8f0", `${t.water} L`], ["Steps", "#8b5cf6", Number(t.steps).toLocaleString("en-IN")]];
    return `<div class="hero">${ringsSvg(tgt.map(([, color]) => ({ v: 0, t: 1, color })), 0, true)}<div class="legend">${tgt.map(([n, c, v]) => `<div><i style="background:${c}"></i><span>${n} target</span><b>${v}</b></div>`).join("")}</div></div>
      <div class="note info planned">🔒 A day ahead. Water, steps and meals are logged on the day. You can still swap meals, change times or move the workout.</div>`;
  }
  const rows = [
    { name: "Calories", v: tot.kcal, t: t.kcal, color: "#ff6b4a", over: true, txt: `${tot.kcal} / ${t.kcal}` },
    { name: "Protein", v: tot.protein, t: t.proteinMin, color: "#12b886", txt: `${r1(tot.protein)} / ${t.proteinMin} g` },
    { name: "Water", v: l.water || 0, t: t.water, color: "#22b8f0", txt: `${(l.water || 0).toFixed(2)} / ${t.water} L` },
    { name: "Steps", v: l.steps || 0, t: t.steps, color: "#8b5cf6", txt: `${(l.steps || 0).toLocaleString("en-IN")} / ${Number(t.steps).toLocaleString("en-IN")}` },
  ];
  return `<div class="hero">${ringsSvg(rows, sc.score)}<div class="legend">${rows.map(r => `<div><i style="background:${r.over && r.v > r.t * 1.03 ? "#f08c00" : r.color}"></i><span>${r.name}${r.over && r.v > r.t * 1.03 ? " · over" : ""}</span><b data-cu${r.over && r.v > r.t * 1.03 ? ' class="overtxt"' : ""}>${r.txt}</b></div>`).join("")}</div></div>
    <div class="qa"><button class="q-sky" data-act="water" data-d="0.25"><i>${icon("drop")}</i><span>+250 ml</span></button><button class="q-vio" data-act="pasteSteps"><i>${icon("steps")}</i><span>Steps</span></button>
      <button class="q-coral" data-act="qWeigh"><i>${icon("weigh")}</i><span>Weigh</span></button><button class="q-mint" data-act="checkin"><i>${icon("check")}</i><span>Check-in</span></button></div>`;
}

function nutriBox(k) {
  const t = targets(), dp = dayPlan(k), tot = isFuture(k) ? L.dayTotals(dp, { meals: Object.fromEntries(dp.meals.map((m, i) => [i, !m.hidden])), extra: [] }) : L.dayTotals(dp, getLog(k));
  const mac = (label, v, target, unit, color, okAt, over) => `<div class="mac"><div class="row between small"><span class="${over && v > over ? "macover" : ""}"><b>${label}</b> ${r1(v)} / ${target} ${unit}</span></div>
    <div class="bar"><i style="width:${Math.min(100, (v / target) * 100)}%;background:${over && v > over ? "var(--warn)" : v >= (okAt || target) ? color : color + "99"}"></i></div></div>`;
  const over = tot.kcal > t.kcalHi, calMac = `<div class="mac"><div class="small"><span class="${over ? "macover" : ""}"><b>Calories</b> ${tot.kcal} / ${t.kcal}</span></div>${bar(tot.kcal, t.kcal, { okAt: t.kcalLo, over: t.kcalHi })}</div>`;
  return `<div class="macs">${calMac}${mac("Protein", tot.protein, t.protein, "g", "#12b886", t.proteinMin)}</div>
    ${nutriConfidence(k)}<div class="tiny ${over ? "overtxt" : "mut"}" style="margin-top:4px">${over ? `+${tot.kcal - t.kcal} kcal over target` : `Calorie range ${t.kcalLo}–${t.kcalHi} kcal`}</div>
    <details class="macmore" data-acc="macros"${UI.open.macros ? " open" : ""}><summary class="small mut">Carbs, fat &amp; fiber</summary><div class="macs">${mac("Carbs", tot.carbs, t.carbs || 1, "g", "#f59f00", 0, (t.carbs || 0) * 1.15)}${mac("Fat", tot.fat, t.fat || 1, "g", "#f06595", 0, (t.fat || 0) * 1.2)}${mac("Fiber", tot.fiber, t.fiber || 1, "g", "#8b5cf6", (t.fiber || 0) * 0.8)}</div></details>
    ${goalMode() !== "cut" ? `<div class="tiny mut">Goal: ${{ maintain: "Maintain", bulk: "Lean bulk" }[goalMode()]} · calories follow your maintenance estimate</div>` : D().adjust.kcalDelta ? `<div class="tiny mut">Calories adjusted ${D().adjust.kcalDelta > 0 ? "+" : ""}${D().adjust.kcalDelta} kcal from check-ins</div>` : ""}`;
}

const REM_LEAD = /^\s*(?:[\u{1F000}-\u{1FAFF}\u2300-\u23FF\u2600-\u27BF](?:\uFE0F|\u200D[\u{1F000}-\u{1FAFF}])*\s*)+/u;
const REM_ICON = { water: ["drop", "sky"], steps: ["steps", "violet"], weigh: ["weigh", "pink"], meal: ["food", "coral"], prep: ["food", "amber"], night: ["moon", "violet"] };
const remIcon = kind => { const [ic, tint] = REM_ICON[kind] || ["clock", "sky"]; return `<span class="remi t-${tint}">${icon(ic, 15, 2.2)}</span>`; };
function reminderBox() {
  if (UI.viewDate !== TODAY) return "";
  const now = new Date(), nowM = now.getHours() * 60 + now.getMinutes(), nowAdj = nowM < 300 ? nowM + 1440 : nowM, r = L.reminders(reminderItems(TODAY), nowM);
  const inTxt = it => { const d = L.minutesOf(it.time) - nowAdj; return d >= 60 ? `in ${Math.floor(d / 60)} h ${d % 60} min` : `in ${d} min`; };
  return `<h2>⏰ Reminders</h2>${r.overdue.length ? r.overdue.slice(-3).map(it => `<div class="item"><div class="t">${esc(it.time)}</div>
      <div class="body"><div class="remh">${remIcon(it.kind)}<b>${esc(it.title.replace(REM_LEAD, ""))}</b></div>${it.detail ? `<div class="${it.kind === "meal" ? "supp" : "tiny mut"}">${it.kind === "meal" ? "💊 " : ""}${esc(it.detail.replace(REM_LEAD, ""))}</div>` : ""}</div>
      <button class="btn sm sec" data-act="doneRem" data-kind="${it.kind}" data-i="${it.i == null ? "" : it.i}">${{ weigh: "Log", water: "+250 ml", steps: "Steps", prep: "Open" }[it.kind] || "Done"}</button></div>`).join("")
    : `<div class="small" style="color:var(--ok)">✓ All caught up</div>`}
    ${r.next ? `<div class="small mut" style="margin-top:6px">Next: <b>${esc(r.next.time)} ${esc(r.next.title)}</b> ${inTxt(r.next)}${r.next.detail ? ` · ${r.next.kind === "meal" ? "💊 " : ""}${esc(r.next.detail)}` : ""}</div>` : ""}`;
}

function foodResults(q) {
  const mine = recipeFoods().concat(D().customFoods.map(f => ({ ...f, tags: "my food " + (f.tags || "") })));
  const list = L.searchFoods(mine.concat(FOODS), q, 25);
  if (!q) return "";
  if (!list.length) return `<div class="small mut" style="padding:6px 0">No match. Add it below as your own food.</div>`;
  return list.map(f => `<div class="item"><div class="body"><b>${foodIcon(f.name)}${esc(f.name)}</b>${/my (food|recipe)/.test(f.tags) ? ' <span class="badge">mine</span>' : ""}
      <div class="tiny mut">${esc(f.serving || "")} · ${f.kcal} kcal · P ${f.protein} · C ${Math.round(f.carbs || 0)} · F ${Math.round(f.fat || 0)} g</div></div>
      <div class="addm">${[0.5, 1, 2].map(m => `<button class="chip" data-act="addFood" data-name="${esc(f.name)}" data-m="${m}">${m === 0.5 ? "½" : "×" + m}</button>`).join("")}</div></div>`).join("");
}

/** 📖 links to the recipes used in a planned meal. */
function recipeChips(m) {
  const ids = [...new Set((m.recipes || []).filter(id => !["roti", "rice", "brownrice"].includes(id)))];
  return ids.length ? `<div class="chips" style="margin-top:4px">${ids.map(id => `<button class="chip" data-act="recipeOpen" data-id="${id}">📖 ${esc(Nutrition.DISHES[id].name)}</button>`).join("")}</div>` : "";
}

/** Today's header: greeting, streak and a one-line nudge. */
function greeting(k, wo) {
  const h = new Date().getHours(), hi = h < 5 ? "Up late" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening", si = streakInfo(k), st = si.days, l = getLog(k), t = targets();
  const left = Math.max(0, Math.round(t.proteinMin - L.dayTotals(dayPlan(k), l).protein));
  const nudge = wo && !l.workout.done ? `${esc(wo.title)} today. Let's go` : left ? `${left} g protein to go today` : "Protein target hit";
  return `<div class="greet"><div><div class="gd">${esc(weekInfo(k).label)}${weekInfo(k).phLabel ? ` · ${esc(weekInfo(k).phLabel)}` : ""}</div><div class="gh">${hi}, ${esc(S.active)}</div><div class="gn">${nudge}</div></div>
    <div class="streak ${st ? "" : "zero"}">${icon("flame", 22, 2.2)}<b>${st}</b><span>day${st === 1 ? "" : "s"}</span>${si.saves ? `<em title="${si.saves} missed day${si.saves === 1 ? '' : 's'} forgiven">${icon("shield", 10, 2.6)}${si.saves}</em>` : ""}</div></div>`;
}
const recBlock = k => { const card = `<div class="card" id="recbox">${recoveryCard(k)}</div>`; return getLog(k).recovery && Recovery.readiness(getLog(k).recovery) || recoveryNeeded(k) ? card : `<details class="reclate"><summary class="small mut">Log how you feel (optional)</summary>${card}</details>`; };
/** One-line nudge row for the Needs attention list: tinted icon, title, hint, optional chips. */
const attnRow = (act, ic, tint, title, hint, extra = "", attrs = "") => `<div class="arow" data-act="${act}" ${attrs}><span class="remi t-${tint}">${icon(ic, 15, 2.2)}</span><div class="body"><b>${title}</b><div class="tiny mut">${hint}</div></div>${extra || '<span class="mut">›</span>'}</div>`;
const suppAttnRow = () => { const list = suppNudgeOn() ? suppsNeedPrice(P().profile) : []; if (!list.length) return ""; const u = list[0];
  return attnRow("suppEdit", "pill", "pink", `Add prices for ${list.length} supplement${list.length === 1 ? "" : "s"}`, `${esc(list.slice(0, 2).map(x => x.name).join(", "))}${list.length > 2 ? "…" : ""}`, '<button class="chip" data-act="suppNudgeOff">Later</button>', u.i >= 0 ? `data-i="${u.i}"` : `data-id="${esc(u.id)}"`); };
const groceryAttnRow = () => groceryMissing() ? attnRow("openGrocery", "cart", "coral", "Grocery list not done", `${groceryList().reduce((a, c) => a + c.items.length, 0)} items · tick what you buy`) : "";
const backupAttnRow = () => Backup.due() ? attnRow("saveBackup", "download", "sky", "Weekly backup due", S.settings.lastFileBackup ? `Last saved ${esc(fmtDate(S.settings.lastFileBackup))}` : "You haven't saved a copy yet", '<button class="chip" data-act="backupLater">Later</button>') : "";
const prepAttnRow = k => { const wd = L.weekdayKey(k), plan = prepPlan(), s = plan.sessions.find(x => x.day === wd && x.tasks.length), night = plan.nightly[wd] || []; if (!s && !night.length) return "";
  return attnRow("openPrep", "food", "amber", s ? `Prep day · ${s.tasks.length} jobs, about ${s.minutes} min` : "Tonight's prep", s ? `Covers ${esc(s.covers.join(", "))}` : esc(night.join(" · "))); };
/** The check-in only matters before a session; once it's done (or on a rest day) it stays available but unobtrusive. */
const recoveryNeeded = k => { const l = getLog(k); return !!workoutOn(k) && !l.workout.done; };
/** What needs doing on this day, shown as one collapsible row instead of a stack of nudge cards. */
function attnItems(k) {
  const it = [], rd = Recovery.readiness(getLog(k).recovery || {});
  if (k === TODAY) {
    const now = new Date(), od = L.reminders(reminderItems(TODAY), now.getHours() * 60 + now.getMinutes()).overdue;
    if (od.length) it.push(`${od.length} reminder${od.length === 1 ? "" : "s"} due`);
    if (Backup.due()) it.push("Weekly backup");
    if (prepNudge(k)) it.push("Prep day");
    if (suppNudgeOn()) it.push("Supplement prices");
    if (groceryMissing()) it.push("Week's grocery list");
    if (!rd && recoveryNeeded(k)) it.push("Recovery check-in");
  }
  if (deloadState(k).suggest) it.push("Deload week?");
  return it;
}
function attnSummary(k) {
  const it = attnItems(k), rd = Recovery.readiness(getLog(k).recovery || {});
  return it.length ? `<span>⚠️ Needs attention</span><span class="badge warn">${it.length}</span><i>${esc(it.slice(0, 3).join(" · "))}</i>`
    : `<span>✓ All caught up</span>${rd ? `<span class="badge ${rd.level}">🔋 ${esc(rd.label)}</span>` : ""}<i>Reminders, recovery</i>`;
}
function addFoodSheet(after) {
  UI.addAfter = typeof after === "number" ? after : null;
  const near = UI.addAfter != null ? dayPlan(UI.viewDate).meals[UI.addAfter] : null;
  const recent = D().recentFoods.length ? D().recentFoods : ["Boiled egg", "Whey protein", "Banana", "Roti / phulka", "Dal tadka / yellow dal", "Chai with sugar"];
  openSheet(`<div class="row between"><h2 style="margin:0">➕ Add food</h2><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
    <div class="row" style="margin-top:6px;gap:8px;align-items:center"><label class="small" for="food-at">Ate at</label><input id="food-at" type="time" value="${UI.viewDate === TODAY ? nowHHMM() : ""}" style="flex:0 0 160px"><span class="tiny mut">${near ? `Shown under ${esc(near.meal)}` : "Shown at that time"}</span></div>
    <input id="food-q" placeholder="🔍 Search 230+ foods: paneer, roti, egg, biryani…" autocomplete="off" style="margin-top:8px"><div class="results" id="food-results"></div>
    <button class="chip" data-act="portions" style="margin-top:8px">🥣 Not sure how much? Portion guide</button>
    <div class="tiny mut" style="margin:8px 0 4px">Recent</div><div class="chips">${recent.map(n => `<button class="chip" data-act="addFood" data-name="${esc(n)}" data-m="1">${foodIcon(n, 14)} ${esc(n)}</button>`).join("")}</div>
    <details style="margin-top:10px"><summary>Add your own food</summary><div class="row" style="margin-top:6px"><input id="xf-name" placeholder="Food"><input id="xf-kcal" type="number" inputmode="numeric" placeholder="kcal" style="flex:0 0 76px"><input id="xf-p" type="number" inputmode="numeric" placeholder="prot g" style="flex:0 0 76px"></div>
      <div class="row between" style="margin-top:6px"><label class="small"><input type="checkbox" id="xf-save"> Save to my foods</label><button class="btn" data-act="addExtra">Add</button></div></details>
    <button class="btn full" style="margin-top:12px" data-act="closeSheet">Done</button>`);
  const q = document.getElementById("food-q"); if (q) q.focus();
}

function portionList(q, g) {
  const rows = Portions.search(q, g);
  return rows.length ? rows.map(r => `<div class="item por"><div class="body"><b class="small">${esc(r.name)}</b> <span class="tiny mut">${esc(r.portion)}${r.grams ? ` · ${r.grams} g` : ""}</span>
      <div class="tiny mut">${r.kcal} kcal · P ${r.protein} · C ${r.carbs} · F ${r.fat} · ${esc(r.cue)}</div></div>${UI.viewDate > TODAY ? "" : `<button class="chip" data-act="portionLog" data-i="${Portions.ALL.indexOf(r)}">+ Log</button>`}</div>`).join("") : `<div class="note">Nothing matches. Try a simpler word like roti or dal.</div>`;
}
function portionsSheet() {
  UI.porG = "";
  openSheet(`<div class="row between"><h2 style="margin:0">🥣 Portion guide</h2><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
    <div class="tiny mut" style="margin:4px 0 8px">Everyday Indian servings in grams and macros. Tap <b>+ Log</b> to add one to ${UI.viewDate === TODAY ? "today" : esc(fmtDate(UI.viewDate))}.</div>
    <details class="handd"><summary>✋ Eyeball it with your hand</summary><div class="handg">${Portions.HAND.map(([i, n, w, m]) => `<div><b>${esc(n)}</b><span>${esc(w)}</span><i>${esc(m)}</i></div>`).join("")}</div></details>
    <input id="por-q" placeholder="🔍 roti, katori of dal, paneer…" autocomplete="off" style="margin-top:10px">
    <div class="chips" id="por-g" style="margin:8px 0">${["", ...Portions.GROUPS].map(g => `<button class="chip ${g ? "" : "sel"}" data-act="portionGroup" data-g="${g}">${g || "All"}</button>`).join("")}</div>
    <div id="por-list">${portionList("", "")}</div>`);
}

/** The next meal still to eat, so Today stays a single glance; the full list lives under Meals. */
function nextMealCard(k) {
  const dp = dayPlan(k), l = getLog(k), fut = isFuture(k), ord = Sched.ordered(dp.meals).filter(({ m }) => m.kcal || m.protein);
  if (!ord.length) return "";
  if (fut) {
    const { m, i } = ord[0];
    return `<div class="card"><div class="row between"><div class="tiny mut">PLANNED · FIRST MEAL · ${esc(m.time)}</div><button class="chip" data-act="tab" data-v="eat">All meals ›</button></div>
      <b>${esc(m.meal)}</b><div class="small">${esc(m.desc)}</div>
      <div class="row between" style="margin-top:8px"><span class="tiny mut">${m.kcal} kcal · ${m.protein} g protein</span><span class="row" style="gap:6px"><button class="chip" data-act="mealTime" data-i="${i}">🕒 Time</button><button class="chip" data-act="mealDetail" data-day="${L.weekdayKey(k)}" data-i="${i}">⇄ Swap</button></span></div></div>`;
  }
  const nxt = ord.find(({ m, i }) => mealPending(l, i, m)), eaten = ord.filter(({ i }) => l.meals[i]).length, total = ord.filter(({ i }) => !mealSkipped(l, i)).length;
  if (!nxt) return `<div class="card"><div class="row between"><div><div class="tiny mut">MEALS · ${eaten}/${total}</div><b>All meals logged ✓</b></div><button class="chip" data-act="tab" data-v="eat">Open ›</button></div></div>`;
  const { m, i } = nxt;
  return `<div class="card"><div class="row between"><div class="tiny mut">NEXT MEAL · ${esc(m.time)} · ${eaten}/${total} done</div><button class="chip" data-act="tab" data-v="eat">All meals ›</button></div>
    <b>${esc(m.meal)}</b><div class="small">${esc(m.desc)}</div>
    <div class="row between" style="margin-top:8px"><span class="tiny mut">${m.kcal} kcal · ${m.protein} g protein</span><span class="row" style="gap:6px"><button class="chip" data-act="mealSkip" data-i="${i}">⏭ Skip</button><button class="btn sm okb" data-act="meal" data-i="${i}">✓ Ate it</button></span></div></div>`;
}
/** Today's single "do this next". An unfinished workout never drops off: late, it waits behind meals that are due now. */
function upNext(k) {
  const l = getLog(k), wo = workoutOn(k), t = targets(), now = new Date(), nowM = now.getHours() * 60 + now.getMinutes(), items = [];
  if (wo && !l.workout.done) { const at = L.minutesOf(gymAtOn(k)); items.push({ kind: "workout", at, late: at < nowM - 30, key: at < nowM ? nowM + 45 : at, wo }); }
  let missed = 0;
  Sched.ordered(dayPlan(k).meals).forEach(({ m, i }) => { if ((m.kcal || m.protein) && mealPending(l, i, m)) { const at = L.minutesOf(m.time); if (at != null && at < nowM - 90) missed++; else items.push({ kind: "meal", at, key: at, m, i }); } });
  missed += Sched.ordered(dayPlan(k).meals).filter(({ m, i }) => (m.kcal || m.protein) && mealAutoSkipped(l, i)).length;
  const live = items.filter(x => x.at != null).sort((a, b) => a.key - b.key);
  const first = live[0], due = k === TODAY && !(l.waterSnooze > nowM) ? waterSlots(t).filter(s => s.min <= nowM && (l.water || 0) < s.target - 0.01).pop() : null;
  if (due && !(first && first.key - nowM < 30)) return { primary: { kind: "water", slot: due }, later: live.slice(0, 2), missed };
  if (first) return { primary: first, later: live.slice(1, 3), missed, water: due };
  return { primary: { kind: "done" }, later: [], missed };
}
const heroTop = (ic, kick, title, sub) => `<div class="h1top"><span class="h1ic">${ic}</span><div class="h1tx"><div class="tiny kick">${kick}</div><b class="h1t">${title}</b>${sub ? `<div class="small mut">${sub}</div>` : ""}</div></div>`;
const workoutHero = (k, wo, late) => `<div class="card wocard hero1">${heroTop(icon("train", 26, 2), late ? `NOT DONE YET · PLANNED ${esc(gymAtOn(k))}` : `UP NEXT · ${esc(gymAtOn(k))}`, esc(wo.title), `${esc(wo.tag)} · ${wo.exercises.length} exercises`)}
  <div class="tiny sessline">${sessionLine(k, wo)}</div>${startBtn(k)}
  <div class="h1sec"><button class="chip glasschip" data-act="tab" data-v="train">Details</button><button class="chip glasschip" data-act="schedOpen">Skip or move</button></div></div>`;
/** Gentle heads-up once a meal is 30+ min late: how long until it is auto-skipped and what that costs. */
function lateLine(k, m, i) {
  if (k !== TODAY || !mealPending(getLog(k), i, m)) return "";
  const n = L.skipNudge(dayPlan(k), getLog(k), i, targets(), nowMinutes());
  if (n.late < 30 || n.late >= MEAL_GRACE) return "";
  return `<div class="nudge">⏰ ${n.late} min past ${esc(m.time)}. It is marked skipped in ${MEAL_GRACE - n.late} min${n.level === "warn" && n.protein ? `, which leaves you ${n.proteinLeft ? `${n.proteinLeft} g short on protein` : "under your calorie floor"}` : ""}. A quick bite beats nothing.</div>`;
}
const mealHero = ({ m, i }, eaten, total, k) => `<div class="card wocard hero1 mealh">${heroTop(icon("food", 26, 2), `UP NEXT · ${esc(m.time)} · ${eaten}/${total} MEALS DONE`, esc(m.meal), esc(m.desc))}
  <div class="tiny sessline">${m.kcal} kcal · ${m.protein} g protein</div>${lateLine(k, m, i)}<button class="btn cta" data-act="meal" data-i="${i}">✓ Ate it</button>
  <div class="h1sec"><button class="chip glasschip" data-act="mealSkip" data-i="${i}">⏭ Skip</button><button class="chip glasschip" data-act="mealTime" data-i="${i}">🕒 Change time</button></div></div>`;
function heroCard(k) {
  const { primary: p, later, missed, water: wdue } = upNext(k), l = getLog(k), wo = workoutOn(k), ord = Sched.ordered(dayPlan(k).meals).filter(({ m }) => m.kcal || m.protein), eaten = ord.filter(({ i }) => l.meals[i]).length, total = ord.filter(({ i }) => !mealSkipped(l, i)).length;
  let h = p.kind === "workout" ? workoutHero(k, p.wo, p.late) : p.kind === "meal" ? mealHero(p, eaten, total, k)
    : p.kind === "water" ? `<div class="card wocard hero1 waterh">${heroTop(icon("drop", 26, 2), `WATER · DUE ${esc(p.slot.time)}`, "Time to hydrate", `${(l.water || 0).toFixed(2)} L now. About ${p.slot.target} L expected by now, ${targets().water} L for the day.`)}<button class="btn cta" data-act="water" data-d="0.25">+250 ml</button>
      <div class="h1sec"><button class="chip glasschip" data-act="water" data-d="0.5">+500 ml</button><button class="chip glasschip" data-act="waterSnooze">⏰ Snooze 30 min</button></div></div>`
    : `<div class="card wocard hero1 doneh">${heroTop(icon("check", 26, 2), "ALL SET", "You're all set", missed ? `${missed} earlier meal${missed === 1 ? "" : "s"} not logged, so marked skipped. Ate one? Confirm it in Meals.` : `Everything planned is logged.${L.dayTotals(dayPlan(k), l).kcal > targets().kcalHi ? " Calories finished over target." : ""}${wo && !l.workout.done ? "" : " Rest up and recover."}`)}${missed ? `<div class="h1sec one"><button class="chip glasschip" data-act="tab" data-v="eat">Open meals</button></div>` : ""}</div>`;
  if (wdue && p.kind !== "water") h += `<div class="wstrip"><span class="wsi">${icon("drop", 18, 2.2)}</span><div class="body"><b>Water due · ${esc(wdue.time)}</b><div class="tiny mut">${(l.water || 0).toFixed(2)} of ${wdue.target} L expected</div></div><button class="chip" data-act="water" data-d="0.25">+250 ml</button><button class="chip" data-act="waterSnooze">Later</button></div>`;
  if (!wo) h += `<div class="card"><h2>😌 Rest day <button class="chip" data-act="schedOpen">📅 Train today?</button></h2><div class="small">${(schedOf()[k] || {}).wo === null ? "You moved today's session. " : ""}8–10k steps + mobility. Recovery is when muscle grows.</div>
      <button class="btn full okb" style="margin-top:8px" data-act="flowStart" data-kind="rest">${icon("play", 14)} ${routineFor("rest", k).minutes}-min mobility routine${mobDone(k, "rest") ? " ✓" : ""}</button></div>`;
  if (later.length) h += `<div class="card later"><div class="tiny mut" style="margin-bottom:2px">LATER TODAY</div>${later.map(x => x.kind === "workout"
    ? `<button class="item act" data-act="tab" data-v="train"><span class="lic">🏋️</span><div class="body"><b>${esc(x.wo.title)}</b><div class="tiny mut">Workout · ${esc(gymAtOn(k))}${x.late ? " · not done yet" : ""}</div></div><span class="mut">›</span></button>`
    : `<button class="item act" data-act="tab" data-v="eat"><span class="lic">🍽️</span><div class="body"><b>${esc(x.m.meal)}</b><div class="tiny mut">${esc(x.m.time)} · ${x.m.kcal} kcal</div></div><span class="mut">›</span></button>`).join("")}</div>`;
  return h;
}

/** Shown on pages other than Today when you are looking at a different day. */
const dateChip = k => (k === TODAY ? "" : `<div class="note info row between" style="align-items:center"><span>${isFuture(k) ? "🔒 Planned day · " : ""}Viewing ${esc(fmtDate(k))}</span> <button class="chip" data-act="today">Go to today</button></div>`);

/** Meals › Meals: today's nutrition, the meal list and Add food. */
/** Fasting (vrat) weekdays are set per profile; the plan and grocery list follow. */
function fastDay(k) {
  const wd = L.weekdayKey(k), on = ((P().profile || {}).fastDays || []).includes(wd);
  return on ? `<div class="note info" style="margin:6px 0">🪔 <b>Fasting day.</b> Sendha namak (rock salt) instead of regular salt, no onion or garlic, no grains or dal. Protein runs lower today; milk, curd, paneer and peanuts carry it. <button class="chip" data-act="fastToggle">Not fasting</button></div>`
    : `<div style="margin:2px 0 6px"><button class="chip" data-act="fastToggle">🪔 Make every ${esc(wd)} a fasting day</button></div>`;
}
const extraRow = ({ f, j }) => `<div class="item xtra"><span class="chk dis" style="visibility:hidden"></span><div class="t" data-act="extraTime" data-i="${j}" role="button" aria-label="Change time">${esc(f.at || "–:––")}</div><div class="body small"><b>${foodIcon(f.name)}${esc(f.name)}</b> <span class="badge">added</span></div><div class="kc">${f.kcal} kcal<br>${f.protein} g P</div><button class="chip" data-act="delExtra" data-i="${j}" aria-label="Remove ${esc(f.name)}">✕</button></div>`;
/** Meal rows with the foods you added: each sits under the meal it stands in for, or at its time of day. */
function interleave(ord, rowFn, l) {
  const ex = (l.extra || []).map((f, j) => ({ f, j })), out = [], used = new Set(), idx = new Set(ord.map(x => x.i));
  const put = x => { used.add(x.j); out.push(extraRow(x)); };
  ord.forEach(o => {
    const t = Sched.toMin(o.m.time);
    ex.filter(x => !used.has(x.j) && !(x.f.after != null && idx.has(x.f.after)) && /^\d\d:\d\d$/.test(x.f.at || "") && Sched.toMin(x.f.at) < t).sort((a, b) => Sched.toMin(a.f.at) - Sched.toMin(b.f.at)).forEach(put);
    out.push(rowFn(o));
    ex.filter(x => !used.has(x.j) && x.f.after === o.i).sort((a, b) => (a.f.at || "").localeCompare(b.f.at || "")).forEach(put);
  });
  ex.filter(x => !used.has(x.j)).forEach(put);
  return out.join("");
}
/** Meals page: if what is eaten plus what is still planned misses a target, say so and offer swaps or top-ups that close it. */
function gapNudge(k) {
  if (k < TODAY || !S.active || !P().profile) return "";
  const l = getLog(k), dp = dayPlan(k), t = targets(), wd = L.weekdayKey(k);
  const pend = dp.meals.map((m, i) => i).filter(i => (dp.meals[i].kcal || dp.meals[i].protein) && mealPending(l, i, dp.meals[i]));
  const g = L.dayGap(dp, l, t, pend);
  UI.gapSwaps = [];
  if (!g.gaps.length) return "";
  const fut = isFuture(k), unit = x => `${x.short}${x.unit === "g" ? " g " : " "}${x.label === "calories" ? "kcal" : x.label}`.replace("kcal kcal", "kcal");
  const swaps = [];
  pend.slice(0, 4).forEach(i => {
    const m = dp.meals[i];
    if (!m.slotKind) return;
    mealAlternatives(wd, i).forEach(a => {
      const d = { kcal: a.kcal - m.kcal, protein: a.protein - m.protein, carbs: a.carbs - m.carbs, fat: a.fat - m.fat, fiber: a.fiber - m.fiber }, s = L.gapScore(g, d);
      if (s >= 0.25) swaps.push({ i, m, a, d, s });
    });
  });
  const best = swaps.sort((x, y) => y.s - x.s).filter((x, n, arr) => arr.findIndex(y => y.i === x.i) === n).slice(0, 2);
  UI.gapSwaps = best.map(x => ({ wd, i: x.i, alt: x.a }));
  const ups = fut ? [] : L.topUps(g, Nutrition.eatable(P().profile, recipeFoods().concat(D().customFoods, FOODS), dp.meals.some(m => m.fast)), 3);
  const dl = (v, u) => `${v > 0 ? "+" : "−"}${Math.abs(Math.round(v))}${u}`;
  const miss = g.gaps.slice(0, 3).map(x => `<b>${unit(x)}</b>`).join(", ");
  return `<div class="note warn gapnudge" style="margin-top:10px"><div>${fut ? "This day's plan lands" : pend.length ? "As planned, you'll finish" : "You finished"} short on ${miss}.</div>
    <div class="tiny mut">${fut ? "Planned" : "On track for"} ${Math.round(g.projected.kcal)} kcal · ${Math.round(g.projected.protein)} g protein.</div></div>
    ${best.length ? `<div class="small" style="margin:8px 0 4px"><b>Swap to close it</b></div>${best.map((x, n) => `<div class="item"><div class="body"><b>${esc(x.m.meal)} → ${esc(x.a.name)}</b><div class="tiny mut">${dl(x.d.protein, " g protein")} · ${dl(x.d.kcal, " kcal")}${Math.abs(x.d.fiber) >= 2 ? ` · ${dl(x.d.fiber, " g fiber")}` : ""}</div></div><button class="btn sm sec" data-act="gapSwap" data-n="${n}">Swap</button></div>`).join("")}` : ""}
    ${ups.length ? `<div class="small" style="margin:8px 0 4px"><b>Or add a top-up</b></div><div class="chips">${ups.map(f => `<button class="chip" data-act="addFood" data-name="${esc(f.name)}" data-m="1">＋ ${esc(f.name)} · ${Math.round(f.protein)} g P · ${Math.round(f.kcal)}</button>`).join("")}</div>` : ""}`;
}
function viewMeals() {
  const k = UI.viewDate, l = getLog(k), dp = dayPlan(k), wo = workoutOn(k), fut = isFuture(k);
  const gr = wo ? Gym.rows(dp.meals) : { pre: -1, post: -1 }, gpill = i => (i === gr.pre ? gymPill("pre") : i === gr.post ? gymPill("post") : "");
  const nextI = (Sched.ordered(dp.meals).find(({ m, i }) => (m.kcal || m.protein) && mealPending(l, i, m)) || {}).i;
  let h = dateChip(k) + moneyStrip(L.weekdayKey(k)) + (k === TODAY ? rhythmCards() : "") + `<div class="card"><h2>🥗 ${fut ? "Planned nutrition" : "Nutrition today"}</h2><div id="nutribox">${nutriBox(k)}</div><div id="gapbox">${gapNudge(k)}</div></div>`;
  const skippedRows = Sched.ordered(dp.meals).filter(({ m, i }) => (m.kcal || m.protein) && mealSkipped(l, i)), sk = skippedRows.reduce((a, { m }) => ({ kcal: a.kcal + m.kcal, p: a.p + m.protein }), { kcal: 0, p: 0 });
  h += `<div class="card"><h2>🍽️ Meals <span class="badge">${esc(dp.tag)}</span></h2>${fut ? "" : `<div class="chips" style="margin:-2px 0 8px"><button class="chip" data-act="portions">🥣 Portions</button><button class="chip" data-act="addFoodOpen">＋ Add food</button></div>`}${wo ? `<div class="tiny mut" style="margin:-4px 0 4px">Timed around your ${esc(gymAtOn(k))} session.</div>` : ""}${fastDay(k)}${skippedRows.length ? `<div class="note">⏭ Skipped: ${sk.kcal} kcal · ${sk.p} g protein not eaten. <button class="chip" data-act="addFoodOpen">＋ Add something</button></div>` : ""}${interleave(Sched.ordered(dp.meals), ({ m, i }) => {
    if (!m.kcal && !m.protein) return m.added || /gym/i.test(m.meal) ? `<div class="item"><div class="t">${esc(m.time)}</div><div class="body"><b>${esc(m.meal)}</b><div class="small mut">${esc(m.desc)}</div>${suppLine(m, l, fut)}${gpill(i) ? `<div class="chips" style="margin-top:6px">${gpill(i)}</div>` : ""}</div></div>` : "";
    const on = !!l.meals[i], sk = mealSkipped(l, i), at = (l.mealAt || {})[i], quiet = mealQuiet(m);
    if (fut) return `<div class="item meal plan" data-i="${i}"><span class="chk dis"></span><div class="t">${esc(m.time)}</div><div class="body"><b>${esc(m.meal)}</b>${m.edited ? ' <span class="badge">edited</span>' : ""}${m.moved ? ' <span class="badge">moved</span>' : ""}${m.shifted ? ` <span class="badge" title="You ate earlier or later than planned, so this one follows. It goes back if you undo that.">${m.shiftBy > 0 ? "later" : "earlier"} · was ${esc(m.keyTime)}</span>` : ""}<div class="small">${esc(m.desc)}</div>${suppLine(m, l, true)}
        <div class="chips gr" style="--n:2"><button class="chip" data-act="mealTime" data-i="${i}">🕒 Time</button>${m.added ? "" : `<button class="chip" data-act="mealDetail" data-day="${L.weekdayKey(k)}" data-i="${i}">🔀 Swap</button>`}${gpill(i)}</div></div><div class="kc">${m.kcal} kcal<br>${m.protein} g P${costChip(m)}</div></div>`;
    return `<div class="item meal ${on ? "done" : sk ? "skipped" : i === nextI ? "next" : ""}" data-act="meal" data-i="${i}">${chk(on)}<div class="t">${esc(m.time)}</div>
      <div class="body"><b>${esc(m.meal)}</b>${on ? ` <button class="chip mini" data-act="mealTime" data-i="${i}" aria-label="Set the time you ate">🕒</button>` : ""}${m.edited ? ' <span class="badge">edited</span>' : ""}${m.moved ? ' <span class="badge">moved</span>' : ""}${m.shifted ? ` <span class="badge" title="You ate earlier or later than planned, so this one follows. It goes back if you undo that.">${m.shiftBy > 0 ? "later" : "earlier"} · was ${esc(m.keyTime)}</span>` : ""}${sk ? ` <span class="badge">${mealAutoSkipped(l, i) ? "auto-skipped" : "skipped"}</span>` : ""}${quiet && !on && !sk ? ' <span class="badge">muted</span>' : ""}<div class="small">${esc(m.desc)}</div>${suppLine(m, l, false)}${on || sk ? "" : lateLine(k, m, i)}
        ${on ? (at ? `<div class="tiny mut">Ate at ${esc(at)}</div>` : "")
          : sk ? `<div class="chips gr" style="--n:2"><button class="chip sel" data-act="mealAte" data-i="${i}">✓ I ate it</button>${mealAutoSkipped(l, i) ? "" : `<button class="chip" data-act="mealSkip" data-i="${i}">↩ Undo skip</button>`}<button class="chip span" data-act="ateElse" data-i="${i}">＋ Ate something else</button></div>`
          : `<div class="chips gr" style="--n:3"><button class="chip" data-act="mealSkip" data-i="${i}">⏭ Skip</button><button class="chip" data-act="mealTime" data-i="${i}">🕒 Time</button>${m.added ? "" : `<button class="chip" data-act="mealDetail" data-day="${L.weekdayKey(k)}" data-i="${i}">🔀 Swap</button>`}${gpill(i)}</div>`}</div><div class="kc">${m.kcal} kcal<br>${m.protein} g P${costChip(m)}</div></div>`;
  }, l)}</div>`;
  return h + suppSuggestCard(k) + rhythmCard();
}
/** Meals › Supplements: today's checklist, the vitamin D course. */
function viewSupps() {
  const k = UI.viewDate, l = getLog(k), dp = dayPlan(k), supps = L.supplementItems(dp), fut = isFuture(k), vd = L.vitaminD(D().vitD, k), vdToday = D().vitD.includes(k);
  let h = dateChip(k);
  h += `<div class="card"><h2>💊 ${fut ? "Planned supplements" : "Today's supplements"}</h2>` + `${supps.length ? supps.map(s => {
    const on = !!l.supps[s.key];
    return `<div class="item ${on ? "done" : fut ? "plan" : ""}"${fut ? "" : ` data-act="supp" data-key="${esc(s.key)}"`}>${fut ? '<span class="chk dis"></span>' : chk(on)}<div class="t">${esc(s.time)}</div><div class="body supp">${esc(s.label)}</div></div>`;
  }).join("") : `<div class="mut small">No supplements scheduled.</div>`}
    <div class="note ${vd.due && !vdToday ? "warn" : "info"}" style="margin:10px 0 0"><b>Vitamin D3 60K:</b> ${vd.phase} · ${vdToday ? "✓ taken today" : vd.due ? "<b>due today</b>" : `next on ${fmtDate(vd.next)}`}${vd.retest ? ` · ${vd.retest}` : ""}
      ${fut ? "" : `<div style="margin-top:6px"><button class="btn sec sm" data-act="vitd">${vdToday ? "Undo today's dose" : "I took D3 60K today"}</button></div>`}
      ${D().vitD.length ? `<details style="margin-top:8px"><summary class="small">Dose history (${D().vitD.length})</summary>${D().vitD.slice().sort().reverse().map(d => `<div class="row between small" style="padding:3px 0"><span>${esc(fmtDate(d))}</span><button class="chip" data-act="vitdDel" data-d="${d}">Remove</button></div>`).join("")}
        <button class="btn danger sm" style="margin-top:6px" data-act="vitdReset">Reset tracker</button></details>` : ""}</div>` + "</div>";
  return h + suppCard();
}

function viewToday() {
  const k = UI.viewDate, l = getLog(k), dp = dayPlan(k), t = targets(), wo = workoutOn(k);
  let h = k === TODAY ? greeting(k, wo) : "";
  h += dateBar(k);
  h += `<div class="card heroCard" id="scorebox">${scoreBox(k)}</div>`;
  if (k === TODAY) h += heroCard(k) + coachCard(k) + dayWrapCard(k) + memoryCard(k);
  else {
  if (wo) h += `<div class="card wocard"><div class="row between"><div><div class="tiny mut">${esc(fmtDate(k)).toUpperCase()} · WORKOUT · ${esc(gymAtOn(k))}</div><b style="font-size:17px">${esc(wo.title)}</b><div class="small mut">${esc(wo.tag)} · ${wo.exercises.length} exercises</div></div>
        ${isFuture(k) ? '<span class="badge">Planned</span>' : l.workout.done ? '<span class="badge good">Done ✓</span>' : `${startBtn(k)}`}</div>
        <div class="row" style="margin-top:10px;gap:8px"><button class="chip glasschip" data-act="tab" data-v="train">Details ›</button><button class="chip glasschip" data-act="schedOpen">Skip or move</button></div></div>`;
    else h += `<div class="card"><h2>😌 Rest day <button class="chip" data-act="schedOpen">📅 Train this day?</button></h2><div class="small">${(schedOf()[k] || {}).wo === null ? "This session was moved. " : ""}8–10k steps + mobility. Recovery is when muscle grows.</div>
        ${isFuture(k) ? "" : `<button class="btn full okb" style="margin-top:8px" data-act="flowStart" data-kind="rest">${icon("play", 14)} ${routineFor("rest", k).minutes}-min mobility routine${mobDone(k, "rest") ? " ✓" : ""}</button>`}</div>`;
    h += nextMealCard(k);
  }
  if (isFuture(k)) return h + acc("notes", "📝 Notes", `<textarea data-field="notes" rows="2" placeholder="Reminders for this day…">${esc(l.notes || "")}</textarea>`);
  h += `<details class="card acc attn" data-acc="attn"${UI.open.attn ? " open" : ""}><summary id="attn-sum">${attnSummary(k)}</summary><div class="accb">${k === TODAY ? `<div class="card" id="remindbox">${reminderBox()}</div>` + backupAttnRow() + suppAttnRow() + groceryAttnRow() + prepAttnRow(k) : ""}${deloadCard(k)}${recBlock(k)}</div></details>`;
  h += acc("quick", "✏️ Exact numbers & notes", `<div class="grid2">
    <div><label class="f">Water (target ${t.water} L)</label><div class="stepper"><button data-act="water" data-d="-0.25">−</button><span class="v">${(l.water || 0).toFixed(2)} L</span><button data-act="water" data-d="0.25">+</button></div></div>
    <div><label class="f">Steps (target ${Number(t.steps).toLocaleString("en-IN")})</label><div class="row" style="gap:4px"><input type="number" inputmode="numeric" data-field="steps" value="${l.steps || ""}" placeholder="0"><button class="btn sec sm" style="flex:none" data-act="pasteSteps" title="Paste steps copied by your Health shortcut">📋</button></div></div>
    <div><label class="f">Sleep last night (h)</label><input type="number" inputmode="decimal" step="0.25" data-field="sleep" value="${l.sleep || ""}" placeholder="${t.sleep}"></div>
    <div><label class="f">Morning weight (kg)</label><input type="number" inputmode="decimal" step="0.1" data-field="weight" value="${l.weight || ""}" placeholder="kg"></div></div><label class="f" style="margin-top:8px">Notes</label><textarea data-field="notes" rows="2" placeholder="Energy, hunger, soreness…">${esc(l.notes || "")}</textarea>`);
  return h;
}

function exCard(ex, k, wi, l) {
  const fut = isFuture(k), hist = exHistory(ex.name, k), sug = suggestFor(ex, k, wi.ph), n = setsN(ex, wi.ph);
  const logged = setsOf(k, ex.name), rows = Math.max(n, logged.length), last = hist[hist.length - 1], unit = ex.unit === "sec" ? " s" : "";
  const plates = platesText(ex, sug.weight), warm = warmupText(ex, sug.weight), target = blockTargetFor(ex, k), wd = UI.trainDay || L.weekdayKey(k);
  const tools = ex.extra != null ? `<button class="chip" data-act="exRemove" data-day="${wd}" data-i="${ex.extra}">✕ Remove</button>`
    : `<button class="chip" data-act="exSwap" data-day="${wd}" data-i="${ex.slot}">⇄ Swap</button>${ex.swappedFrom ? `<button class="chip" data-act="exRestore" data-day="${wd}" data-i="${ex.slot}">↺ ${esc(ex.swappedFrom)}</button>` : ""}`;
  return `<div class="ex"><div class="exhead">${demo(ex, "thumb")}<div class="exmeta"><div class="nm">${esc(ex.name)}</div>
      <div class="small mut">${n} × ${ex.lo}${ex.hi !== ex.lo ? "–" + ex.hi : ""}${unit} · rest ${esc(ex.rest)}</div><div class="tiny mut">${esc(ex.cue)}</div>
      <div class="chips" style="margin-top:4px">${fut ? "" : `<button class="chip" data-act="tStart" data-ex="${esc(ex.name)}">⏱ Rest</button>`}<button class="chip" data-act="demo" data-ex="${esc(ex.name)}">▶ How-to</button>${fut ? "" : buildUpChip(ex)}${tools}</div></div>${miniMap(ex)}</div>
    <div class="sug">${sug.weight != null ? `Today: <b>${sugKg(sug, ex)}</b> · ${esc(sug.reason)}` : `Today: <b>${esc(sug.reason || ex.startLabel)}</b>`}
      ${plates ? `<div class="tiny plates">🏋️ ${esc(plates)}</div>` : ""}${warm ? `<div class="tiny mut">🔥 Warm-up: ${esc(warm)}</div>` : ""}
      <div class="tiny mut">${esc(target)}${last ? ` · Last (${shortDate(last.date)}): ${last.sets.map(s => `${s.w || "BW"}×${s.r}`).join(", ")}` : ""}</div></div>${plateauNote(ex, hist, k)}
    ${fut ? "" : `<div class="setrow tiny mut"><span></span><span>${ex.kind === "assist" ? "assist kg" : ex.start == null && ex.kind === "bw" ? "added kg" : "kg"}</span><span>${ex.unit === "sec" ? "seconds" : "reps"}</span><span></span></div>`}
    ${fut ? "" : Array.from({ length: rows }, (_, s) => {
      const v = logged[s] || {}, done = v.r > 0, pr = done && prLevel(v, hist), wv = v.w != null ? v.w : (sug.weight != null ? setW(sug, s) : "");
      return `<div class="setrow"><span class="n">Set ${s + 1}</span>
        <input type="number" inputmode="decimal" step="0.5" data-set="${esc(ex.name)}|${s}|w" value="${wv}" placeholder="kg">
        <input type="number" inputmode="numeric" data-set="${esc(ex.name)}|${s}|r" value="${v.r || ""}" placeholder="${ex.hi}">${chk(done, pr)}</div>`;
    }).join("")}
    ${fut ? "" : `<button class="chip" style="margin-top:6px" data-act="addSet" data-ex="${esc(ex.name)}">+ set</button>`}</div>`;
}

/** The most recent logged session before day k, for the "what you did" recap on Train. */
function lastSession(k) {
  for (let i = 1; i <= 14; i++) {
    const d = L.addDays(k, -i), w = (D().logs[d] || {}).workout;
    if (!w) continue;
    const done = Object.values(w.sets || {}).map(a => a.filter(x => x && x.r > 0 && !Data.isWarm(x))).filter(a => a.length);
    if (!w.done && !done.length) continue;
    const sets = done.reduce((n, a) => n + a.length, 0), vol = Math.round(done.reduce((n, a) => n + a.reduce((m, x) => m + (x.w || 0) * x.r, 0), 0));
    return { label: i === 1 ? "Yesterday" : fmtDate(d), title: (workoutOn(d) || {}).title || "Workout", ex: done.length, sets, vol, done: !!w.done };
  }
  return null;
}
function customizeSheet() {
  const k = UI.viewDate, dk = UI.trainDay || sourceWd(k) || L.weekdayKey(k);
  const row = (act, title, sub, extra = "") => `<button class="item act" data-act="${act}"${extra}><div class="body"><b>${title}</b><div class="tiny mut">${sub}</div></div><span class="mut">›</span></button>`;
  openSheet(`<div class="row between"><h2 style="margin:0">✎ Customize</h2><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
    <div class="small mut" style="margin:4px 0 8px">Adjust ${esc(dk)}'s workout.</div>
    ${row("exAdd", "＋ Add an exercise", "Pick from the exercise library", ` data-day="${dk}"`)}
    ${row("exListOpen", "⇄ Swap or remove exercises", "Opens the exercise list with the swap and remove buttons")}
    ${row("schedOpen", "⏰ Gym time", "Meals and reminders move around it")}
    ${row("libraryOpen", "📚 Exercise library", "Browse all exercises")}
    ${row("plates", "🧮 Plate calculator", "Which plates to load")}
    <h3>See another day's workout</h3><div class="chips">${WEEK.map(d => `<button class="chip ${d === dk ? "sel" : ""}" data-act="trainDayPick" data-v="${d}">${d}</button>`).join("")}</div>`);
}

/** A glance at the next day's session, so Train never ends in empty space. */
function tomorrowCard(k) {
  const n = L.addDays(k, 1), wo = workoutOn(n);
  return `<div class="card later"><div class="tiny mut" style="margin-bottom:2px">TOMORROW · ${esc(fmtDate(n))}</div>${wo
    ? `<button class="item act" data-act="trainDayPick" data-v="${L.weekdayKey(n)}"><span class="lic">🏋️</span><div class="body"><b>${esc(wo.title)}</b><div class="tiny mut">${esc(wo.tag)} · ${wo.exercises.length} exercises · ${esc(gymAtOn(n))}</div></div><span class="mut">Preview ›</span></button>`
    : `<div class="item"><span class="lic">😌</span><div class="body"><b>Rest day</b><div class="tiny mut">Mobility and an easy walk</div></div></div>`}</div>`;
}
function viewTrain() {
  const k = UI.viewDate, fut = isFuture(k), dk = UI.trainDay || sourceWd(k) || L.weekdayKey(k), wo = woFor(k), wi = { ...weekInfo(k), ph: dayPhase(k) }, l = getLog(k), ls = lastSession(k);
  let h = dateChip(k);
  if (ls && !l.workout.done) h += `<div class="card lastc"><div class="row between"><div><div class="tiny mut">${esc(ls.label).toUpperCase()}</div><b>${esc(ls.title)}</b></div><span class="badge ${ls.done ? "good" : ""}">${ls.done ? "Done ✓" : "Partly done"}</span></div>
    <div class="small mut" style="margin-top:2px">${ls.ex} exercises · ${ls.sets} sets${ls.vol ? ` · ${ls.vol.toLocaleString("en-IN")} kg lifted` : ""}</div></div>`;
  if (UI.trainDay && UI.trainDay !== L.weekdayKey(k)) h += `<div class="note info">Showing ${dk}'s workout. Sets you log are saved to <b>${fmtDate(k)}</b>.</div>`;
  else if (!UI.trainDay && sourceWd(k) && sourceWd(k) !== L.weekdayKey(k)) h += `<div class="note info">📅 Rescheduled: today you're doing <b>${esc(sourceWd(k))}'s ${esc(wo.title)}</b>. <button class="chip" data-act="schedOpen">Change</button></div>`;
  if (wi.ph === "ramp") h += `<div class="note"><b>Ramp-in week:</b> 1 set fewer than normal, stop with 2–3 reps in the tank.</div>`;
  if (wi.ph === "deload") h += `<div class="note info"><b>Deload week${(D().deloads || []).includes(weekStartOf(k)) ? " (your call from the check-in)" : ""}:</b> half the sets, about 10% lighter. Recover and come back stronger.${(D().deloads || []).includes(weekStartOf(k)) ? ' <button class="chip" data-act="deloadCancel">Cancel deload</button>' : ""}</div>`;
  if (wi.ph === "light" || wi.ph === "recover") h += `<div class="note">🔋 <b>${wi.ph === "light" ? "Lighter session" : "Recovery session"} (from your check-in):</b> ${wi.ph === "light" ? "1 set fewer and about 10% lighter" : "half the sets and about 20% lighter"}. Stop well short of failure. <button class="chip" data-act="recUndo">Back to normal</button></div>`;
  else if (wo && !l.workout.done && dk === L.weekdayKey(k) && !(getLog(k).recovery || {}).energy && k === TODAY) h += `<div class="note info">🔋 Do the 10-second recovery check-in on the Today tab and today's session adjusts to how you feel.</div>`;
  h += deloadCard(k);
  if (wi.block > 1 && wi.week === 1) h += `<div class="note good">🎉 <b>Block ${wi.block} starts today.</b> New targets are based on your best lifts so far.</div>`;
  if (!wo) return h + `<div class="card"><h2>😌 Rest day <button class="chip" data-act="schedOpen">📅 Train ${fut ? "this day" : "today"}?</button></h2><p class="small">8–10k steps plus the mobility routine${fut ? "" : " below"}. Want to train anyway? Tap <b>Train ${fut ? "this day" : "today"}?</b>.</p></div>` + (fut ? "" : mobilityCard("rest", k)) + tomorrowCard(k);
  h += `<div class="card wocard"><div class="row between"><div><div class="tiny mut">${k === TODAY ? "TODAY" : esc(fmtDate(k)).toUpperCase()} · ${esc(gymAtOn(k))}</div><b style="font-size:17px">${esc(wo.title)}</b><div class="small mut">${esc(wo.tag)} · ${wo.exercises.length} exercises</div></div>
      ${fut ? '<span class="badge">Planned</span>' : l.workout.done ? '<span class="badge good">Done ✓</span>' : `${startBtn(k)}`}</div>
    ${l.workout.done && !fut ? "" : `<div class="exnames">${wo.exercises.slice(0, 6).map(e => esc(e.name)).join(" · ")}</div>`}${timeboxRow(k, wo)}
    ${l.workout.done && !fut ? "" : `<div class="row" style="margin-top:10px;gap:8px"><button class="btn sm glass" data-act="customOpen">✎ Customize</button><button class="btn sm glass" data-act="schedOpen">⏭ Move or swap</button></div>`}
    ${fut ? "" : `<div class="mchips">${l.workout.done ? "" : `<button class="chip glasschip mtile" data-act="flowStart" data-kind="warm"><span class="me">${icon("flame", 20)}</span><b>Warm-up</b><i>${routineFor("warm", k).minutes} min${mobDone(k, "warm") ? " ✓" : ""}</i></button><button class="chip glasschip mtile" data-act="flowStart" data-kind="pre"><span class="me">${icon("bolt", 20)}</span><b>Activate</b><i>${routineFor("pre", k).minutes} min${mobDone(k, "pre") ? " ✓" : ""}</i></button>`}<button class="chip glasschip mtile" data-act="flowStart" data-kind="post"><span class="me">${icon("stretch", 20)}</span><b>Stretch</b><i>${routineFor("post", k).minutes} min${mobDone(k, "post") ? " ✓" : ""}</i></button></div>`}</div>`;
  const list = workoutTargetsCard(wo, k) + wo.exercises.map(ex => exCard(ex, k, wi, l)).join("")
    + (fut ? "" : `<button class="btn full ${l.workout.done ? "sec" : "okb"}" data-act="woDone">${l.workout.done ? "Workout done ✓ (tap to undo)" : "Finish workout ✓"}</button>`);
  return h + acc("exlist", fut ? `🏋️ Planned exercises (${wo.exercises.length})` : `🏋️ Exercises & logging (${wo.exercises.length})`, list, fut ? "preview" : "log sets by hand") + tomorrowCard(k);
}
