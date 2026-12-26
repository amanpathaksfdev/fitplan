/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Flexible schedule: exact gym time per person, per-date changes (skip, move, push back, train on a rest day, different time),
 * and meal times rebuilt around the real session. No DOM.
 * Meal rows keep their positions (logged meals are stored by row index); only times and labels change, new rows go at the end,
 * and rows that no longer apply are hidden, never removed. */
(function (root) {
  const DEFAULT_AT = { morning: "07:00", evening: "18:30", late: "21:30" };
  const SESSION_MIN = 90;
  const gymAt = prof => (prof && prof.gymAt) || DEFAULT_AT[(prof && prof.gymTime) || "evening"] || "18:30";
  const bucketOf = at => { const m = toMin(at); return m < 11 * 60 ? "morning" : m < 20 * 60 + 30 ? "evening" : "late"; };
  const toMin = t => { const [h, m] = String(t).split(":").map(Number); return h * 60 + (m || 0); };
  const norm = m => (m < 5 * 60 ? m + 1440 : m); // after midnight counts as the same evening
  const fmt = m => { const x = ((Math.round(m / 5) * 5) % 1440 + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };

  /** The weekday template trained on a date: the override if set (null = rest), else the plan's own weekday. */
  function sourceOf(sched, k, wd, planned) {
    const s = sched && sched[k];
    if (s && Object.prototype.hasOwnProperty.call(s, "wo")) return s.wo;
    return planned(wd) ? wd : null;
  }

  /**
   * Meals re-timed for the day: o = { gym (training today?), at (session start "HH:MM"), planGym (was the template a gym day?) }.
   */
  function retime(meals, o) {
    const S = norm(toMin(o.at)), E = S + SESSION_MIN, out = meals.map(m => ({ ...m, _t: norm(toMin(m.time)) }));
    const isPre = m => /^Pre-gym$/.test(m.meal) || (/^Pre-gym/.test(m.meal) && !/snack/i.test(m.meal));
    if (!o.gym) {
      out.forEach(m => {
        if (isPre(m) && !m.kcal) { m.hidden = true; m.supp = ""; }
        if (/^Post-gym/.test(m.meal)) { m.meal = m.meal.replace(/^Post-gym/, "Evening snack"); if (m._t > 22 * 60) m._t = 21 * 60; }
        m.meal = m.meal.replace(" (post-gym)", "").replace("Pre-gym snack", "Snack 2").replace(/^Pre-gym/, "Early snack");
      });
    } else {
      let pre = out.find(isPre);
      if (!pre) { pre = { time: "", meal: "Pre-gym", desc: "500 ml water", kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, supp: "", added: true }; out.push(pre); }
      pre._t = S - 30;
      let post = null;
      out.forEach(m => {
        if (m === pre || m.hidden) return;
        if (/^Post-gym/.test(m.meal)) { m._t = E + 15; post = m; return; }
        if (/post-gym/.test(m.meal)) { m._t = E + 20; post = post || m; return; }
        if (/Pre-gym snack/.test(m.meal)) { m._t = S - 60; return; }
        if ((m.kcal || m.protein) && m._t > S - 60 && m._t < E + 15) { // would land just before or during the session
          if (m._t - (S - 90) <= E + 30 - m._t) m._t = S - 90;
          else { m._t = E + 30; m.meal += " (post-gym)"; post = post || m; }
        }
      });
      if (!post) {
        const after = out.filter(m => !m.hidden && (m.kcal || m.protein) && m._t >= E && m._t <= E + 150).sort((a, b) => a._t - b._t)[0];
        if (after) after.meal += " (post-gym)";
        else out.push({ time: "", meal: "Post-gym", desc: "Have today's protein snack now, or 1 scoop of whey in water", kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, supp: "", added: true, _t: E + 15 });
      }
    }
    return out.map(m => { const { _t, ...rest } = m; return { ...rest, time: fmt(_t) }; });
  }
  /** Display order: by time (after-midnight last), carrying each row's real index for logging. */
  const ordered = meals => meals.map((m, i) => ({ m, i })).filter(x => !x.m.hidden).sort((a, b) => norm(toMin(a.m.time)) - norm(toMin(b.m.time)));

  // ---------- following what you actually ate ----------
  const FOLLOW_MIN = 20, FOLLOW_MAX = 180, LATEST = 23 * 60 + 30;
  const bound = m => !!m.moved || /gym/i.test(m.meal) || !(m.kcal || m.protein);
  /** Pending meals after one you ate early or late move by the same gap (derived, so unticking or fixing the time puts them back).
   *  Needs a 20 min+ gap (under 3 h); skipped, gym-tied and hand-moved meals stay put; nothing slides past 23:30. */
  function follow(meals, log) {
    const l = log || {}, ate = l.meals || {}, at = l.mealAt || {}, skip = l.mealSkip || {};
    const out = meals.slice();
    let shift = 0;
    meals.map((m, i) => ({ m, i })).filter(x => !x.m.hidden).sort((a, b) => norm(toMin(a.m.time)) - norm(toMin(b.m.time))).forEach(({ m, i }) => {
      if (ate[i]) {
        if (/^\d\d:\d\d$/.test(at[i] || "")) { const d = norm(toMin(at[i])) - norm(toMin(m.time)); shift = Math.abs(d) >= FOLLOW_MIN && Math.abs(d) <= FOLLOW_MAX ? d : 0; }
        return;
      }
      if (!shift || skip[i] || bound(m)) return;
      const t0 = norm(toMin(m.time)), t1 = Math.min(t0 + shift, Math.max(t0, LATEST));
      if (t1 !== t0) out[i] = { ...m, keyTime: m.keyTime || m.time, time: fmt(t1), shifted: true, shiftBy: t1 - t0 };
    });
    return out;
  }

  // ---------- rescheduling ----------
  const addDays = (k, n) => { const [y, mo, d] = k.split("-").map(Number), t = new Date(Date.UTC(y, mo - 1, d + n)); return t.toISOString().slice(0, 10); };
  const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], wdOf = k => WD[new Date(k + "T00:00:00Z").getUTCDay()];
  /** Next date (within 6 days) with nothing planned after current changes. */
  function nextRest(sched, k, planned) {
    for (let i = 1; i <= 6; i++) { const d = addDays(k, i); if (!sourceOf(sched, d, wdOf(d), planned)) return d; }
    return null;
  }
  /** Changes to apply: { date: { wo } }. */
  function skip(k) { return { [k]: { wo: null } }; }
  function moveTo(sched, k, target, planned) { return { [k]: { wo: null }, [target]: { wo: sourceOf(sched, k, wdOf(k), planned) } }; }
  /** Push back: today rests, each day takes the previous day's session until the next rest day absorbs the last one. */
  function pushBack(sched, k, planned) {
    const rest = nextRest(sched, k, planned);
    if (!rest) return skip(k);
    const ch = { [k]: { wo: null } };
    let prev = sourceOf(sched, k, wdOf(k), planned);
    for (let d = addDays(k, 1); d <= rest; d = addDays(d, 1)) { const cur = sourceOf(sched, d, wdOf(d), planned); ch[d] = { wo: prev }; prev = cur; }
    return ch;
  }
  /**
   * Do the session planned for `target` on `k` instead, and let the sessions in between follow in order, so the
   * rotation carries on from there (Push, Pull, Legs -> Legs, Push, Pull). Rest days stay where they are.
   * Returns only the dates whose session changes.
   */
  function rotate(sched, k, target, planned) {
    const days = [];
    for (let d = k; d <= target; d = addDays(d, 1)) { const s = sourceOf(sched, d, wdOf(d), planned); if (s) days.push([d, s]); }
    const ch = {};
    if (days.length < 2) return ch;
    days.forEach(([d, s], j) => { const next = days[(j + days.length - 1) % days.length][1]; if (next !== s) ch[d] = { wo: next }; });
    return ch;
  }
  const IGNORED = new Set(["core", "abs"]);
  const muscles = tag => String(tag || "").split(/[·,/&+]/).map(x => x.trim().toLowerCase()).filter(x => x && !IGNORED.has(x));
  /** Back-to-back sessions that hit the same muscles. days: [{ date, tag }] (tag null = rest). Returns [{ a, b, shared }]. */
  function clashes(days) {
    const out = [];
    days.forEach((x, i) => {
      const y = days[i + 1];
      if (!y || !x.tag || !y.tag || addDays(x.date, 1) !== y.date) return;
      const mb = new Set(muscles(y.tag)), shared = muscles(x.tag).filter(m => mb.has(m));
      if (shared.length) out.push({ a: x.date, b: y.date, shared });
    });
    return out;
  }
  /** Merges changes into a schedule (keeps any custom time on those dates). */
  function apply(sched, changes) {
    const out = { ...(sched || {}) };
    Object.entries(changes).forEach(([d, c]) => { out[d] = { ...(out[d] || {}), ...c }; });
    return out;
  }

  const api = { DEFAULT_AT, SESSION_MIN, gymAt, bucketOf, toMin, fmt, sourceOf, retime, follow, ordered, nextRest, skip, moveTo, pushBack, rotate, clashes, apply, wdOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Sched = api;
})(typeof window !== "undefined" ? window : globalThis);
