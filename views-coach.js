/* Gritlab (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Coach UI: the Today coaching card, time-box chips, plateau note, ranked swaps and the calorie-confidence line. Logic lives in coach.js. */
const FOOD_NAMES = new Set((window.FOODS || []).map(f => f.name));
const coachFb = () => (D().coachFeedback = D().coachFeedback || []);
const avgOf = a => a.reduce((x, y) => x + y, 0) / a.length;

/** Everything the Context Engine reads, gathered from the person's logs. */
function coachSnapshot(k) {
  const d = D(), logs = d.logs, wo = woBase(k), l = getLog(k), t = targets();
  const back = n => Array.from({ length: n }, (_, i) => L.addDays(k, -i));
  const sleeps = back(5).map(x => (logs[x] || {}).sleep).filter(v => v > 0).slice(0, 3);
  const eaten = back(8).slice(1).filter(x => logs[x] && L.dayTotals(dayPlan(x), logs[x]).kcal > 0).slice(0, 5);
  const trained = x => { const w = (logs[x] || {}).workout; return !!w && (w.done || Object.values(w.sets || {}).some(a => (a || []).some(s => s && s.r > 0))); };
  const lastTrain = Object.keys(logs).sort().filter(x => x < k && trained(x)).pop();
  const plateaus = !wo ? [] : wo.exercises.filter(ex => ex.slot != null).map(ex => {
    const p = Coach.plateau(exHistory(ex.name, k), { today: k, skip: x => weekInfo(x).ph === "deload" });
    return p.stalled ? { id: Data.exId(ex.name), name: ex.name, sessions: p.sessions, days: p.days, day: UI.trainDay || sourceWd(k) || L.weekdayKey(k), slot: ex.slot } : null;
  }).filter(Boolean);
  return { today: k, hasWorkout: !!wo && !l.workout.done && !sessionStarted(k), workoutMin: wo ? Coach.fitToTime(wo.exercises, 0, { ph: dayPhase(k) }).full : 0,
    sleepAvg: sleeps.length >= 2 ? avgOf(sleeps) : null, readiness: Recovery.readiness(l.recovery), timebox: timeboxOf(k) || null,
    proteinShort: eaten.length >= 3 ? { days: eaten.filter(x => L.dayTotals(dayPlan(x), logs[x]).protein < t.proteinMin).length, of: eaten.length } : null,
    trainedThisWeek: back(7).filter(trained).length, plateaus, breakDays: lastTrain ? L.daysBetween(lastTrain, k) : 0, feedback: coachFb() };
}
const coachArgs = o => esc(JSON.stringify(o || {}));
const coachBtn = (rec, which, cls) => { const a = rec[which]; return a ? `<button class="btn ${cls} sm" data-act="coachDo" data-do="${a.act}" data-args="${coachArgs(a.data)}" data-key="${esc(rec.key)}" data-kind="${rec.kind}" data-state="${which === "accept" ? "accepted" : "edited"}">${esc(a.label)}</button>` : ""; };
/** Up to 3 explainable suggestions for today. Each can be accepted, edited, rejected ("not for me") or put off. Nothing changes until a button is tapped. */
function coachCard(k) {
  if (k !== TODAY) return "";
  const recs = Coach.context(coachSnapshot(k));
  if (!recs.length) return "";
  return `<div class="card coach"><h2>🧭 Today's coaching</h2>${recs.map(r => `<div class="crec"><b>${esc(r.title)}</b>
    <ul class="small mut crwhy">${r.why.map(w => `<li>${esc(w.charAt(0).toUpperCase() + w.slice(1))}</li>`).join("")}</ul>
    <div class="row wrap" style="gap:6px">${coachBtn(r, "accept", "okb")}${coachBtn(r, "alt", "sec")}<button class="chip" data-act="coachFb" data-key="${esc(r.key)}" data-kind="${r.kind}" data-state="dismissed">Later</button><button class="chip" data-act="coachFb" data-key="${esc(r.key)}" data-kind="${r.kind}" data-state="rejected">Not for me</button></div></div>`).join("")}
    <div class="tiny mut">Based on your own logs. Rules, not guesses, and you decide.</div></div>`;
}
const coachRecord = (el, state) => { D().coachFeedback = Coach.record(coachFb(), { key: el.dataset.key, kind: el.dataset.kind }, state || el.dataset.state, TODAY); };

/** "I only have N minutes" chips for the day's session, and what was trimmed. */
function timeboxRow(k, wo) {
  if (isFuture(k) || getLog(k).workout.done || sessionStarted(k)) return "";
  const tb = timeboxOf(k), full = Coach.fitToTime(woBase(k).exercises, 0, { ph: dayPhase(k) }).full, opts = [...new Set([30, 45, 60].filter(m => m < full - 4).concat(tb ? [tb] : []))].sort((a, b) => a - b), fit = wo.fit;
  const chip = (v, label) => `<button class="chip ${(tb || 0) === v ? "sel" : ""}" data-act="timebox" data-v="${v}">${label}</button>`;
  return `<div class="tbox"><div class="tiny mut">⏱ SHORT ON TIME?</div><div class="chips">${chip(0, `Full · ~${full} min`)}${opts.map(m => chip(m, `${m} min`)).join("")}</div>
    ${fit && fit.trimmed ? `<div class="tiny">Trimmed to about <b>${fit.minutes} min</b>: fewer sets on the later exercises${fit.dropped.length ? `, skipping ${esc(fit.dropped.join(", "))}` : ""}. Your plan is unchanged.${fit.fits ? "" : ` Even the first lift alone takes about ${fit.minutes} min.`}</div>` : ""}</div>`;
}

/** Shown on an exercise that has not improved for 3+ sessions: why, and two ways forward. */
function plateauNote(ex, hist, k) {
  if (isFuture(k) || ex.slot == null) return "";
  const p = Coach.plateau(hist, { today: k, skip: x => weekInfo(x).ph === "deload" });
  if (!p.stalled) return "";
  const id = Data.exId(ex.name), key = `plateau:${id}`, day = UI.trainDay || sourceWd(k) || L.weekdayKey(k), fb = coachFb();
  if (Coach.quiet(fb, key, TODAY) && fb.some(f => f.key === key && f.state === "rejected")) return "";
  return `<div class="note plat">📉 <b>No progress in ${p.sessions} sessions (${p.days} days).</b> Best was ${p.best}${p.slipping ? `, now ${p.latest}` : ""} (estimated max).
    <div class="row wrap" style="gap:6px;margin-top:6px"><button class="chip" data-act="coachDo" data-do="coachSwap" data-args="${coachArgs({ day, slot: ex.slot })}" data-key="${esc(key)}" data-kind="plateau" data-state="accepted">⇄ See better swaps</button>
    <button class="chip" data-act="coachDo" data-do="coachReset" data-args="${coachArgs({ name: ex.name })}" data-key="${esc(key)}" data-kind="plateau" data-state="edited">Reset 10% lighter</button>
    <button class="chip" data-act="coachFb" data-key="${esc(key)}" data-kind="plateau" data-state="rejected">Not for me</button></div></div>`;
}

/** Ranked like-for-like replacements, shown at the top of the swap picker. */
function swapPicks() {
  const c = UI.lib || {};
  if (c.mode !== "swap" || c.q || c.equip) return "";
  const base = PLAN[S.active].workouts[c.day].exercises[c.slot], wo = woBase(UI.viewDate);
  const picks = Coach.rankSwaps({ name: base.name, map: L.resolveMuscles(base.name, base), kind: base.kind }, libExercises(), { exclude: (wo ? wo.exercises : []).map(e => e.name), limit: 5 });
  if (!picks.length) return "";
  return `<div class="tiny mut" style="margin:8px 0 4px">BEST SWAPS FOR ${esc(base.name.toUpperCase())}</div>` + picks.map(p => `<div class="libitem" data-act="libOpen" data-id="${esc(p.c.id)}">
    <img src="${p.c.anim[0]}" loading="lazy" alt=""><div class="body"><b>${esc(p.c.name)}</b><div class="tiny mut">${esc(p.reasons.join(" · "))}</div></div><span class="mut">›</span></div>`).join("") + `<div class="tiny mut" style="margin:8px 0 4px">ALL EXERCISES</div>`;
}

/** One line under the calorie bar: how sure we are of the day's calories, from where each number came from. */
function nutriConfidence(k) {
  if (isFuture(k)) return "";
  const dp = dayPlan(k), l = getLog(k), items = [];
  dp.meals.forEach((m, i) => { if (l.meals && l.meals[i]) items.push({ kcal: m.kcal, src: Coach.srcOf({ name: `${m.meal} ${m.desc || ""}`, src: m.src }, true) }); });
  (l.extra || []).forEach(x => items.push({ kcal: x.kcal, src: Coach.srcOf(x, FOOD_NAMES.has(String(x.name || "").replace(/ ×[\d.]+$/, ""))) }));
  const c = Coach.confidence(items);
  return c.level === "none" ? "" : `<div class="tiny mut conf ${c.level}">${esc(c.text)}. Estimates, not measurements.</div>`;
}
