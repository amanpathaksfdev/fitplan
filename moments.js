/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Engagement logic: day wrap-up, "on this day" memories, the one-tweak weekly review and the couple goal. Pure, no DOM. */
(function (root) {
  const AGOS = [[365, "a year ago"], [180, "6 months ago"], [90, "3 months ago"], [60, "2 months ago"], [30, "a month ago"], [14, "2 weeks ago"]];
  const diff = (a, b) => Math.round((Date.parse(a + "T00:00:00Z") - Date.parse(b + "T00:00:00Z")) / 864e5);
  const kfmt = n => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(Math.round(n)));

  /** Weight now versus about N days ago, for the longest gap that has a reading. */
  function weightMemory(weights, today) {
    if (!weights.length) return null;
    const now = weights[weights.length - 1];
    if (diff(today, now.date) > 7) return null;
    for (const [ago, label] of AGOS) {
      const tol = ago >= 60 ? 5 : 3;
      const past = weights.filter(w => Math.abs(diff(today, w.date) - ago) <= tol).sort((a, b) => Math.abs(diff(today, a.date) - ago) - Math.abs(diff(today, b.date) - ago))[0];
      if (past && Math.abs(now.value - past.value) >= 0.5) return { kind: "weight", ago, label, from: past.value, to: now.value, delta: Math.round((now.value - past.value) * 10) / 10 };
    }
    return null;
  }
  /** Heaviest set per exercise then versus now. bests: [{date, ex, w}]. */
  function liftMemory(bests, today) {
    const cur = {};
    bests.filter(b => diff(today, b.date) <= 14 && diff(today, b.date) >= 0).forEach(b => { if (!cur[b.ex] || b.w > cur[b.ex]) cur[b.ex] = b.w; });
    for (const [ago, label] of AGOS) {
      const cand = [];
      Object.entries(cur).forEach(([ex, now]) => {
        const past = Math.max(0, ...bests.filter(b => b.ex === ex && Math.abs(diff(today, b.date) - ago) <= 7).map(b => b.w));
        if (past > 0 && now - past >= 2.5 && now >= past * 1.05) cand.push({ kind: "lift", ago, label, ex, from: past, to: now, pct: now / past });
      });
      if (cand.length) return cand.sort((a, b) => b.pct - a.pct)[0];
    }
    return null;
  }
  const memory = (weights, bests, today) => liftMemory(bests, today) || weightMemory(weights, today);

  /** One line for the end of the day plus what is still open. */
  function dayWin(c) {
    const done = [], open = [];
    if (c.protein >= c.proteinMin) done.push("protein hit"); else open.push(`${Math.ceil(c.proteinMin - c.protein)} g protein left`);
    if (c.steps >= c.stepsTarget) done.push(`${kfmt(c.steps)} steps`); else open.push(`${kfmt(c.stepsTarget - c.steps)} steps to go`);
    if (c.water >= c.waterTarget - 0.1) done.push("water done"); else open.push(`${(c.waterTarget - c.water).toFixed(1)} L water left`);
    if (c.workoutPlanned) { if (c.workoutDone) done.push("workout done"); else open.push("workout still open"); }
    return { done, open, line: done.length ? `Today: ${done.join(" · ")}` : "Today so far: nothing hit yet", complete: !open.length };
  }

  /** Exactly one change to try next week, picked by what hurt most. w: {workouts, planned, proteinDays, energy, advice} */
  function weeklyTweak(w) {
    if (w.energy != null && w.energy <= 2.3) return { id: "deload", title: "Ease off next week", text: `Energy averaged ${w.energy.toFixed(1)} out of 5. A lighter week now lets you come back stronger.` };
    if (w.planned > 0 && w.workouts < w.planned - 1) return { id: "sessions", title: "Lock your gym days", text: `You did ${w.workouts} of ${w.planned} sessions. Put fixed days and times in the schedule. A steady ${Math.max(2, w.workouts + 1)} sessions beats a perfect plan you skip.` };
    if (w.proteinDays < 5) return { id: "protein", title: "Anchor your protein", text: `Protein landed on ${w.proteinDays} of 7 days. Put 25 g in your first meal (3 eggs, whey or curd and sprouts) so the day starts ahead.` };
    if (w.advice && w.advice.level && w.advice.level !== "good" && w.advice.text) return { id: "calories", title: "Adjust the dial", text: w.advice.text };
    return { id: "keep", title: "Keep going", text: "Nothing needs fixing. Repeat this week." };
  }

  /** Both people at or above the target workouts this week. */
  function duoStatus(a, b, target) {
    const t = Math.max(1, target);
    return { a, b, target: t, done: a >= t && b >= t, left: Math.max(0, t - a) + Math.max(0, t - b) };
  }
  const api = { AGOS, diff, kfmt, weightMemory, liftMemory, memory, dayWin, weeklyTweak, duoStatus };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Moments = api;
})(typeof window !== "undefined" ? window : globalThis);
