/* Gritlab (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Coach: rule-based, explainable training and context logic. No DOM, no storage. Every function takes plain data and returns plain data.
 * PR types, plateau detection, effort-aware (RIR) progression, return-after-break, time-boxed sessions, ranked exercise swaps,
 * nutrition data confidence, and the Context Engine (at most 3 recommendations, each with reasons, reversible, with recorded feedback). */
(function (root) {
  const L = root.Logic || (typeof require !== "undefined" ? require("./logic.js") : null);
  const num = v => (Number(v) > 0 ? Number(v) : 0);
  const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const r1 = x => Math.round(x * 10) / 10;

  // ---------- PR types ----------
  /** Which records a set breaks against earlier sessions (hist = [{date, sets}] oldest first, warm-ups already left out). First-ever sets are never a PR. */
  function prTypes(set, hist) {
    if (!set || !(set.r > 0) || set.type === "warm") return [];
    const prev = (hist || []).flatMap(s => s.sets || []).filter(x => x && x.r > 0);
    if (!prev.length) return [];
    const w = num(set.w), out = [];
    if (w > 0 && L.isPR(set, hist)) out.push("e1rm");
    if (w > 0 && w > Math.max(0, ...prev.map(x => num(x.w)))) out.push("weight");
    const same = prev.filter(x => num(x.w) >= w);
    if (same.length && set.r > Math.max(...same.map(x => x.r))) out.push("reps");
    return out;
  }
  /** One short line for a set's records, strongest first, or null. level "pr" = a new estimated max (celebrate); "soft" = a smaller win. */
  function prNote(set, hist) {
    const t = prTypes(set, hist);
    if (!t.length) return null;
    const w = num(set.w);
    if (t.includes("e1rm")) return { types: t, level: "pr", text: `New best: ${w} kg × ${set.r}${t.includes("weight") ? ", heaviest yet" : ""}` };
    if (t.includes("weight")) return { types: t, level: "soft", text: `Heaviest yet: ${w} kg` };
    return { types: t, level: "soft", text: w > 0 ? `Most reps at ${w} kg: ${set.r}` : `Most reps yet: ${set.r}` };
  }

  // ---------- plateau ----------
  const score = s => Math.max(0, ...(s.sets || []).filter(x => x && x.r > 0).map(x => (x.w > 0 ? L.e1rm(x.w, x.r) : x.r)));
  /** A lift has plateaued when its best session is 3+ sessions and 14+ days behind you and nothing since has beaten it by 1%.
   * sessions oldest first. o: { today, skip(date) → true for deload weeks }. Returns { stalled, slipping, sessions, days, best, latest, since }. */
  function plateau(sessions, o = {}) {
    const ss = (sessions || []).filter(s => !(o.skip && o.skip(s.date))).map(s => ({ date: s.date, v: score(s) })).filter(s => s.v > 0);
    const none = { stalled: false, slipping: false, sessions: 0, days: 0 };
    if (ss.length < 4) return none;
    let bi = 0; ss.forEach((s, i) => { if (s.v > ss[bi].v * 1.01) bi = i; });
    const last = ss[ss.length - 1], stuck = ss.length - 1 - bi, days = L.daysBetween(ss[bi].date, last.date);
    if (o.today && L.daysBetween(last.date, o.today) > 28) return none;
    const stalled = stuck >= 3 && days >= 14;
    return { stalled, slipping: stalled && last.v < ss[bi].v * 0.95, sessions: stuck, days, best: Math.round(ss[bi].v * 10) / 10, latest: Math.round(last.v * 10) / 10, since: ss[bi].date };
  }
  /** One-off 10% lighter target to rebuild from, used when the person chooses "reset" on a plateaued lift. */
  function resetWeight(sug, ex) {
    if (!sug || sug.weight == null || !(sug.weight > 0)) return sug;
    const w = L.roundTo(sug.weight * 0.9, L.increment(ex, sug.weight));
    return w < sug.weight ? { ...sug, weight: w, reason: `Reset: 10% lighter than ${sug.weight} kg to rebuild past the plateau` } : sug;
  }

  // ---------- effort-aware progression (RIR) ----------
  const topSets = last => { const done = (last.sets || []).filter(x => x && x.w > 0 && x.r > 0), top = Math.max(0, ...done.map(x => x.w)); return { top, atTop: done.filter(x => x.w === top) }; };
  /** Adjusts the double-progression target by how hard the last top sets felt (reps in reserve). Needs RIR on 2 sets (or the only one); otherwise untouched.
   * Easy (avg 3.5+ left) and no jump planned → add the smallest step now. All-out (avg 0.5 or less) and a jump planned → hold the weight. */
  function effortAdjust(sug, ex, hist, ph) {
    if (!sug || sug.weight == null || (ph && ph !== "normal" && ph !== "ramp") || ex.unit === "sec" || ex.kind === "assist") return sug;
    const last = (hist || [])[(hist || []).length - 1];
    if (!last) return sug;
    const { top, atTop } = topSets(last), rirs = atTop.map(x => x.rir).filter(v => v != null && isFinite(v));
    if (!top || rirs.length < Math.min(2, atTop.length) || !rirs.length) return sug;
    const m = avg(rirs), inc = L.increment(ex, top);
    if (m >= 3.5 && sug.weight <= top && atTop.every(x => x.r >= ex.lo)) return { ...sug, weight: top + inc, effort: "easy", reason: `Last top sets felt easy (about ${r1(m)} reps left) → add ${inc} kg now` };
    if (m <= 0.5 && sug.weight > top) return { ...sug, weight: top, effort: "hard", reason: `Last top sets were all-out (0 reps left) → hold ${top} kg and own it before adding` };
    return sug;
  }

  // ---------- return after a break ----------
  const gapText = d => (d < 56 ? `${Math.round(d / 7)} weeks` : `${Math.round(d / 30)} months`);
  /** After 14+ days away from a lift, restart below the last weight and let the normal progression build back. Never raises the target. */
  function returnAfterBreak(sug, ex, hist, today, ph) {
    if (!sug || sug.weight == null || (ph && ph !== "normal" && ph !== "ramp") || ex.unit === "sec" || ex.kind === "assist") return sug;
    const last = (hist || [])[(hist || []).length - 1];
    if (!last || !today) return sug;
    const gap = L.daysBetween(last.date, today), { top } = topSets(last);
    if (gap < 14 || !top) return sug;
    const f = gap >= 56 ? 0.75 : gap >= 28 ? 0.85 : 0.9, w = L.roundTo(top * f, L.increment(ex, top));
    return w < sug.weight ? { ...sug, weight: w, brk: gap, reason: `Back after ${gapText(gap)} → start at ${Math.round(f * 100)}% of your last ${top} kg and build back` } : sug;
  }

  // ---------- time-boxed sessions ----------
  const WARM_MIN = 6;
  /** Fits a session into `minutes`: trims sets from the last (least important) exercises down to 2, then drops them from the end. Always keeps one exercise.
   * Each exercise's final set count comes back as `cap`. o: { ph } (phase already lowers the plan's sets). */
  function fitToTime(exercises, minutes, o = {}) {
    const ex = (exercises || []).map(e => ({ ...e, cap: L.setsFor(Number(e.n) || 3, o.ph) }));
    const cost = e => e.cap * (40 + L.restSeconds(e.rest)) / 60, total = a => WARM_MIN + a.reduce((s, e) => s + cost(e), 0);
    const full = Math.round(total(ex));
    if (!(minutes > 0) || total(ex) <= minutes) return { exercises: ex, dropped: [], minutes: full, full, fits: true, trimmed: false };
    const dropped = [], base = ex.map(e => e.cap);
    while (total(ex) > minutes) {
      let i = ex.length - 1; while (i >= 0 && ex[i].cap <= 2) i--;
      if (i >= 0) { ex[i].cap--; continue; }
      if (ex.length <= 1) break;
      dropped.unshift(ex.pop().name);
    }
    ex.forEach((e, i) => { e.trimmed = e.cap < base[i]; });
    return { exercises: ex, dropped, minutes: Math.round(total(ex)), full, fits: total(ex) <= minutes, trimmed: true };
  }

  // ---------- ranked exercise equivalence ----------
  const PATTERNS = [
    ["vertical pull", /pull-?up|chin-?up|pulldown|pull down/i], ["horizontal pull", /row\b/i], ["vertical push", /overhead|shoulder press|military|arnold|push press/i],
    ["horizontal push", /bench|chest press|push-?up|fly|flye|pec deck|dips?\b/i], ["squat", /squat|leg press|hack/i], ["hinge", /deadlift|rdl|good morning|hip thrust|bridge|back extension/i],
    ["lunge", /lunge|split squat|step-?up/i], ["curl", /curl/i], ["triceps extension", /tricep|pushdown|skull|extension/i], ["raise", /raise|lateral|face pull|rear delt/i],
    ["calf", /calf/i], ["core", /crunch|plank|sit-?up|leg raise|ab\b|twist/i],
  ];
  const patternOf = name => { const p = PATTERNS.find(([, re]) => re.test(name || "")); return p ? p[0] : null; };
  const primaries = map => Object.entries(map || {}).filter(([, v]) => v >= 1).map(([k]) => k);
  const EQUIP_WORD = /^(barbell|dumbbell|cable|machine|smith|ez|bar|seated|standing|incline|decline|single|one|arm|with|the|and)$/;
  const words = name => new Set(String(name || "").toLowerCase().split(/[^a-z]+/).filter(w => w.length > 2 && !EQUIP_WORD.test(w)));
  const FREE = { bb: 1, db: 1 };
  const KIND_NAME = { bb: "barbell", db: "dumbbell", stack: "machine/cable", bw: "bodyweight" };
  /** Best like-for-like swaps for `cur` ({ name, map: {group: weight}, kind }) from candidates ([{ name, map, kind, level, cat }]).
   * Must share the main muscle (weighted overlap 50%+). Scores: overlap, same movement pattern, same equipment, easier level. Returns [{ c, score, reasons }]. */
  function rankSwaps(cur, cands, o = {}) {
    const ex = new Set((o.exclude || []).map(s => String(s).toLowerCase())), cp = patternOf(cur.name), cm = cur.map || {}, cPrim = primaries(cm);
    const out = [];
    (cands || []).forEach(c => {
      if (!c || !c.name || ex.has(c.name.toLowerCase()) || (c.cat && !/^(strength|powerlifting)$/.test(c.cat))) return;
      const m = c.map || c.muscleMap || {}, keys = new Set([...Object.keys(cm), ...Object.keys(m)]);
      let mn = 0, mx = 0; keys.forEach(k => { mn += Math.min(cm[k] || 0, m[k] || 0); mx += Math.max(cm[k] || 0, m[k] || 0); });
      const overlap = mx ? mn / mx : 0, shared = primaries(m).filter(k => cPrim.includes(k));
      if (overlap < 0.5 || !shared.length) return;
      const pat = patternOf(c.name), samePat = !!cp && pat === cp, sameKind = !!cur.kind && c.kind === cur.kind;
      const cw = words(cur.name), family = [...words(c.name)].filter(w => cw.has(w)).length;
      const s = overlap * 6 + (samePat ? 3 : 0) + (sameKind ? 1 : FREE[c.kind] && FREE[cur.kind] ? 0.5 : 0) + Math.min(family, 2) * 0.4 + (c.level === "beginner" ? 0.3 : c.level === "expert" ? -1 : 0);
      const reasons = [`Works ${shared.join(", ")}`];
      if (samePat) reasons.push(`same ${cp} movement`);
      else if (family) reasons.push("same exercise family");
      reasons.push(sameKind ? `same equipment type` : `${KIND_NAME[c.kind] || "different equipment"} instead of ${KIND_NAME[cur.kind] || "your current kit"}`);
      out.push({ c, score: Math.round(s * 100) / 100, reasons });
    });
    out.sort((a, b) => b.score - a.score || a.c.name.length - b.c.name.length);
    const seen = {}, limit = o.limit || 6; // a list of five bench variants is no help: at most 3 of one equipment type
    const picked = out.filter(x => (seen[x.c.kind] = (seen[x.c.kind] || 0) + 1) <= 3);
    return picked.slice(0, limit);
  }

  // ---------- nutrition data confidence ----------
  /** Typical error of a calorie figure by where it came from. label = packaged with a nutrition label. */
  const BANDS = { label: 0.05, home: 0.15, out: 0.3, street: 0.3, unknown: 0.4 };
  const SRC_NAME = { label: "labelled", home: "home-cooked", out: "restaurant", street: "street food", unknown: "unverified" };
  const OUT_RE = /restaurant|dhaba|hotel|swiggy|zomato|takeaway|biryani|buffet|pizza|burger|fried rice|manchurian/i, STREET_RE = /street|pani ?puri|golgappa|vada ?pav|chaat|samosa|pav bhaji|momos?|bhel|kachori|jalebi/i, LABEL_RE = /protein bar|whey|packaged|label|biscuit|maggi|cereal|\bbar\b/i;
  /** Where a logged item's calories came from: its own `src`, else a guess from the name. known = it is in the food database; false = typed in by hand. */
  function srcOf(item, known) {
    if (item && BANDS[item.src] != null) return item.src;
    const n = (item && item.name) || "";
    if (STREET_RE.test(n)) return "street";
    if (OUT_RE.test(n)) return "out";
    if (LABEL_RE.test(n)) return "label";
    return known === false ? "unknown" : "home";
  }
  /** Combined calorie error for a day. Errors of separate items are treated as independent (added in quadrature), so a consistent habit of
   * under-reporting is not covered. items: [{ kcal, src }]. */
  function confidence(items) {
    const list = (items || []).filter(x => x && num(x.kcal) > 0), mix = {};
    const kcal = list.reduce((a, x) => a + num(x.kcal), 0);
    if (!kcal) return { kcal: 0, err: 0, pct: 0, lo: 0, hi: 0, level: "none", mix, text: "" };
    let v = 0; list.forEach(x => { const b = BANDS[x.src] != null ? BANDS[x.src] : BANDS.unknown, s = BANDS[x.src] != null ? x.src : "unknown"; v += (num(x.kcal) * b) ** 2; mix[s] = (mix[s] || 0) + num(x.kcal); });
    const err = Math.sqrt(v), pct = err / kcal, level = pct <= 0.08 ? "high" : pct <= 0.18 ? "medium" : "low";
    const main = Object.entries(mix).sort((a, b) => b[1] - a[1])[0][0];
    return { kcal: Math.round(kcal), err: Math.round(err), pct: Math.round(pct * 100), lo: Math.round(kcal - err), hi: Math.round(kcal + err), level, mix,
      text: `≈ ${Math.round(kcal).toLocaleString("en-IN")} kcal (±${Math.round(pct * 100)}%) · mostly ${SRC_NAME[main]}` };
  }

  // ---------- feedback on recommendations ----------
  const STATES = ["accepted", "edited", "rejected", "dismissed"];
  const QUIET = { accepted: 14, edited: 14, rejected: 28, dismissed: 3 }; // days before the same recommendation may come back
  /** Adds a feedback entry (newest 200 kept). state: accepted | edited | rejected | dismissed. Returns a new list. */
  function record(fb, rec, state, today) {
    if (!STATES.includes(state) || !rec || !rec.key) return fb || [];
    return [...(fb || []), { key: rec.key, kind: rec.kind, state, date: today }].slice(-200);
  }
  const quiet = (fb, key, today) => (fb || []).some(f => f.key === key && L.daysBetween(f.date, today) < QUIET[f.state]);
  /** What the person tends to do with each kind of recommendation (last 60 days). A kind they keep rejecting is shown later, never hidden for good. */
  function learn(fb, today) {
    const out = {};
    (fb || []).filter(f => L.daysBetween(f.date, today) <= 60).forEach(f => { const k = out[f.kind] = out[f.kind] || { accepted: 0, edited: 0, rejected: 0, dismissed: 0 }; k[f.state]++; });
    return out;
  }

  // ---------- Context Engine ----------
  /** snap: { today, hasWorkout, workoutMin, sleepAvg, readiness: { mode }, proteinShort: { days, of }, trainedThisWeek, plateaus: [{ id, name, sessions, days, day, slot }], breakDays, timebox, feedback }.
   * Returns up to 3 recommendations, most useful first: { key, kind, pri, title, why: [reasons], accept: { label, act, data }, alt?: {...} }. Nothing is applied without a tap. */
  function context(snap) {
    const s = snap || {}, recs = [], fb = s.feedback || [], lowSleep = s.sleepAvg != null && s.sleepAvg < 6, lowReady = !!s.readiness && (s.readiness.mode === "light" || s.readiness.mode === "recover");
    const lowProtein = !!s.proteinShort && s.proteinShort.of >= 3 && s.proteinShort.days >= 3;
    const proteinWhy = lowProtein ? `protein was under target on ${s.proteinShort.days} of your last ${s.proteinShort.of} logged days` : null, sleepWhy = lowSleep ? `you averaged ${r1(s.sleepAvg)} h of sleep recently` : null;
    (s.plateaus || []).slice(0, 2).forEach((p, i) => {
      const why = [`${p.name} hasn't improved in ${p.sessions} sessions (${p.days} days)`];
      if (proteinWhy) why.push(`Possible contributor: ${proteinWhy}`);
      if (sleepWhy) why.push(`Possible contributor: ${sleepWhy}`);
      recs.push({ key: `plateau:${p.id}`, kind: "plateau", pri: 2 + i, title: `Break the ${p.name} plateau`, why,
        accept: { label: "See better swaps", act: "coachSwap", data: { day: p.day, slot: p.slot, id: p.id } }, alt: { label: "Reset 10% lighter", act: "coachReset", data: { name: p.name } } });
    });
    if (s.hasWorkout && !s.timebox && (lowSleep || lowReady)) {
      const mins = Math.max(30, Math.round((s.workoutMin || 60) * 0.7 / 5) * 5);
      recs.push({ key: `trim:${s.today}`, kind: "trim", pri: 1, title: "Keep today's session shorter", why: [lowReady ? `your check-in says ${s.readiness.mode === "recover" ? "recover" : "go lighter"}` : sleepWhy, "a shorter session keeps the main lifts and cuts the extra sets"].filter(Boolean),
        accept: { label: `Fit to ${mins} min`, act: "coachTrim", data: { minutes: mins } }, alt: { label: "Pick a time", act: "coachTrimPick", data: {} } });
    }
    if (lowProtein && (s.trainedThisWeek || 0) >= 2)
      recs.push({ key: `protein:${s.today.slice(0, 7)}-${Math.floor(Number(s.today.slice(8)) / 7)}`, kind: "protein", pri: 3, title: "Close the protein gap while you are lifting", why: [proteinWhy, `you trained ${s.trainedThisWeek} times this week and muscle repair needs the protein`],
        accept: { label: "See top-ups", act: "coachEat", data: {} } });
    if (s.breakDays >= 14)
      recs.push({ key: `return:${s.today.slice(0, 7)}`, kind: "return", pri: 2, title: "Easing back in", why: [`your last workout was ${s.breakDays} days ago`, "weights start lighter and build back over a couple of sessions, which is already applied"],
        accept: { label: "Got it", act: "coachAck", data: {} } });
    const learned = learn(fb, s.today || "9999-12-31");
    const penalty = k => { const x = learned[k]; return x && x.rejected >= 3 && x.rejected > x.accepted + x.edited ? 2 : 0; };
    return recs.filter(r => !quiet(fb, r.key, s.today)).sort((a, b) => a.pri + penalty(a.kind) - (b.pri + penalty(b.kind))).slice(0, 3);
  }

  const api = { prTypes, prNote, plateau, resetWeight, effortAdjust, returnAfterBreak, fitToTime, WARM_MIN, patternOf, rankSwaps, BANDS, srcOf, confidence, STATES, QUIET, record, quiet, learn, context };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Coach = api;
})(typeof window !== "undefined" ? window : globalThis);
