/* Gritlab (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Gritlab core: state, helpers, charts, timer, photos, reports. Shared globals used by views.js and actions.js. */
window.PLAN = window.PLAN || {};
const L = window.Logic, PLAN = window.PLAN, FOODS = window.FOODS || [];
const STORE = "fitplan_v1";
const TODAY = L.dateKey(new Date());
const params = new URLSearchParams(location.search);
const demoMode = params.get("demo") === "1";
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SPEND_CATS = ["Supplements", "Groceries", "Eating out", "Gym", "Other"];
const MEAS = [["waist", "Waist (at navel)"], ["neck", "Neck"], ["chest", "Chest"], ["arm", "Arm (flexed)"], ["thigh", "Thigh"], ["hips", "Hips"]];
const TARGET_FIELDS = [["kcal", "Calories target"], ["kcalLo", "Calories min"], ["kcalHi", "Calories max"], ["protein", "Protein target (g)"],
  ["proteinMin", "Protein minimum (g)"], ["water", "Water (L)"], ["steps", "Steps"], ["sleep", "Sleep (h)"]];

const UI = { tab: "today", open: {}, last: {}, viewDate: params.get("date") || TODAY, trainDay: null, eatDay: null, statEx: null,
  editMeal: null, report: "", photoPose: "Front", cmpA: null, cmpB: null, celebrated: new Set(), photoUrls: [] };

// ---------- state ----------
function nextMonday(k) { let d = k; while (L.weekdayKey(d) !== "Mon") d = L.addDays(d, 1); return d; }
function blankProfile() {
  return { logs: {}, overrides: { prices: {}, enabled: {}, food: {} }, spends: [], purchases: {}, vitD: [],
           adjust: { kcalDelta: 0, manual: {}, history: [] }, mealEdits: {}, customFoods: [], recentFoods: [], exSwaps: {}, exExtra: {}, buildup: {}, goal: { mode: "cut" }, tests: {}, recipes: [], exNames: {}, coachFeedback: [], liftReset: {} };
}
function fresh() { return { version: 1, schema: Data.SCHEMA, active: null, start: nextMonday(TODAY), settings: {}, profiles: {} }; }
/** Fills in fields added in later versions so old backups keep working. */
function normalize(s) {
  s.settings = Object.assign({ theme: "auto", style: "aurora", sound: true, bar: 20, ezBar: 10, nav: "bottom" }, s.settings || {});
  delete s.settings.sync; // purges the old tester-sharing config and token
  s.profiles = s.profiles || {};
  Object.keys(s.profiles).forEach(n => {
    const p = s.profiles[n] = Object.assign(blankProfile(), s.profiles[n] || {});
    p.adjust = Object.assign({ kcalDelta: 0, manual: {}, history: [] }, p.adjust || {});
    p.overrides = Object.assign({ prices: {}, enabled: {}, food: {} }, p.overrides || {});
    p.deloads = p.deloads || [];
    p.sched = p.sched || {};
    p.exNames = p.exNames || {};
  });
  Data.migrate(s);
  if (!s.profiles[s.active]) s.active = Object.keys(s.profiles)[0] || null;
  return s;
}
/** Raw saved text from before an upgrade, kept so main.js can store a safety copy before the new format is written. */
let PRE_UPGRADE = null;
function load() {
  try {
    const raw = localStorage.getItem(STORE), s = JSON.parse(raw);
    if (s && s.version === 1 && s.profiles) { if ((Number(s.schema) || 1) < Data.SCHEMA && Object.keys(s.profiles).length) PRE_UPGRADE = raw; return normalize(s); }
  } catch (e) { /* corrupt or empty: start fresh */ }
  return normalize(fresh());
}
let S;
let saveFailed = false;
/** Writes everything to the phone. Returns false (and warns once) when the browser refuses, e.g. storage full or private mode. */
function save() {
  if (demoMode) return true;
  try { localStorage.setItem(STORE, JSON.stringify(S)); saveFailed = false; return true; }
  catch (e) {
    if (!saveFailed) { saveFailed = true; toast("⚠️ Not saved: phone storage is full or blocked. Save a backup now.", null, 9000); }
    return false;
  }
}
/** How much of the roughly 5 MB browser limit the saved data uses. */
function storageUsage() {
  const chars = (localStorage.getItem(STORE) || "").length, limit = 5 * 1024 * 1024 / 2; // localStorage counts 2 bytes per character in most browsers
  return { kb: Math.round(chars * 2 / 1024), pct: Math.min(100, Math.round(chars / limit * 100)) };
}

const P = () => PLAN[S.active];
const D = () => S.profiles[S.active];
/** Daily targets: the plan + check-in changes; in Maintain / Lean bulk mode calories follow the maintenance estimate. */
function targets() {
  const base = L.effectiveTargets(P().targets, D().adjust), g = goalMode();
  return g === "cut" ? base : { ...base, ...L.goalCalories(maintEstimate(), g) };
}
const emptyLog = () => ({ meals: {}, mealSkip: {}, mealAt: {}, extra: [], supps: {}, workout: { sets: {}, done: false } });
function getLog(k) { return D().logs[k] || emptyLog(); }
function mutLog(k) {
  const d = D();
  if (!d.logs[k]) d.logs[k] = emptyLog();
  const l = d.logs[k];
  l.meals = l.meals || {}; l.mealSkip = l.mealSkip || {}; l.mealAt = l.mealAt || {}; l.extra = l.extra || []; l.supps = l.supps || {};
  l.workout = l.workout || { sets: {}, done: false }; l.workout.sets = l.workout.sets || {};
  return l;
}
function dayPlanFor(wd, prof, name) { return L.mergeDay(PLAN[name || S.active].days[wd], ((prof || D()).mealEdits || {})[wd]); }
/** The weekday template actually trained on a date (after skips and moves), or null for rest. */
const schedOf = () => (D().sched = D().sched || {});
const sourceWd = k => Sched.sourceOf(D().sched, k, L.weekdayKey(k), wd => !!workoutFor(wd));
const workoutOn = k => { const s = sourceWd(k); return s ? workoutFor(s) : null; };
/** Workout shown in Train / focus: a weekday picked in the Train tab, else the date's real session. */
const woBase = k => (UI.trainDay ? workoutFor(UI.trainDay) : workoutOn(k));
const timeboxOf = k => Number(((D().logs || {})[k] || {}).timebox) || 0;
const sessionStarted = k => Object.values((((D().logs || {})[k] || {}).workout || {}).sets || {}).some(a => (a || []).some(s => s && s.r > 0));
/** Today's session, trimmed to the person's time box when they set one (keeps the main lifts, cuts the last sets and exercises). */
function woFor(k) {
  const wo = woBase(k), tb = wo && !sessionStarted(k) && timeboxOf(k);
  if (!tb) return wo;
  const fit = Coach.fitToTime(wo.exercises, tb, { ph: dayPhase(k) });
  return { ...wo, exercises: fit.exercises, fit: { ...fit, exercises: undefined, asked: tb } };
}
/** Sets planned for an exercise today: the time box's count when trimmed, else the plan's count for the week's phase. */
const setsN = (ex, ph) => (ex.cap != null ? ex.cap : L.setsFor(ex.n, ph));
const isFuture = k => k > TODAY;
const gymAtOn = k => ((D().sched || {})[k] || {}).at || Sched.gymAt(P().profile);
/** A date's meals: the weekday's plan, re-timed around that day's real session (or none). */
const dayPlan = k => { const dp = dayPlanAll(k); return { ...dp, meals: dp.meals.map(withOwned) }; };
let suppIdOf = null;
/** True when the person has this supplement: they added it themselves, ticked it in Supps, saved its pack details, or logged a price, pack or purchase. A setup pick alone is only a plan. */
function suppOwned(id) {
  const pr = P().profile || {}, i = (pr.suppInfo || {})[id];
  return (pr.customSupps || []).some(c => c.id === id) || !!(i && (i.have || i.brand || Number(i.price) > 0 || Number(i.qty) > 0)) || !!(D().purchases || {})[id];
}
/** Supplements picked but not bought yet leave the day's checklist, score and reminders; they wait in suppPlanned as a "get it" chip. */
function withOwned(m) {
  if (!m.supp) return m;
  suppIdOf = suppIdOf || Object.fromEntries(Object.entries(SUPP_LABEL).map(([id, lb]) => [lb, id]));
  const keep = [], planned = [];
  m.supp.split(" · ").forEach(s => { const id = suppIdOf[s.trim()]; if (id && !suppOwned(id)) planned.push({ id, label: s.trim() }); else keep.push(s); });
  return planned.length ? { ...m, supp: keep.join(" · "), suppPlanned: planned } : m;
}
const dayPlanAll = k => {
  const wd = L.weekdayKey(k), base = dayPlanFor(wd), wo = workoutOn(k);
  const dp = !wo && !base.gym ? withMoves(k, wd, base, base.meals.length) : withMoves(k, wd, { ...base, gym: !!wo, tag: wo ? wo.title : "Rest", meals: withGymStack(Sched.retime(base.meals, { gym: !!wo, at: gymAtOn(k), planGym: base.gym }), !!wo) }, base.meals.length);
  return k > TODAY ? dp : { ...dp, meals: Sched.follow(dp.meals, getLog(k)) };
};
/** Gym scoops and the pre-gym food you picked (D().gymStack = { pre: [...], post: [...] }) are added onto the pre and post rows of a training day. */
function withGymStack(meals, gym) {
  const st = D().gymStack;
  if (!gym || !st || !(st.pre || []).concat(st.post || []).length) return meals;
  const r = Gym.rows(meals), cr = (st.pre || []).concat(st.post || []).some(e => e.id === "creatine" && e.n > 0);
  const out = cr ? meals.map(m => (/creatine/i.test(m.supp || "") ? { ...m, supp: m.supp.split(" · ").filter(s => !/creatine/i.test(s)).join(" · ") } : m)) : meals.slice();
  const inf = (P() && P().profile && P().profile.suppInfo) || {};
  if (r.pre >= 0) out[r.pre] = Gym.applyStack(out[r.pre], st.pre, inf);
  if (r.post >= 0) out[r.post] = Gym.applyStack(out[r.post], st.post, inf);
  return out;
}
/** Your own meal times win over the schedule: D().mealTimes[weekday][row] (every such weekday) and D().mealMove[date][row] (one day). */
function withMoves(k, wd, dp, baseLen) {
  const d = D(), wk = (d.mealTimes || {})[wd] || {}, day = (d.mealMove || {})[k] || {};
  if (!Object.keys(wk).length && !Object.keys(day).length) return dp;
  return { ...dp, meals: dp.meals.map((m, i) => { const t = day[i] || (i < baseLen ? wk[i] : null); return t && t !== m.time ? { ...m, keyTime: m.keyTime || m.time, time: t, moved: true } : m; }) };
}
const nowHHMM = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
const mealKey = m => String(m.meal).replace(/\s*\(.*?\)\s*$/, "").trim();
const mealSkipped = (l, i) => !!(l.mealSkip && l.mealSkip[i]);
const mealQuiet = m => !!((D().rhythm || {}).quiet || {})[mealKey(m)];
/** A meal that still deserves a nudge: not eaten, not skipped today, not muted by you. */
const mealPending = (l, i, m) => !l.meals[i] && !mealSkipped(l, i) && !mealQuiet(m);
const MEAL_GRACE = 90;
const mealAutoSkipped = (l, i) => !!l.mealSkip && l.mealSkip[i] === "auto";
/** A meal still unlogged 90 min after its time (or from yesterday) is marked skipped "auto". It stays one tap from "I ate it", which asks for the time and counts it. */
function autoSkipMeals() {
  if (!S.active || !PLAN[S.active]) return false;
  const now = new Date(), nowM = now.getHours() * 60 + now.getMinutes();
  let changed = false;
  [L.addDays(TODAY, -1), TODAY].forEach(k => {
    if (k !== TODAY && !D().logs[k]) return;
    dayPlan(k).meals.forEach((m, i) => {
      if (!(m.kcal || m.protein) || mealQuiet(m)) return;
      const l0 = getLog(k), at = L.minutesOf(m.time);
      if (l0.meals[i] || (l0.mealSkip || {})[i] !== undefined) return;
      if (k < TODAY || (at != null && at + MEAL_GRACE <= nowM)) { mutLog(k).mealSkip[i] = "auto"; changed = true; }
    });
  });
  return changed;
}
const allExercises = () => WEEK.map(d => workoutFor(d)).filter(Boolean).flatMap(w => w.exercises);
const findEx = name => allExercises().find(e => e.name === name);

// ---------- formatting ----------
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDate = k => L.parseKey(k).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
const shortDate = k => L.parseKey(k).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const num = v => (v === "" || v == null || isNaN(Number(v)) ? null : Number(v));
const r1 = v => Math.round(v * 10) / 10;

/** Rolling plan: block 1, 2, 3… of 12 weeks each, continuing forever. */
/** Deloads you chose (from the recovery check-in) replace the next planned deload within 3 weeks. */
function weekInfo(k) {
  const b = L.blockInfo(S.start, k), mine = (S.active && S.profiles[S.active] && S.profiles[S.active].deloads) || [], mon = weekStartOf(k);
  let ph = L.blockPhase(b.block, b.week);
  if (mine.includes(mon)) ph = "deload";
  else if (ph === "deload" && mine.some(d => d < mon && d >= L.addDays(mon, -21))) ph = "normal";
  const label = b.abs === 0 ? `Plan starts ${fmtDate(S.start)}` : b.block === 1 ? `Week ${b.week} of 12` : `Block ${b.block} · Week ${b.week} of 12`;
  return { w: b.abs, block: b.block, week: b.week, ph, label, phLabel: b.abs ? { ramp: "Ramp-in", deload: "Deload", normal: "Training" }[ph] : "" };
}

// ---------- derived data ----------
/** Sets of one exercise on one day, read only (works for old display names too, via the stable id). */
const setsOf = (k, exName) => Data.setsOn(D(), k, exName);
/** The editable sets array for an exercise on a day. Creates the log, the array and the name registry as needed. */
function mutSets(k, exName) {
  const l = mutLog(k), id = Data.exId(exName);
  D().exNames = D().exNames || {};
  if (!D().exNames[id]) D().exNames[id] = exName;
  return (l.workout.sets[id] = l.workout.sets[id] || []);
}
/** Exercises logged on a day: [{ id, name, sets }]. */
const loggedEx = k => Data.loggedOn(D(), k);
const exHistory = (exName, beforeKey, prof) => Data.history(prof || D(), exName, beforeKey);
const buildUp = name => !!(D().buildup || {})[name];
const canBuildUp = ex => ex.unit !== "sec" && ex.kind !== "assist" && !(ex.start == null && ex.kind === "bw");
/** Today's target for an exercise: one weight, or per-set weights when ramp-up sets are on for it. */
function suggestFor(ex, k, ph) {
  const ramp = buildUp(ex.name) && canBuildUp(ex), hist = exHistory(ex.name, k);
  let sug = Coach.returnAfterBreak(L.suggestWeight(ex, hist, ph, { ramp }), ex, hist, k, ph);
  if (!sug.brk) sug = Coach.effortAdjust(sug, ex, hist, ph);
  const reset = (D().liftReset || {})[Data.exId(ex.name)], last = hist[hist.length - 1];
  if (reset && (!last || last.date < reset)) sug = Coach.resetWeight(sug, ex);
  return { ...sug, sets: ramp && sug.weight != null ? L.rampWeights(sug.weight, setsN(ex, ph), ex) : null };
}
const setW = (sug, s) => (sug.sets ? sug.sets[Math.min(s, sug.sets.length - 1)] : sug.weight);
const sugKg = (sug, ex) => `${sug.sets ? sug.sets.join(" → ") : sug.weight} kg${ex.perHand ? " each" : ""}`;
const buildUpChip = (ex, focus) => (canBuildUp(ex) && ex.n > 1 ? `<button class="chip ${buildUp(ex.name) ? "sel" : ""}" data-act="buildUp" data-ex="${esc(ex.name)}"${focus ? ' data-focus="1"' : ""}>📈 Ramp-up sets${buildUp(ex.name) ? " ✓" : ""}</button>` : "");
const setWarn = (ex, chk, w, r) => (chk.kind === "r" ? `${r} reps for ${ex.name} looks like a typo. Log it anyway?` : `${w} kg is far above your usual ${chk.ref} kg for ${ex.name}. Log it anyway?`);
function scoreFor(k) { const l = D().logs[k]; return l ? L.dailyScore(dayPlan(k), l, targets()).score : null; }
function weights() { const logs = D().logs; return Object.keys(logs).sort().filter(k => logs[k].weight > 0).map(k => ({ date: k, value: logs[k].weight })); }
function series(field) { const logs = D().logs; return Object.keys(logs).sort().filter(k => logs[k][field] > 0).map(k => ({ date: k, value: logs[k][field] })); }
function latest(field) { const s = series(field); return s.length ? s[s.length - 1] : null; }
/** Today counts toward the streak only once it reaches 70%. */
function streakInfo(k) { return L.streakSoft(scoreFor, (scoreFor(k) || 0) >= 70 ? k : L.addDays(k, -1)); }
function streakNow(k) { return streakInfo(k).days; }
function allPRs() {
  const byEx = {}, by = Data.byExercise(D());
  Object.keys(by).forEach(id => { byEx[Data.nameOf(D(), id)] = by[id]; });
  return L.findPRs(byEx).sort((a, b) => (a.date < b.date ? 1 : -1));
}
function currentAdvice(k) { return L.checkinAdvice(L.weeklyRate(weights(), k), P().advice); }

// ---------- charts ----------
function lineChart({ series: ser, from, to, height = 190, hlines = [] }) {
  if (!ser.some(s => s.points.length)) return `<div class="mut small">No data yet. Start logging and your chart appears here.</div>`;
  const vals = ser.flatMap(s => s.points.map(p => p.value)).concat(hlines.map(h => h.value));
  const W = 600, H = height, pl = 38, pr = 10, pt = 10, pb = 22, span = Math.max(L.daysBetween(from, to), 1);
  let mn = Math.min(...vals), mx = Math.max(...vals);
  if (mn === mx) { mn -= 1; mx += 1; }
  const pad = (mx - mn) * 0.1; mn -= pad; mx += pad;
  const x = k => pl + (L.daysBetween(from, k) / span) * (W - pl - pr), y = v => pt + (1 - (v - mn) / (mx - mn)) * (H - pt - pb);
  let g = "";
  for (let i = 0; i <= 3; i++) { const v = mn + (mx - mn) * i / 3, yy = y(v); g += `<line class="gl" x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}"/><text x="${pl - 4}" y="${yy + 3}" text-anchor="end">${v.toFixed(mx - mn < 10 ? 1 : 0)}</text>`; }
  [from, L.addDays(from, Math.round(span / 2)), to].forEach((k, i) => g += `<text x="${x(k)}" y="${H - 6}" text-anchor="${["start", "middle", "end"][i]}">${shortDate(k)}</text>`);
  hlines.forEach(h => g += `<line x1="${pl}" x2="${W - pr}" y1="${y(h.value)}" y2="${y(h.value)}" stroke="${h.color}" stroke-dasharray="5 4"/><text x="${W - pr}" y="${y(h.value) - 4}" text-anchor="end" style="fill:${h.color}">${esc(h.label)}</text>`);
  ser.forEach(s => {
    const pts = s.points.filter(p => p.date >= from && p.date <= to);
    if (s.line !== false && pts.length > 1) g += `<path d="${pts.map((p, i) => `${i ? "L" : "M"}${x(p.date).toFixed(1)} ${y(p.value).toFixed(1)}`).join(" ")}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.5}" ${s.dash ? `stroke-dasharray="${s.dash}"` : ""}/>`;
    if (s.dots) pts.forEach(p => g += `<circle cx="${x(p.date)}" cy="${y(p.value)}" r="3" fill="${s.color}"/>`);
  });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img">${g}</svg>`;
}
function barChart({ items, band, height = 170, color = "#f59f00" }) {
  const W = 600, H = height, pl = 38, pr = 8, pt = 10, pb = 22;
  const mx = Math.max(...items.map(i => i.value || 0), band ? band[1] * 1.1 : 0, 1), bw = (W - pl - pr) / items.length, y = v => pt + (1 - v / mx) * (H - pt - pb);
  let g = band ? `<rect class="band" x="${pl}" width="${W - pl - pr}" y="${y(band[1])}" height="${y(band[0]) - y(band[1])}"/><text x="${pl - 4}" y="${y(band[1]) + 3}" text-anchor="end">${band[1]}</text><text x="${pl - 4}" y="${y(band[0]) + 3}" text-anchor="end">${band[0]}</text>` : "";
  items.forEach((it, i) => {
    const v = it.value || 0, ok = band ? v >= band[0] && v <= band[1] * (band[2] || 1) : true;
    if (v) g += `<rect x="${pl + i * bw + bw * 0.18}" width="${bw * 0.64}" y="${y(v)}" height="${H - pb - y(v)}" rx="3" fill="${ok ? "#12b886" : color}"/>`;
    if (i % 2 === 0 || items.length <= 8) g += `<text x="${pl + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle">${esc(it.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img">${g}</svg>`;
}
function ring(p) {
  const r = 32, c = 2 * Math.PI * r, col = p >= 80 ? "#12b886" : p >= 50 ? "#f59f00" : "#f03e3e";
  return `<svg class="ring" viewBox="0 0 78 78"><circle class="trk" cx="39" cy="39" r="${r}" fill="none" stroke-width="9"/>`
    + `<circle cx="39" cy="39" r="${r}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(c * p / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 39 39)"/>`
    + `<text class="lbl" x="39" y="45" text-anchor="middle" style="font-size:18px;font-weight:800">${p}%</text></svg>`;
}
const bar = (v, target, o = {}) => `<div class="bar"><i class="${o.over && v > o.over ? (v > o.over * 1.2 ? "over bad" : "over") : v >= (o.okAt || target) ? "ok" : ""}" style="width:${Math.min(100, (v / target) * 100)}%"></i></div>`;
const kpi = (k, v, s) => `<div class="kpi"><div class="k">${k}</div><div class="v">${v}</div>${s ? `<div class="s">${s}</div>` : ""}</div>`;
/** Collapsible card; open/closed is remembered in UI.open[id]. */
const acc = (id, title, body, hint = "") => `<details class="card acc" data-acc="${id}"${UI.open[id] ? " open" : ""}><summary><span>${title}</span>${hint ? `<i>${hint}</i>` : ""}</summary><div class="accb">${body}</div></details>`;
/** A collapsible section that groups several cards, so long pages open short. */
const sect = (id, title, hint, body, dflt = false) => { if (UI.open[id] === undefined) UI.open[id] = dflt; return `<details class="card acc sect" data-acc="${id}"${UI.open[id] ? " open" : ""}><summary><span>${title}</span>${hint ? `<i>${hint}</i>` : ""}</summary><div class="accb">${body}</div></details>`; };
/** "pr" (new estimated max), "soft" (heaviest yet / most reps at a weight) or "" for a set against earlier sessions. */
const prLevel = (set, hist) => { const n = Coach.prNote(set, hist); return n ? n.level : ""; };
const prIcon = (on, pr) => (pr === "pr" ? "🏆" : pr === "soft" ? "⭐" : on ? "✓" : "");
/** Confetti and a big toast for a new estimated max; a quiet star toast for a smaller record. */
function prCelebrate(name, set, hist) {
  const n = Coach.prNote(set, hist);
  if (!n) return;
  if (n.level === "pr") { confetti(); toast(`🏆 New PR! ${name}: ${set.w} kg × ${set.r}`); } else toast(`⭐ ${name}: ${n.text}`);
}
const chk = (on, pr) => `<span class="chk ${on ? "on" : ""} ${pr === "pr" ? "pr" : pr === "soft" ? "soft" : ""}">${prIcon(on, pr)}</span>`;

// ---------- theme, sound, feedback ----------
function applyTheme() {
  const t = S.settings.theme, dark = t === "dark" || (t === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  const st = LOOKS.some(x => x.id === S.settings.style) ? S.settings.style : "aurora";
  document.documentElement.dataset.theme = dark ? "dark" : "light"; document.documentElement.dataset.style = st;
  document.querySelector('meta[name="theme-color"]').content = (LOOKS.find(x => x.id === st).bar)[dark ? 1 : 0];
}
const LOOKS = [{ id: "aurora", name: "Aurora", sub: "Vivid indigo", sw: ["#4f46e5", "#7c3aed", "#c026d3"], bar: ["#4338ca", "#1e1b4b"] },
  { id: "pearl", name: "Pearl", sub: "Ivory & teal", sw: ["#f6f3ee", "#0f766e", "#c9a25c"], bar: ["#12403b", "#0d2623"] },
  { id: "obsidian", name: "Obsidian", sub: "Black & silver", sw: ["#0b0c10", "#9aa4ff", "#f2f3f5"], bar: ["#0f1115", "#000000"] }];
/** The current accent colour, for charts (SVG strokes can't read CSS variables reliably). */
const accent = () => getComputedStyle(document.documentElement).getPropertyValue("--pri").trim() || "#5b4bf5";
let audio = null;
function ensureAudio() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === "suspended") audio.resume(); } catch (e) { audio = null; } }
function beep() {
  if (!S.settings.sound || !audio) return;
  [0, 0.35, 0.7].forEach(t => {
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + t;
    o.frequency.value = 880; o.connect(g); g.connect(audio.destination);
    g.gain.setValueAtTime(0.3, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.25); o.start(at); o.stop(at + 0.26);
  });
}
function toast(msg, undo, ms) {
  document.querySelectorAll(".toast").forEach(x => x.remove());
  const t = document.createElement("div"); t.className = "toast" + (undo ? " u" : ""); t.setAttribute("role", "status"); t.append(msg); if (typeof iconify === "function") iconify(t);
  if (undo) { const b = document.createElement("button"); b.className = "tundo"; b.textContent = "Undo"; b.onclick = () => { t.remove(); undo(); }; t.append(b); }
  document.body.appendChild(t); setTimeout(() => t.remove(), ms || (undo ? 4500 : 2200));
}
/** Runs a change to one day's log, re-renders, and offers Undo (restores that day's log as it was). */
function undoable(k, msg, change) {
  const snap = JSON.stringify(D().logs[k] || null);
  change(); save(); render();
  toast(msg, () => { if (snap === "null") delete D().logs[k]; else D().logs[k] = JSON.parse(snap); save(); render(); });
}
function confetti() {
  const em = ["🎉", "🏆", "💪", "⭐", "🔥"];
  for (let i = 0; i < 26; i++) {
    const s = document.createElement("span"); s.className = "confetti"; s.textContent = em[i % em.length];
    s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * 0.4 + "s";
    document.body.appendChild(s); setTimeout(() => s.remove(), 2200);
  }
}

// ---------- rest timer (keeps the screen awake while counting) ----------
let timer = null, timerTick = null, wakeLock = null;
async function requestWake() { try { if ("wakeLock" in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request("screen"); } catch (e) { wakeLock = null; } }
function releaseWake() { try { if (wakeLock) wakeLock.release(); } catch (e) { /* already released */ } wakeLock = null; }
function startTimer(sec, label) { ensureAudio(); timer = { end: Date.now() + sec * 1000, total: sec, label }; if (!timerTick) timerTick = setInterval(updateTimer, 250); requestWake(); updateTimer(true); }
function stopTimer() { timer = null; clearInterval(timerTick); timerTick = null; document.getElementById("timer").innerHTML = ""; releaseWake(); }
function updateTimer(rebuild) {
  const el = document.getElementById("timer");
  if (!timer) { el.innerHTML = ""; return; }
  if (rebuild || !el.firstChild) el.innerHTML = `<div class="tbar"><div><div class="tiny">Rest · <span class="tl"></span></div><b class="tt"></b></div>
    <div class="row"><button data-act="tAdj" data-d="-15">−15s</button><button data-act="tAdj" data-d="15">+15s</button><button data-act="tStop">✕</button></div><i></i></div>`;
  const left = Math.max(0, Math.round((timer.end - Date.now()) / 1000));
  el.querySelector(".tl").textContent = timer.label;
  el.querySelector(".tt").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  el.querySelector("i").style.width = `${(100 * left) / timer.total}%`;
  if (left === 0) { beep(); if (navigator.vibrate) navigator.vibrate([300, 120, 300]); toast("Rest over: next set 💪"); stopTimer(); }
}

// ---------- plates ----------
function barFor(ex) { if (/EZ/i.test(ex.name)) return S.settings.ezBar; if (/leg press/i.test(ex.name)) return 0; return S.settings.bar; }
function platesText(ex, w) {
  if (w == null || !(ex.kind === "bb" || /leg press/i.test(ex.name))) return "";
  const b = barFor(ex), r = L.platesPerSide(w, b);
  if (r.underBar) return `Lighter than the bar (${b} kg)`;
  if (!r.perSide.length) return b ? `Empty bar (${b} kg)` : "";
  return `Each side: ${r.perSide.join(" + ")} kg${b ? ` · bar ${b} kg` : " · sled not counted"}${/smith/i.test(ex.name) ? " · Smith bars vary" : ""}${r.remainder ? ` · ${r.remainder} kg short` : ""}`;
}

// ---------- progress photos (IndexedDB, stays on this phone) ----------
const PDB = {
  db: null,
  open() { return this.db ? Promise.resolve(this.db) : new Promise((res, rej) => { const r = indexedDB.open("fitplan_photos", 1); r.onupgradeneeded = () => r.result.createObjectStore("photos", { keyPath: "id" }); r.onsuccess = () => { this.db = r.result; res(r.result); }; r.onerror = () => rej(r.error); }); },
  run(mode, fn) { return this.open().then(db => new Promise((res, rej) => { const q = fn(db.transaction("photos", mode).objectStore("photos")); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); })); },
  put(p) { return this.run("readwrite", st => st.put(p)); },
  all() { return this.run("readonly", st => st.getAll()); },
  del(id) { return this.run("readwrite", st => st.delete(id)); },
};
function resizeImage(file, max = 1000, quality = 0.82) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); c.toBlob(b => (b ? res(b) : rej(new Error("Could not read image"))), "image/jpeg", quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("Could not read image")); };
    img.src = url;
  });
}

// ---------- reminders + calendar ----------
/** Water reminders: slots from "from" to "to" every N hours; slot i expects (i+1)/n of the day's target by then. */
const waterCfg = () => Object.assign({ on: true, from: "08:00", to: "21:00", every: 2 }, D().waterRem || {});
function waterSlots(t) {
  const c = waterCfg(), a = L.minutesOf(c.from), b = L.minutesOf(c.to), step = Math.max(30, Math.round(Number(c.every) * 60));
  if (!c.on || a == null || b == null || b < a) return [];
  const n = Math.floor((b - a) / step) + 1;
  return Array.from({ length: n }, (_, i) => { const min = a + i * step; return { min, time: `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`, target: r1(t.water * (i + 1) / n), last: i === n - 1 }; });
}
function reminderItems(k) {
  const dp = dayPlan(k), l = getLog(k), t = targets(), water = l.water || 0, steps = l.steps || 0;
  const items = [{ time: "08:00", title: "Morning weigh-in", detail: "after the toilet, before food", done: !!l.weight, kind: "weigh" }];
  // Water checkpoints spread the day's target; step checkpoints match the plan's walks.
  waterSlots(t).forEach(s => items.push({ time: s.time, title: `💧 Water: ${s.target} L by now`, detail: `you're at ${r1(water)} L`, done: water >= s.target - 0.01, kind: "water" }));
  items.push({ time: "13:45", title: "🚶 10-min walk after lunch", detail: `aim for ${Math.round(t.steps * 0.4).toLocaleString("en-IN")}+ steps by now`, done: steps >= t.steps * 0.4, kind: "steps" });
  items.push({ time: "20:00", title: "🚶 15–20 min walk after dinner", detail: `aim for ${Math.round(t.steps * 0.7).toLocaleString("en-IN")}+ steps by now`, done: steps >= t.steps * 0.7, kind: "steps" });
  items.push({ time: "23:40", title: "📲 Log today's steps", detail: "📋 Paste from your Health shortcut", done: steps > 0, kind: "steps" });
  nightJobs(k).forEach((job, i) => items.push({ time: nightTime(k), title: `🌙 ${job}`, detail: "night-before prep for tomorrow", done: !!(l.night || {})[i], kind: "night", i }));
  const ps = prepToday(k);
  if (ps) items.push({ time: "10:30", title: `🧑‍🍳 Prep day: ${ps.tasks.length} batch jobs (~${ps.minutes} min)`, detail: `covers ${ps.covers.join(", ")}`, done: ps.tasks.every(t => prepState().done[`${ps.day}:${t.key}`]), kind: "prep" });
  dp.meals.forEach((m, i) => {
    if (!(m.kcal || m.protein || m.supp)) return;
    const supps = L.supplementItems({ meals: [m] }).filter(s => !/opt\./i.test(s.label));
    if (mealQuiet(m) && !supps.length) return;
    const done = (!(m.kcal || m.protein) || !!l.meals[i] || mealSkipped(l, i) || mealQuiet(m)) && supps.every(s => l.supps[s.key]);
    items.push({ time: m.time, title: m.meal, detail: m.supp, done, kind: "meal", i });
  });
  return items;
}
function reminderEvents() {
  const BY = { Mon: "MO", Tue: "TU", Wed: "WE", Thu: "TH", Fri: "FR", Sat: "SA", Sun: "SU" }, base = [S.start, TODAY].sort()[1], groups = {};
  const firstOn = days => { let d = base; for (let i = 0; i < 7; i++) { if (days.includes(L.weekdayKey(d))) return d; d = L.addDays(d, 1); } return base; };
  let d3Time = "19:30";
  WEEK.forEach((wd, wi) => dayPlanFor(wd).meals.forEach((m0, i) => {
    const m = ((D().mealTimes || {})[wd] || {})[i] ? { ...m0, time: D().mealTimes[wd][i] } : m0;
    if (!(m.kcal || m.protein || m.supp)) return;
    if (/Vitamin D3/i.test(m.supp || "")) d3Time = m.time;
    const supp = (m.supp || "").split(" · ").filter(s => s && !/Vitamin D3/i.test(s)).join(" · ");
    const title = `${m.meal}${supp ? ` · 💊 ${supp}` : ""}`, day = L.minutesOf(m.time) >= 1440 ? WEEK[(wi + 1) % 7] : wd, key = `${m.time}|${title}`;
    (groups[key] = groups[key] || { time: m.time, title, desc: m.desc, days: [] }).days.push(day);
  }));
  const ev = Object.values(groups).map(g => ({ title: g.title, desc: g.desc, time: g.time, startKey: firstOn(g.days), rrule: `FREQ=WEEKLY;BYDAY=${g.days.map(x => BY[x]).join(",")}` }));
  if (wrapCfg().on) ev.push({ title: "🌙 Close the day in Gritlab: protein, steps, plan tomorrow", time: wrapCfg().at, startKey: base, rrule: "FREQ=DAILY" });
  ev.push({ title: "⚖️ Weigh in (after toilet, before food)", time: "08:00", startKey: base, rrule: "FREQ=DAILY" });
  ["10:00", "12:00", "14:00", "16:00", "18:00", "20:30"].forEach(t => ev.push({ title: "💧 Drink a glass of water (~500 ml)", time: t, startKey: base, rrule: "FREQ=DAILY" }));
  ev.push({ title: "🚶 10-min walk after lunch", time: "13:45", startKey: base, rrule: "FREQ=DAILY" });
  ev.push({ title: "🚶 15–20 min walk together after dinner", time: "20:00", startKey: base, rrule: "FREQ=DAILY" });
  ev.push({ title: "👟 Step check: are you near your target? Walk during calls", time: "17:30", startKey: base, rrule: "FREQ=DAILY" });
  ev.push({ title: "📲 Log today's steps in Gritlab (run the Health shortcut, then Paste)", time: "23:40", startKey: base, rrule: "FREQ=DAILY" });
  const prepDay = WEEK.find(d => !workoutFor(d)) || "Sun"; // first rest day
  const nightly = prepPlan().nightly, dinnerAt = wd => { const d = dayPlanFor(wd).meals.find(m => /Dinner/.test(m.meal)); return d ? Sched.fmt(Sched.toMin(d.time) + 30) : "20:30"; };
  Object.entries(nightly).forEach(([wd, jobs]) => jobs.forEach(job => ev.push({ title: `🌙 ${job}`, time: dinnerAt(wd), startKey: firstOn([wd]), rrule: `FREQ=WEEKLY;BYDAY=${BY[wd]}` })));
  prepPlan().sessions.filter(s => s.tasks.length).forEach(s => ev.push({ title: `🧑‍🍳 Meal prep: ${s.tasks.length} batch jobs (~${s.minutes} min). Open Gritlab → Food → Meal prep`, time: "10:30", startKey: firstOn([s.day]), rrule: `FREQ=WEEKLY;BYDAY=${BY[s.day]}` }));
  ev.push({ title: "🛒 Weekly shop + food prep + fill pill organiser", time: "11:00", startKey: firstOn([prepDay]), rrule: `FREQ=WEEKLY;BYDAY=${BY[prepDay]}` });
  ev.push({ title: "📏 Measure waist & neck + progress photos", time: "08:05", startKey: firstOn(["Sun"]), rrule: "FREQ=WEEKLY;BYDAY=SU" });
  ev.push({ title: "💾 Save your Gritlab backup to your phone (Profile → Data & backups)", time: "10:00", startKey: firstOn(["Sun"]), rrule: "FREQ=WEEKLY;BYDAY=SU" });
  const sun = firstOn(["Sun"]);
  ev.push({ title: "💊 Vitamin D3 60K (weekly course) with dinner", time: d3Time, startKey: sun, rrule: "FREQ=WEEKLY;BYDAY=SU;COUNT=8" });
  let m = L.addDays(sun, 56); while (L.weekdayKey(m) !== "Sun" || Number(m.slice(8)) > 7) m = L.addDays(m, 1);
  ev.push({ title: "💊 Vitamin D3 60K (monthly) with dinner · retest vitamin D", time: d3Time, startKey: m, rrule: "FREQ=MONTHLY;BYDAY=1SU;COUNT=10" });
  return ev;
}
/** First whole number in a text, e.g. "8,423 steps" → 8423. Returns null if it isn't a believable step count. */
function parseSteps(text) {
  const m = String(text || "").replace(/[,\s]/g, "").match(/\d+/);
  const n = m ? Number(m[0]) : NaN;
  return n > 0 && n < 100000 ? n : null;
}
function setSteps(k, n) { mutLog(k).steps = n; save(); }
function download(name, text, type) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

// ---------- weekly report ----------
function reportData() {
  const end = UI.viewDate, start = L.addDays(end, -6), t = targets(), days = [];
  for (let i = 0; i < 7; i++) {
    const k = L.addDays(start, i), l = D().logs[k], sc = l ? L.dailyScore(dayPlan(k), l, t) : null;
    days.push({ logged: !!l, score: sc ? sc.score : 0, kcal: sc ? sc.totals.kcal : 0, protein: sc ? sc.totals.protein : 0, steps: (l && l.steps) || 0,
      sleep: (l && l.sleep) || 0, workoutPlanned: !!workoutOn(k), workoutDone: !!(l && l.workout && l.workout.done) });
  }
  const ma = L.movingAverage(weights()), at = k => { const c = ma.filter(x => x.date <= k); return c.length ? c[c.length - 1].value : null; };
  return ({ name: S.active, weekLabel: weekInfo(end).label, rangeLabel: `${shortDate(start)} – ${shortDate(end)}`, days,
    weightNow: at(end), weightPrev: at(L.addDays(end, -7)), targets: t, streak: streakNow(end),
    prs: allPRs().filter(p => p.date >= start && p.date <= end), advice: currentAdvice(end).text, saves: streakInfo(end).saves });
}
function reportText() { return L.weeklyReport(reportData());
}
