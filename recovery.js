/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Recovery: daily recovery score from sleep, soreness and energy; lighter-session and deload-week advice. No DOM. */
(function (root) {
  const MODES = {
    go: { label: "Good to go", level: "good", text: "Train as planned and chase your rep targets." },
    steady: { label: "Train, but hold back", level: "", text: "Train as planned, but no PR attempts: stop 2 reps short of failure on every set." },
    light: { label: "Lighter session", level: "warn", text: "Go lighter today: 1 set fewer per exercise and about 10% less weight." },
    recover: { label: "Recovery day", level: "bad", text: "Best as a recovery day: a 20–30 min walk and stretching. If you train, do half the sets about 20% lighter." },
  };
  /**
   * r: { sleep 1–5 (5 = great), sore 1–5 (5 = very sore), energy 1–5 (5 = great), hours?, pain? }.
   * Returns null until all three ratings are in, else { score 0–100, mode, label, level, text, tips }.
   */
  function readiness(r) {
    if (!r || !(r.sleep && r.sore && r.energy)) return null;
    let score = 100 * (0.35 * (r.sleep - 1) / 4 + 0.35 * (r.energy - 1) / 4 + 0.3 * (5 - r.sore) / 4);
    if (r.hours > 0 && r.hours < 5) score -= 20; else if (r.hours > 0 && r.hours < 6) score -= 10;
    score = Math.max(0, Math.min(100, Math.round(score)));
    let mode = score >= 70 ? "go" : score >= 55 ? "steady" : score >= 40 ? "light" : "recover";
    if (r.pain && mode !== "recover") mode = "light";
    const tips = [];
    if (r.pain) tips.push("Sharp or joint pain: skip or swap any exercise that hurts (use ⇄ Swap). If it lasts more than a week, see a physio.");
    if (r.sleep <= 2 || (r.hours > 0 && r.hours < 6)) tips.push("Short on sleep: no caffeine after 2 pm, screens off 30 min before bed, and aim for 7–9 hours. After late sessions, magnesium and a cool, dark room help.");
    if (r.sore >= 4) tips.push("Very sore: add 2 extra warm-up sets, walk 8k+ steps and hit your protein. Soreness alone isn't a reason to skip, but it is a reason to go lighter.");
    if (r.energy <= 2) tips.push("Low energy: eat enough carbs 2–3 hours before the gym, drink 500 ml of water, and check you're not well under your calorie target.");
    return { score, mode, ...MODES[mode], tips };
  }

  /** How much a session is reduced, mildest first. Week phases (ramp/deload) and check-in modes combine by taking the stronger one. */
  const STRENGTH = { normal: 0, ramp: 1, light: 2, deload: 3, recover: 4 };
  const strongerPhase = (a, b) => ((STRENGTH[b] || 0) > (STRENGTH[a] || 0) ? b : a);

  const avg = xs => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);
  const addDays = (k, n) => { const [y, m, d] = k.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d + n)); return t.toISOString().slice(0, 10); };

  /**
   * Deload suggestion from 2 weeks of readiness scores (plus lifts going backwards).
   * scores: [{ date, score }]; o: { inDeload, lastDeload (week start), plannedSoon (date or null), liftDrops, snoozedUntil }.
   * Returns { suggest, reason, avgThis, avgPrev, n } or { suggest: false, why }.
   */
  function deloadAdvice(scores, today, o = {}) {
    const inRange = (from, to) => scores.filter(s => s.date >= from && s.date <= to && s.score != null).map(s => s.score);
    const a = inRange(addDays(today, -6), today), b = inRange(addDays(today, -13), addDays(today, -7)), avgThis = avg(a), avgPrev = avg(b);
    const base = { avgThis, avgPrev, n: [a.length, b.length] };
    if (o.inDeload) return { ...base, suggest: false, why: "in-deload" };
    if (o.lastDeload && o.lastDeload >= addDays(today, -21)) return { ...base, suggest: false, why: "recent-deload" };
    if (o.snoozedUntil && today <= o.snoozedUntil) return { ...base, suggest: false, why: "snoozed" };
    const twoPoorWeeks = a.length >= 3 && b.length >= 3 && avgThis < 55 && avgPrev < 55;
    const crashing = a.length >= 4 && avgThis < 45 && (o.liftDrops || 0) >= 2;
    if (!twoPoorWeeks && !crashing) return { ...base, suggest: false, why: "fine" };
    if (o.plannedSoon) return { ...base, suggest: false, why: "planned-soon", plannedSoon: o.plannedSoon };
    const reason = twoPoorWeeks
      ? `Your recovery score averaged ${avgPrev} and then ${avgThis} over the last 2 weeks (below 55 both weeks).${o.liftDrops >= 2 ? ` ${o.liftDrops} lifts also went backwards.` : ""}`
      : `Your recovery score is down to ${avgThis} this week and ${o.liftDrops} lifts went backwards. That's fatigue piling up.`;
    return { ...base, suggest: true, reason };
  }

  /** Lifts whose best set (estimated 1RM) fell 5%+ from one session to the next in the last 10 days. byEx: { name: [{date, sets}] } oldest first. */
  function liftDrops(byEx, today) {
    const e1 = s => Math.max(0, ...s.sets.filter(x => x && x.w > 0 && x.r > 0 && x.r <= 12).map(x => x.w * (1 + x.r / 30)));
    return Object.values(byEx).filter(ss => {
      const s = ss.filter(x => e1(x) > 0);
      if (s.length < 2) return false;
      const last = s[s.length - 1], prev = s[s.length - 2];
      return last.date >= addDays(today, -10) && e1(last) < e1(prev) * 0.95;
    }).length;
  }

  const api = { MODES, readiness, strongerPhase, deloadAdvice, liftDrops };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Recovery = api;
})(typeof window !== "undefined" ? window : globalThis);
