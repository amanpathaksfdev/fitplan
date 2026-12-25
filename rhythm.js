/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Meal rhythm: learns your usual eating times and skip habits from the log. Pure logic, no DOM.
 * A sample is one meal on one past day: { key, label, date, planned: "HH:MM", ate: "HH:MM"|null, skipped, missed }. */
(function (root) {
  const MAX_DRIFT = 150; // minutes: an "ate at" further from the plan than this is a catch-up tick, not a real meal time
  const toMin = t => { const [h, m] = String(t).split(":").map(Number); return h * 60 + (m || 0); };
  const fmt = m => { const x = ((Math.round(m / 5) * 5) % 1440 + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
  const median = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };

  /** Per meal slot: usual time, shift from the plan, skip rate, and whether a change is worth suggesting. */
  function analyse(samples, o = {}) {
    const minObs = o.minObs || 7, minShift = o.minShift || 30, minSkips = o.minSkips || 4, groups = new Map();
    samples.forEach(s => { if (!groups.has(s.key)) groups.set(s.key, []); groups.get(s.key).push(s); });
    return [...groups.entries()].map(([key, list]) => {
      const planned = median(list.map(s => toMin(s.planned)));
      const deltas = list.filter(s => s.ate && Math.abs(toMin(s.ate) - toMin(s.planned)) <= MAX_DRIFT).map(s => toMin(s.ate) - toMin(s.planned));
      const shift = deltas.length ? Math.round(median(deltas)) : 0, skips = list.filter(s => s.skipped || s.missed).length, rate = list.length ? skips / list.length : 0;
      return { key, label: list[0].label, n: deltas.length, opp: list.length, planned: fmt(planned), typical: fmt(planned + shift), shift, skips, skipRate: Math.round(rate * 100) / 100,
        suggestMove: deltas.length >= minObs && Math.abs(shift) >= minShift, suggestSkip: list.length >= minObs && skips >= minSkips && rate >= 0.5 };
    }).sort((a, b) => toMin(a.planned) - toMin(b.planned));
  }
  const api = { MAX_DRIFT, analyse, median, toMin, fmt };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Rhythm = api;
})(typeof window !== "undefined" ? window : globalThis);
