/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Strength levels: estimated 1-rep max vs bodyweight-based standards (Beginner → Elite) for the main lifts. No DOM. */
(function (root) {
  const LEVELS = ["Beginner", "Novice", "Intermediate", "Advanced", "Elite"];
  // What each level means: stronger than this share of people who lift.
  const LEVEL_PCT = [5, 20, 50, 80, 95];
  // 1RM as a multiple of bodyweight at the reference bodyweight (80 kg men, 60 kg women); dumbbell lifts are per dumbbell.
  const LIFTS = {
    bench: { name: "Bench press", kind: "bb", male: [0.5, 0.75, 1.25, 1.75, 2.0], female: [0.25, 0.5, 0.75, 1.0, 1.5] },
    squat: { name: "Back squat", kind: "bb", male: [0.75, 1.25, 1.5, 2.25, 2.75], female: [0.5, 0.75, 1.25, 1.5, 2.0] },
    deadlift: { name: "Deadlift", kind: "bb", male: [1.0, 1.5, 2.0, 2.5, 3.0], female: [0.5, 1.0, 1.25, 1.75, 2.5] },
    ohp: { name: "Overhead press", kind: "bb", male: [0.35, 0.55, 0.8, 1.05, 1.35], female: [0.2, 0.35, 0.5, 0.75, 1.0] },
    row: { name: "Barbell row", kind: "bb", male: [0.5, 0.75, 1.0, 1.5, 1.75], female: [0.25, 0.4, 0.65, 0.9, 1.2] },
    dbbench: { name: "Dumbbell bench (per DB)", kind: "db", male: [0.2, 0.35, 0.5, 0.75, 1.0], female: [0.1, 0.2, 0.3, 0.5, 0.7] },
    dbpress: { name: "DB shoulder press (per DB)", kind: "db", male: [0.1, 0.2, 0.35, 0.5, 0.7], female: [0.05, 0.15, 0.25, 0.4, 0.55] },
    pulldown: { name: "Lat pulldown", kind: "stack", male: [0.5, 0.75, 1.0, 1.5, 1.75], female: [0.3, 0.5, 0.7, 1.0, 1.3] },
    legpress: { name: "Leg press (plates)", kind: "bb", male: [1.0, 2.0, 3.0, 4.0, 5.0], female: [0.5, 1.0, 2.0, 3.0, 4.0] },
  };
  const ORDER = ["bench", "squat", "deadlift", "ohp", "row", "dbbench", "dbpress", "pulldown", "legpress"];

  /** Which standard an exercise name counts toward (plan names and library names), or null. */
  function liftOf(name) {
    const n = String(name || "").toLowerCase();
    if (/romanian|stiff|single-leg|dumbbell.*deadlift|sumo|deficit/.test(n)) return null;
    if (/incline|decline|close-grip|floor|smith/.test(n)) return null;
    if (/^dumbbell bench press/.test(n)) return "dbbench";
    if (/^barbell bench press/.test(n)) return "bench";
    if (/^barbell (back )?squat/.test(n)) return "squat";
    if (/^(conventional|barbell deadlift|trap-bar deadlift)/.test(n)) return "deadlift";
    if (/^standing overhead press \(barbell\)|^standing military press|^barbell shoulder press/.test(n)) return "ohp";
    if (/^barbell row|^bent over barbell row/.test(n)) return "row";
    if (/^seated (db|dumbbell) (shoulder )?press/.test(n)) return "dbpress";
    if (/lat pulldown/.test(n) && !/close|straight|underhand|v-bar/.test(n)) return "pulldown";
    if (/^leg press/.test(n)) return "legpress";
    return null;
  }

  const roundKg = (kg, kind) => (kind === "db" ? Math.round(kg) : Math.round(kg / 2.5) * 2.5);
  /** Standards in kg for this person. Heavier lifters need a lower ratio (scaled by bodyweight^⅔); 40+ get a gentle age allowance. */
  function standards(lift, p) {
    const L = LIFTS[lift], sex = p.sex === "female" ? "female" : "male", ref = sex === "female" ? 60 : 80, bw = p.weight || ref;
    const ageF = p.age > 40 ? Math.max(0.7, 1 - 0.01 * (p.age - 40)) : p.age && p.age < 18 ? 0.85 : 1;
    const scale = Math.pow(ref, 1 / 3) * Math.pow(bw, 2 / 3) * ageF;
    return L[sex].map((r, i) => ({ level: LEVELS[i], pct: LEVEL_PCT[i], kg: roundKg(r * scale, L.kind) }));
  }

  /** Epley estimate from sets of 1–12 reps (higher-rep sets aren't reliable for this). */
  const e1rm = (w, r) => (r <= 1 ? w : w * (1 + r / 30));
  const bestOf = sets => (sets || []).filter(x => x && x.w > 0 && x.r > 0 && x.r <= 12).reduce((b, x) => Math.max(b, e1rm(x.w, x.r)), 0);
  /** Per-session best e1RM: [{ date, value }] from [{ date, sets }]. */
  const series = sessions => sessions.map(s => ({ date: s.date, value: Math.round(bestOf(s.sets) * 10) / 10 })).filter(x => x.value > 0);

  /**
   * Where an e1RM sits: { index (-1 = below Beginner), level, next, toNext kg, progress 0–1 within the band, repsToNext at a working weight }.
   */
  function classify(e1, stds, workW) {
    let i = -1;
    stds.forEach((s, k) => { if (e1 >= s.kg) i = k; });
    const next = stds[i + 1] || null, lo = i >= 0 ? stds[i].kg : 0;
    const progress = next ? Math.max(0, Math.min(1, (e1 - lo) / (next.kg - lo))) : 1;
    let repsToNext = null;
    if (next && workW > 0) { const r = Math.ceil(30 * (next.kg / workW - 1)); repsToNext = r >= 1 && r <= 12 ? r : null; }
    return { index: i, level: i >= 0 ? stds[i].level : "Starting out", next, toNext: next ? Math.round((next.kg - e1) * 10) / 10 : 0, progress, repsToNext };
  }

  /** e1RM gain per week from the last 8 weeks of sessions (least squares); null with fewer than 3 sessions or 2 weeks of data. */
  function weeklyGain(points, today) {
    const from = new Date(today + "T00:00:00Z") - 56 * 864e5, pts = points.map(p => ({ x: (new Date(p.date + "T00:00:00Z") - from) / (7 * 864e5), y: p.value })).filter(p => p.x >= 0);
    if (pts.length < 3 || pts[pts.length - 1].x - pts[0].x < 2) return null;
    const n = pts.length, mx = pts.reduce((a, p) => a + p.x, 0) / n, my = pts.reduce((a, p) => a + p.y, 0) / n;
    const den = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
    return den ? pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / den : null;
  }

  const api = { LEVELS, LEVEL_PCT, LIFTS, ORDER, liftOf, standards, e1rm, bestOf, series, classify, weeklyGain };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Strength = api;
})(typeof window !== "undefined" ? window : globalThis);
