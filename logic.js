/* Gritlab (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Pure tracker logic: no DOM, so it can be unit-tested with Node. */
(function (root) {
  const DAY_KEYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function pad(n) { return String(n).padStart(2, "0"); }
  function dateKey(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
  function parseKey(k) { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); }
  function addDays(k, n) { const d = parseKey(k); d.setDate(d.getDate() + n); return dateKey(d); }
  function daysBetween(a, b) { return Math.round((parseKey(b) - parseKey(a)) / 86400000); }
  function weekdayKey(k) { return DAY_KEYS[parseKey(k).getDay()]; }

  /** Program week 1–12 counted from the start date (0 = not started, 13+ = finished). */
  function programWeek(startKey, k) {
    const diff = daysBetween(startKey, k);
    return diff < 0 ? 0 : Math.floor(diff / 7) + 1;
  }

  /** Weeks 1–2 ramp-in, 7 and 12 deload, otherwise normal training. */
  function phase(week) {
    if (week >= 1 && week <= 2) return "ramp";
    if (week === 7 || week === 12) return "deload";
    return "normal";
  }

  function setsFor(n, ph) {
    if (ph === "ramp") return Math.max(n - 1, 1);
    if (ph === "deload" || ph === "recover") return Math.ceil(n / 2);
    if (ph === "light") return Math.max(n - 1, 2);
    return n;
  }

  /** Smallest realistic jump: 1 kg dumbbells below 10 kg, otherwise 2.5 kg. */
  function increment(ex, w) {
    return (ex.kind === "db" || ex.kind === "db1") && w < 10 ? 1 : 2.5;
  }

  function roundTo(w, inc) { return Math.round(w / inc) * inc; }

  /** Epley estimated 1-rep max. */
  function e1rm(w, r) { return r <= 1 ? w : w * (1 + r / 30); }

  /**
   * Suggests the working weight for the next session using double progression:
   * all logged sets at or above the top of the rep range → add one increment, otherwise repeat.
   * history: past sessions (oldest first), each { date, sets: [{ w, r }] }.
   */
  const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const topOf = s => Math.max(0, ...s.sets.filter(x => x.w > 0 && x.r > 0).map(x => x.w));
  /** Drops last-session sets far above your usual weight (a mistyped 500 for 50) so one bad entry can't drive the target. */
  function dropOutliers(sessions) {
    if (sessions.length < 2) return { sessions, dropped: 0 };
    const last = sessions[sessions.length - 1], prior = sessions.slice(-6, -1).map(topOf).filter(t => t > 0);
    if (!prior.length) return { sessions, dropped: 0 };
    const ref = median(prior), bad = x => x.w > 2 * ref && x.w - ref >= 10, kept = last.sets.filter(x => !bad(x));
    if (kept.length === last.sets.length) return { sessions, dropped: 0 };
    const dropped = Math.max(...last.sets.filter(bad).map(x => x.w)), rest = sessions.slice(0, -1);
    return { sessions: kept.some(x => x.w > 0 && x.r > 0) ? [...rest, { ...last, sets: kept }] : rest, dropped };
  }
  /** Per-set weights for ramp-up sets that finish on the top weight: 60% → 80% → 100% for three sets. */
  function rampWeights(top, n, ex) {
    if (top == null) return null;
    if (n < 2) return [top];
    const inc = increment(ex, top), start = Math.max(0.5, 1 - 0.2 * (n - 1));
    return Array.from({ length: n }, (_, s) => (s === n - 1 ? top : Math.max(inc, roundTo(top * (start + ((1 - start) * s) / (n - 1)), inc))));
  }
  /** Flags a set that looks like a typo: weight over 1.5× your recent usual (2× the plan target with no history), or absurd reps. */
  function setCheck(ex, history, w, r) {
    if (r > 0 && ex.unit !== "sec" && r > Math.max(30, ex.hi * 3)) return { kind: "r" };
    if (!(w > 0)) return null;
    const tops = (history || []).slice(-5).map(topOf).filter(t => t > 0), ref = tops.length ? median(tops) : ex.target || ex.start || 0, k = tops.length ? 1.5 : 2;
    return ref > 0 && w > k * ref && w - ref >= 10 ? { kind: "w", ref } : null;
  }
  /** opts.ramp: progress on the top set alone (ramp-up sets reach the working weight only on the last set). */
  function suggestWeight(ex, history, ph, opts) {
    let sessions = (history || []).filter(s => s.sets && s.sets.some(x => x.w > 0 && x.r > 0));
    const cleaned = dropOutliers(sessions); sessions = cleaned.sessions;
    // No plan weight (bodyweight or library exercise): progress only once you've logged a weight.
    if (ex.start == null && !sessions.length) return { weight: null, reason: ex.startLabel };
    let weight, reason;
    if (!sessions.length) {
      weight = ex.start;
      reason = "Starting weight from your plan";
    } else {
      const last = sessions[sessions.length - 1];
      const done = last.sets.filter(x => x.w > 0 && x.r > 0);
      const top = Math.max(...done.map(x => x.w));
      const atTop = done.filter(x => x.w === top), prevS = sessions[sessions.length - 2];
      if (opts && opts.ramp) {
        const reps = Math.max(...atTop.map(x => x.r)), inc = increment(ex, top);
        if (reps >= ex.hi) { weight = top + inc; reason = `Top set hit ${ex.hi}+ reps last time → add ${inc} kg to the top set`; }
        else if (reps < ex.lo && prevS && topOf(prevS) === top && Math.max(...prevS.sets.filter(x => x.w === top).map(x => x.r)) < ex.lo) {
          weight = roundTo(top * 0.9, inc); reason = `Top set under ${ex.lo} reps two sessions in a row → drop 10% and build back`;
        } else { weight = top; reason = `Same top set: aim for ${ex.hi} reps at ${top} kg`; }
      } else if (atTop.length >= Math.min(ex.n, 2) && atTop.every(x => x.r >= ex.hi)) {
        weight = top + increment(ex, top);
        reason = `Hit ${ex.hi}+ reps on every set last time → add ${increment(ex, top)} kg`;
      } else if (atTop.some(x => x.r < ex.lo) && sessions.length >= 2 &&
                 sessions[sessions.length - 2].sets.some(x => x.w === top && x.r > 0 && x.r < ex.lo)) {
        weight = roundTo(top * 0.9, increment(ex, top));
        reason = `Below ${ex.lo} reps two sessions in a row → drop 10% and build back`;
      } else {
        weight = top;
        reason = `Same weight: aim for ${ex.hi} reps on every set`;
      }
    }
    if (ph === "deload") {
      weight = roundTo(weight * 0.9, increment(ex, weight));
      reason = "Deload week: about 10% lighter, half the sets";
    } else if (ph === "light" || ph === "recover") {
      weight = roundTo(weight * (ph === "light" ? 0.9 : 0.8), increment(ex, weight));
      reason = ph === "light" ? "Lighter session (check-in): about 10% lighter, 1 set fewer" : "Recovery session (check-in): about 20% lighter, half the sets";
    }
    if (cleaned.dropped) reason += ` (ignored ${cleaned.dropped} kg from last time, likely a typo)`;
    return { weight, reason };
  }

  /** Average of values within the trailing window (days) ending at each point. */
  function movingAverage(points, windowDays = 7) {
    const sorted = [...points].sort((a, b) => (a.date < b.date ? -1 : 1));
    return sorted.map(p => {
      const from = addDays(p.date, -(windowDays - 1));
      const inWin = sorted.filter(q => q.date >= from && q.date <= p.date);
      return { date: p.date, value: inWin.reduce((s, q) => s + q.value, 0) / inWin.length };
    });
  }

  /**
   * Weekly weight change (kg/week, negative = losing) from the average of the last 7 days
   * versus the 7 days before that. Needs at least 3 weigh-ins in each window.
   */
  function weeklyRate(points, todayKey) {
    const win = (a, b) => points.filter(p => p.date > a && p.date <= b);
    const recent = win(addDays(todayKey, -7), todayKey);
    const prior = win(addDays(todayKey, -14), addDays(todayKey, -7));
    if (recent.length < 3 || prior.length < 3) return null;
    const avg = xs => xs.reduce((s, p) => s + p.value, 0) / xs.length;
    return avg(recent) - avg(prior);
  }

  /** The PDF's check-in rules, applied to the weekly rate. `delta` = calorie change the app can apply in one tap. */
  function checkinAdvice(rate, advice) {
    if (rate == null) return { level: "info", delta: 0, text: "Weigh in every morning. Advice appears after 2 weeks of data (3+ weigh-ins per week)." };
    const loss = -rate;
    if (loss > 1.0) return { level: "warn", delta: 150, text: `Losing ${loss.toFixed(2)} kg/week, which is too fast. ${advice.fast}.` };
    if (loss > 0.7) return { level: "ok", delta: 0, text: `Losing ${loss.toFixed(2)} kg/week. On the fast side, fine if strength is holding.` };
    if (loss >= 0.4) return { level: "good", delta: 0, text: `Losing ${loss.toFixed(2)} kg/week. Right on target, change nothing.` };
    if (loss >= 0.25) return { level: "ok", delta: 0, text: `Losing ${loss.toFixed(2)} kg/week. A little slow, so give it one more week before changing anything.` };
    return { level: "warn", delta: -150, text: `${loss <= 0 ? "Not losing" : `Only ${loss.toFixed(2)} kg/week`}. Stalled: ${advice.stall}, or add 2,000 steps a day. Change one thing at a time.` };
  }

  /** Calories and macros eaten today from ticked planned meals plus extra foods. */
  function dayTotals(dayPlan, log) {
    const t = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }, add = x => Object.keys(t).forEach(k => { t[k] += Number(x[k]) || 0; });
    (dayPlan.meals || []).forEach((m, i) => { if (log.meals && log.meals[i]) add(m); });
    (log.extra || []).forEach(add);
    Object.keys(t).forEach(k => { t[k] = Math.round(t[k] * (k === "kcal" ? 1 : 10)) / (k === "kcal" ? 1 : 10); });
    return t;
  }

  /** Where the day lands if every pending meal is eaten as planned, and which targets that misses. room = calories left under the ceiling. */
  function dayGap(dayPlan, log, targets, pending) {
    const meals = dayPlan.meals || [], p = dayTotals(dayPlan, log), keys = ["kcal", "protein", "carbs", "fat", "fiber"];
    (pending || []).forEach(i => keys.forEach(k => { p[k] += Number((meals[i] || {})[k]) || 0; }));
    keys.forEach(k => { p[k] = Math.round(p[k] * 10) / 10; });
    const rules = [["protein", "protein", "g", targets.proteinMin || targets.protein], ["kcal", "calories", "kcal", targets.kcalLo], ["fiber", "fiber", "g", (targets.fiber || 0) * 0.8], ["carbs", "carbs", "g", (targets.carbs || 0) * 0.7], ["fat", "fat", "g", (targets.fat || 0) * 0.7]];
    const gaps = rules.filter(r => r[3] > 0 && p[r[0]] < r[3]).map(([key, label, unit, min]) => ({ key, label, unit, short: Math.ceil(min - p[key]) }));
    return { projected: p, gaps, room: Math.round((targets.kcalHi || targets.kcal || 0) - p.kcal) };
  }
  /** How much of the gap a change of macros closes (0 to about the number of gaps), minus a penalty for blowing the calorie ceiling. */
  function gapScore(g, delta) {
    const cover = g.gaps.reduce((a, x) => a + Math.min(Math.max(Number(delta[x.key]) || 0, 0), x.short) / x.short, 0);
    return cover - Math.max(0, (Number(delta.kcal) || 0) - Math.max(g.room, 0)) / 200;
  }
  /** Single foods that best close the gap, one serving each. */
  function topUps(g, foods, count) {
    if (!g.gaps.length) return [];
    return foods.map(f => ({ f, score: gapScore(g, f) })).filter(x => x.score >= 0.25).sort((a, b) => b.score - a.score).slice(0, count || 3).map(x => x.f);
  }

  /** What skipping meal i would cost today: protein and calories left for the day with and without it, and how late it is. */
  function skipNudge(dayPlan, log, i, targets, nowMin) {
    const meals = dayPlan.meals || [], m = meals[i] || {}, tot = dayTotals(dayPlan, log);
    const others = meals.reduce((a, x, j) => (j === i || !(x.kcal || x.protein) || (log.meals && log.meals[j]) || (log.mealSkip && log.mealSkip[j]) ? a : { kcal: a.kcal + (x.kcal || 0), protein: a.protein + (x.protein || 0) }), { kcal: 0, protein: 0 });
    const withP = tot.protein + others.protein + (m.protein || 0), withoutP = tot.protein + others.protein;
    const withK = tot.kcal + others.kcal + (m.kcal || 0), withoutK = tot.kcal + others.kcal;
    const gapWith = Math.max(0, targets.proteinMin - withP), gap = Math.max(0, targets.proteinMin - withoutP);
    const kcalGap = Math.max(0, targets.kcalLo - withoutK), at = minutesOf(m.time);
    const hurts = gap - gapWith > 0.5 || kcalGap > 0 && withK >= targets.kcalLo;
    return { kcal: m.kcal || 0, protein: m.protein || 0, proteinLeft: Math.round(gap), kcalShort: Math.round(kcalGap), level: hurts ? "warn" : "ok", late: nowMin != null && at != null && nowMin > at ? nowMin - at : 0, projectedProtein: Math.round(withoutP), projectedKcal: Math.round(withoutK) };
  }

  /** Supplement checklist for a day, built from the meal rows' supplement column. */
  function supplementItems(dayPlan) {
    const items = [];
    (dayPlan.meals || []).forEach(m => {
      if (!m.supp) return;
      m.supp.split(" · ").forEach(s => items.push({ time: m.time, label: s.trim(), key: `${m.keyTime || m.time}|${s.trim()}` }));
    });
    return items;
  }

  /** Daily adherence score (0–100) and the checks behind it. */
  function dailyScore(dayPlan, log, targets) {
    const t = dayTotals(dayPlan, log);
    const supps = supplementItems(dayPlan).filter(s => !/opt\./i.test(s.label));
    const checks = [
      { label: "Protein", ok: t.protein >= targets.proteinMin },
      { label: "Calories in range", ok: t.kcal >= targets.kcalLo * 0.9 && t.kcal <= targets.kcalHi },
      { label: "Water", ok: (log.water || 0) >= targets.water },
      { label: "Steps", ok: (log.steps || 0) >= targets.steps },
      { label: "Sleep", ok: (log.sleep || 0) >= targets.sleep - 0.5 },
      { label: "Supplements", ok: supps.length === 0 || supps.every(s => log.supps && log.supps[s.key]) },
    ];
    if (dayPlan.gym) checks.push({ label: "Workout", ok: !!(log.workout && log.workout.done) });
    const score = Math.round((checks.filter(c => c.ok).length / checks.length) * 100);
    return { score, checks, totals: t };
  }

  /** Monthly cost of each budget line, applying user overrides (price, on/off, weekly food spend). */
  function budget(plan, overrides) {
    const o = overrides || {};
    const supps = plan.supplements.map(s => {
      const price = (o.prices && o.prices[s.id] != null) ? Number(o.prices[s.id]) : s.price;
      const on = (o.enabled && o.enabled[s.id] != null) ? o.enabled[s.id] : !s.optional && !s.prescriptionOnly;
      return { ...s, price, on, monthly: Math.round(price / s.perPack * s.perMonth) };
    });
    const food = plan.food.map(f => {
      const weekly = (o.food && o.food[f.id] != null) ? Number(o.food[f.id]) : f.weekly;
      return { ...f, weekly, monthly: Math.round(weekly * 30 / 7) };
    });
    const suppTotal = supps.filter(s => s.on).reduce((a, s) => a + s.monthly, 0);
    const foodTotal = food.reduce((a, f) => a + f.monthly, 0);
    return { supps, food, suppTotal, foodTotal, total: suppTotal + foodTotal };
  }

  /** Days of supply left for a supplement bought on purchaseKey. */
  function daysLeft(item, purchaseKey, todayKey) {
    if (!purchaseKey) return null;
    const perDay = item.perMonth / 30;
    return Math.round(item.perPack / perDay - daysBetween(purchaseKey, todayKey));
  }

  /** Consecutive days (ending today) whose score meets the threshold. */
  function streak(scoreForKey, todayKey, threshold = 70, maxDays = 365) {
    let n = 0;
    for (let i = 0; i < maxDays; i++) {
      const s = scoreForKey(addDays(todayKey, -i));
      if (s == null || s < threshold) break;
      n++;
    }
    return n;
  }

  /** Streak that forgives one missed day per week (never two in a row), so a single off day doesn't wipe weeks of effort. */
  function streakSoft(scoreForKey, todayKey, threshold = 70, maxDays = 365) {
    let days = 0, saves = 0, sinceSave = 99, prevMiss = false;
    for (let i = 0; i < maxDays; i++) {
      const s = scoreForKey(addDays(todayKey, -i));
      if (s != null && s >= threshold) { days++; sinceSave++; prevMiss = false; continue; }
      if (prevMiss || sinceSave < 6) break;
      saves++; sinceSave = 0; prevMiss = true;
    }
    if (prevMiss) saves--;
    return { days, saves };
  }

  /** Vitamin D3 60K course: weekly for 8 doses, then monthly. */
  function vitaminD(doseKeys, todayKey) {
    const doses = [...doseKeys].sort();
    const n = doses.length;
    const last = doses[n - 1];
    const gap = n < 8 ? 7 : 30;
    const next = last ? addDays(last, gap) : todayKey;
    return { taken: n, phase: n < 8 ? `Weekly course: dose ${Math.min(n + 1, 8)} of 8` : "Monthly maintenance", next, due: next <= todayKey,
             retest: n >= 8 ? "Retest 25-OH vitamin D (8–12 weeks after starting)" : null };
  }


  /** Rest length in seconds from the plan text: '2–3 min' → 150, '60–90 s' → 75, '90 s' → 90. */
  function restSeconds(rest) {
    const m = String(rest).match(/(\d+)(?:\s*[–-]\s*(\d+))?\s*(min|s)/);
    if (!m) return 90;
    const avg = (Number(m[1]) + Number(m[2] || m[1])) / 2;
    return Math.round(m[3] === "min" ? avg * 60 : avg);
  }

  /** Plates to load on EACH side of the bar (greedy, heaviest first). */
  function platesPerSide(total, bar, plates = [25, 20, 15, 10, 5, 2.5, 1.25]) {
    if (!(total > bar)) return { perSide: [], loaded: bar, remainder: 0, underBar: total < bar };
    let side = (total - bar) / 2;
    const out = [];
    [...plates].sort((a, b) => b - a).forEach(p => { while (side + 1e-9 >= p) { out.push(p); side -= p; } });
    const loaded = bar + 2 * out.reduce((a, b) => a + b, 0);
    return { perSide: out, loaded, remainder: Math.round((total - loaded) * 100) / 100, underBar: false };
  }

  /** US Navy body-fat estimate for men (all measurements in cm). */
  function navyBodyFat(heightCm, waistCm, neckCm) {
    if (!(heightCm > 0 && waistCm > 0 && neckCm > 0) || waistCm <= neckCm) return null;
    return 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
  }

  /** Plan targets + manual edits + accumulated check-in calorie changes. */
  function effectiveTargets(base, adjust) {
    const a = adjust || {}, t = { ...base, ...(a.manual || {}) }, d = a.kcalDelta || 0;
    return { ...t, kcal: t.kcal + d, kcalLo: t.kcalLo + d, kcalHi: t.kcalHi + d };
  }

  /** One calorie change per 14 days, so each change gets a fair test. */
  function canAdjust(history, todayKey) {
    const last = (history || [])[(history || []).length - 1];
    return !last || daysBetween(last.date, todayKey) >= 14;
  }

  /** Planned meals with the user's own edits applied (by meal index). */
  function mergeDay(dayPlan, overrides) {
    const o = overrides || {};
    return { ...dayPlan, meals: dayPlan.meals.map((m, i) => (o[i] ? { ...m, ...o[i], edited: true } : m)) };
  }

  function bestSet(sets) {
    return (sets || []).filter(x => x && x.w > 0 && x.r > 0).reduce((b, x) => {
      const e = e1rm(x.w, x.r);
      return !b || e > b.e1 ? { w: x.w, r: x.r, e1: e } : b;
    }, null);
  }

  /** True when this set's estimated 1RM beats every earlier session of the exercise. */
  function isPR(set, history) {
    if (!(set && set.w > 0 && set.r > 0)) return false;
    const prev = (history || []).map(s => bestSet(s.sets)).filter(Boolean);
    return prev.length > 0 && e1rm(set.w, set.r) > Math.max(...prev.map(p => p.e1)) + 1e-9;
  }

  /** PR events across all sessions: { exName: [{date, sets}] } → [{ex, date, w, r, e1}] */
  function findPRs(sessionsByEx) {
    const out = [];
    Object.entries(sessionsByEx).forEach(([ex, sessions]) => {
      let best = null;
      [...sessions].sort((a, b) => (a.date < b.date ? -1 : 1)).forEach(s => {
        const b = bestSet(s.sets);
        if (!b) return;
        if (best && b.e1 > best.e1 + 1e-9) out.push({ ex, date: s.date, w: b.w, r: b.r, e1: b.e1 });
        if (!best || b.e1 > best.e1) best = b;
      });
    });
    return out;
  }

  /** Plain-text weekly summary for WhatsApp. */
  function weeklyReport(r) {
    const days = r.days, logged = days.filter(d => d.logged), n = logged.length || 1;
    const avg = f => Math.round(logged.reduce((a, d) => a + (d[f] || 0), 0) / n);
    const fmt = x => Math.round(x).toLocaleString("en-IN");
    const proteinDays = logged.filter(d => d.protein >= r.targets.proteinMin).length;
    const planned = days.filter(d => d.workoutPlanned).length, done = days.filter(d => d.workoutPlanned && d.workoutDone).length;
    const lines = [`💪 *Gritlab weekly report: ${r.name}*`, `${r.weekLabel} · ${r.rangeLabel}`, ""];
    if (r.weightNow != null) lines.push(`⚖️ Weight: ${r.weightNow.toFixed(1)} kg (7-day avg)${r.weightPrev != null ? ` · ${r.weightNow - r.weightPrev <= 0 ? "" : "+"}${(r.weightNow - r.weightPrev).toFixed(1)} kg vs last week` : ""}`);
    lines.push(`🏋️ Workouts: ${done}/${planned}`);
    lines.push(`🥚 Protein ≥ ${r.targets.proteinMin} g: ${proteinDays}/7 days · avg ${avg("protein")} g`);
    lines.push(`🔥 Calories: avg ${fmt(avg("kcal"))} kcal (target ${fmt(r.targets.kcal)})`);
    lines.push(`👟 Steps: avg ${fmt(avg("steps"))} · 😴 Sleep: avg ${(logged.reduce((a, d) => a + (d.sleep || 0), 0) / n).toFixed(1)} h`);
    lines.push(`✅ Daily score: avg ${avg("score")}% · streak ${r.streak} day${r.streak === 1 ? "" : "s"}`);
    if (r.prs.length) lines.push(`🏆 PRs: ${r.prs.map(p => `${p.ex} ${p.w}×${p.r}`).join(", ")}`);
    if (r.advice) lines.push(`📋 Check-in: ${r.advice}`);
    return lines.join("\n");
  }

  /** Food search: every word must match; names starting with the query rank first. */
  function searchFoods(foods, q, limit = 30) {
    const words = String(q || "").toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const hay = f => `${f.name} ${f.tags || ""}`.toLowerCase();
    return foods.filter(f => words.every(w => hay(f).includes(w)))
      .sort((a, b) => (b.name.toLowerCase().startsWith(words[0]) - a.name.toLowerCase().startsWith(words[0])) || a.name.length - b.name.length)
      .slice(0, limit);
  }

  /** Minutes since midnight for 'HH:MM'; times before 05:00 count as late night of the same day. */
  function minutesOf(t) {
    const m = String(t).match(/(\d{1,2}):(\d{2})/);
    if (!m) return null;
    const v = Number(m[1]) * 60 + Number(m[2]);
    return v < 300 ? v + 1440 : v;
  }

  /** Reminder state for today's timeline: items due but not done, and the next one coming up. */
  /** Cumulative checkpoints (water, steps) collapse to the latest missed one, and several night-prep jobs become a single row. */
  function tidyOverdue(list) {
    const lastOf = kind => list.reduce((a, x) => (x.kind === kind ? x : a), null), night = list.filter(x => x.kind === "night");
    return list.filter(x => !["water", "steps", "night"].includes(x.kind) || (x.kind !== "night" && x === lastOf(x.kind)) || (x.kind === "night" && x === night[0]))
      .map(x => (x.kind === "night" && night.length > 1 ? { ...x, title: `🌙 Night prep: ${night.length} jobs`, detail: night.map(n => String(n.title).replace(/^🌙\s*/, "")).join(" · "), i: "all" } : x));
  }
  function reminders(items, nowMinutes) {
    const now = nowMinutes < 300 ? nowMinutes + 1440 : nowMinutes;
    const timed = items.map(i => ({ ...i, m: minutesOf(i.time) })).filter(i => i.m != null).sort((a, b) => a.m - b.m);
    return { overdue: tidyOverdue(timed.filter(i => i.m <= now && !i.done)), next: timed.find(i => i.m > now) || null };
  }

  /** iCalendar file with repeating reminders (works with Apple, Google and Samsung calendars). */
  function buildICS(name, events) {
    const escTxt = t => String(t).replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    // RFC 5545: lines max 75 bytes; continuation lines start with a space. Fold by UTF-8 bytes and never split an emoji.
    const fold = line => {
      const parts = []; let cur = "", bytes = 0;
      for (const ch of line) {
        const b = unescape(encodeURIComponent(ch)).length;
        if (bytes + b > (parts.length ? 74 : 75)) { parts.push(cur); cur = ch; bytes = b; } else { cur += ch; bytes += b; }
      }
      parts.push(cur);
      return parts.join("\r\n ");
    };
    const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Gritlab//EN", "CALSCALE:GREGORIAN", `X-WR-CALNAME:Gritlab ${escTxt(name)}`];
    events.forEach((e, i) => {
      const [hh, mm] = e.time.split(":");
      const dt = `${e.startKey.replace(/-/g, "")}T${hh}${mm}00`;
      out.push("BEGIN:VEVENT", `UID:fitplan-${name.toLowerCase()}-${i}-${dt}@fitplan`, `DTSTAMP:${dt}`, `DTSTART:${dt}`, `DURATION:PT10M`,
        fold(`SUMMARY:${escTxt(e.title)}`), fold(`DESCRIPTION:${escTxt(e.desc || "")}`), `RRULE:${e.rrule}`,
        "BEGIN:VALARM", "ACTION:DISPLAY", fold(`DESCRIPTION:${escTxt(e.title)}`), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT");
    });
    out.push("END:VCALENDAR");
    return out.join("\r\n") + "\r\n";
  }


  // ---------- rolling 12-week blocks ----------
  /** Block 1, 2, 3… of 12 weeks each, counted from the plan start date. */
  function blockInfo(startKey, k) {
    const abs = programWeek(startKey, k);
    if (abs === 0) return { block: 0, week: 0, abs: 0 };
    return { block: Math.floor((abs - 1) / 12) + 1, week: ((abs - 1) % 12) + 1, abs };
  }
  /** Block 1: ramp-in weeks 1–2, deloads in weeks 7 and 12. Later blocks: deload every 6th week. */
  function blockPhase(block, week) {
    if (block <= 0) return "normal";
    if (block === 1) return phase(week);
    return week === 6 || week === 12 ? "deload" : "normal";
  }
  /** Strength target for a block: block 1 uses the plan; later blocks build on your best top set with smaller jumps. */
  function blockTarget(ex, block, bestTop) {
    if (ex.target == null) return null;
    if (block <= 1) return ex.target;
    const base = Math.max(bestTop || 0, ex.target), inc = increment(ex, base);
    const gain = (ex.target / ex.start - 1) * Math.pow(0.7, block - 1);
    return Math.max(roundTo(base * (1 + gain), inc), base + inc);
  }
  /** Calorie targets for the block goal, from a maintenance estimate. */
  function goalCalories(maintenance, goal) {
    const off = { cut: -550, maintain: 0, bulk: 250 }[goal] || 0, kcal = Math.round((maintenance + off) / 10) * 10;
    return { kcal, kcalLo: kcal - (goal === "maintain" ? 100 : 50), kcalHi: kcal + 100 };
  }

  // ---------- adaptive maintenance (MacroFactor-style) ----------
  /**
   * Maintenance ≈ average logged intake − (weight slope × 7,700 kcal/kg).
   * The slope is a least-squares line through the raw weigh-ins: it ignores day-to-day water noise
   * without the lag a moving average adds during steady loss.
   * intakes: [{date, kcal}] (days with food logged) · weighIns: [{date, value}] (raw morning weights).
   */
  function adaptiveTDEE(intakes, weighIns, endKey, days = 21) {
    const from = addDays(endKey, -(days - 1));
    const food = intakes.filter(x => x.date >= from && x.date <= endKey && x.kcal > 0);
    const wts = weighIns.filter(x => x.date >= from && x.date <= endKey);
    if (food.length < 10 || wts.length < 8) return null;
    const xs = wts.map(p => daysBetween(from, p.date)), ys = wts.map(p => p.value);
    if (Math.max(...xs) - Math.min(...xs) < 10) return null;
    const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
    const slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
    const avgIntake = food.reduce((a, x) => a + x.kcal, 0) / food.length;
    return { tdee: Math.round((avgIntake - slope * 7700) / 10) * 10, avgIntake: Math.round(avgIntake),
             weeklyChange: slope * 7, days: food.length, confidence: food.length >= 17 && wts.length >= 14 ? "high" : "medium" };
  }

  // ---------- muscle volume ----------
  const MUSCLE_RULES = [
    [/bench dips/i, { Triceps: 1, Chest: 0.5, Shoulders: 0.5 }], [/dips/i, { Chest: 1, Shoulders: 0.5, Triceps: 0.5 }],
    [/bench|chest fly|cable fly/i, { Chest: 1, Triceps: 0.5, Shoulders: 0.5 }], [/incline.*press/i, { Chest: 1, Shoulders: 0.5, Triceps: 0.5 }], [/overhead press|shoulder press/i, { Shoulders: 1, Triceps: 0.5 }],
    [/lateral raise/i, { Shoulders: 1 }], [/face pull|rear-delt/i, { Shoulders: 1, Back: 0.5 }],
    [/pushdown|triceps|skull/i, { Triceps: 1 }], [/straight-arm/i, { Back: 1 }],
    [/row|pulldown|pull-ups/i, { Back: 1, Biceps: 0.5 }], [/leg curl/i, { Hamstrings: 1 }], [/curl/i, { Biceps: 1 }],
    [/romanian/i, { Hamstrings: 1, Glutes: 1 }], [/deadlift/i, { Hamstrings: 1, Glutes: 1, Back: 0.5 }],
    [/squat|leg press/i, { Quads: 1, Glutes: 0.5 }], [/leg extension/i, { Quads: 1 }],
    [/hip thrust/i, { Glutes: 1, Hamstrings: 0.5 }], [/calf/i, { Calves: 1 }], [/plank|leg raise/i, { Abs: 1 }],
  ];
  const MUSCLE_RANGE = { Chest: [10, 20], Back: [10, 20], Shoulders: [10, 20], Biceps: [8, 16], Triceps: [8, 16], Quads: [10, 20], Hamstrings: [8, 16], Glutes: [8, 16], Calves: [6, 16], Abs: [6, 16] };
  function musclesFor(name) { const r = MUSCLE_RULES.find(([re]) => re.test(name)); return r ? r[1] : {}; }
  /** One answer for "which muscles does this exercise train": its curated weighted map when it has one, else the name rules. ex = the exercise record, if known. */
  function resolveMuscles(name, ex) { return ex && ex.muscleMap && Object.keys(ex.muscleMap).length ? ex.muscleMap : musclesFor(name); }
  /** Weighted hard sets per muscle: sessions = [{ex, sets}] (only sets with reps count). */
  function muscleVolume(sessions) {
    const v = Object.fromEntries(Object.keys(MUSCLE_RANGE).map(m => [m, 0]));
    sessions.forEach(s => {
      const n = (s.sets || []).filter(x => x && x.r > 0).length;
      Object.entries(s.muscles || resolveMuscles(s.ex, s.exRec)).forEach(([m, f]) => { if (m in v) v[m] += n * f; });
    });
    return Object.entries(v).map(([m, sets]) => ({ muscle: m, sets: Math.round(sets * 10) / 10, lo: MUSCLE_RANGE[m][0], hi: MUSCLE_RANGE[m][1] }));
  }

  /** Warm-up ramp for a working weight: empty bar, then ~50%, 70%, 85%. */
  function warmupSets(work, bar, inc = 2.5) {
    if (!(work > 0)) return [];
    const out = [];
    if (bar > 0 && work >= bar + 15) out.push({ w: bar, r: 10 });
    [[0.5, 8], [0.7, 5], [0.85, 2]].forEach(([p, r]) => {
      const w = Math.max(bar, roundTo(work * p, inc));
      if (w < work && (!out.length || w > out[out.length - 1].w)) out.push({ w, r });
    });
    return out;
  }

  // ---------- badges ----------
  const BADGES = [
    ["streak", "🔥", "Streak", "days in a row ≥ 70%", [3, 7, 14, 30]], ["workouts", "🏋️", "Workouts", "workouts done", [1, 10, 25, 50, 72, 100]],
    ["prs", "🏆", "Records", "personal records", [1, 10, 25, 50]], ["proteinDays", "🥚", "Protein", "days at protein target", [7, 30, 60]],
    ["stepDays", "👟", "Steps", "days at step target", [7, 30, 60]], ["waterDays", "💧", "Hydration", "days at water target", [7, 30]],
    ["kgLost", "⚖️", "Weight down", "kg lost (7-day avg)", [1, 3, 5]], ["blocks", "🎓", "Blocks", "12-week blocks finished", [1, 2, 4]],
  ];
  /** Every badge tier with earned/progress, from summary stats. */
  function badges(stats) {
    return BADGES.flatMap(([key, icon, name, desc, tiers]) => tiers.map(need => {
      const v = stats[key] || 0;
      return { id: `${key}-${need}`, icon, name: `${name} ${need}`, desc: `${need} ${desc}`, earned: v >= need, progress: Math.min(1, v / need), value: v, need };
    }));
  }
  /** Longest run of consecutive dates (sorted keys) that pass. */
  function bestStreak(keys, pass) {
    let best = 0, cur = 0, prev = null;
    [...keys].sort().forEach(k => {
      if (!pass(k)) { cur = 0; prev = k; return; }
      cur = prev && daysBetween(prev, k) === 1 && cur > 0 ? cur + 1 : 1; prev = k; best = Math.max(best, cur);
    });
    return best;
  }

  // ---------- partner challenge ----------
  const CHALLENGES = [["workouts", "🏋️ Workouts"], ["proteinDays", "🥚 Protein days"], ["stepDays", "👟 Step days"], ["waterDays", "💧 Water days"], ["avgScore", "✅ Avg score"], ["prs", "🏆 PRs"]];
  /** Head-to-head for the week: each category won by the higher number (ties count for nobody). */
  function challenge(me, them) {
    const rows = CHALLENGES.map(([k, label]) => {
      const a = me[k] || 0, b = them[k] || 0;
      return { key: k, label, me: a, them: b, winner: a > b ? "me" : b > a ? "them" : "tie" };
    });
    const mine = rows.filter(r => r.winner === "me").length, theirs = rows.filter(r => r.winner === "them").length;
    return { rows, mine, theirs, result: mine > theirs ? "me" : theirs > mine ? "them" : "tie" };
  }

  /** Short daily check-in message for the WhatsApp group. */
  function checkinText(c) {
    const ok = b => (b ? "✅" : "⬜");
    const fmt = n => Math.round(n).toLocaleString("en-IN");
    return [`💪 *${c.name}'s check-in*: ${c.dateLabel}`,
      `${ok(c.protein >= c.proteinMin)} Protein ${fmt(c.protein)}/${fmt(c.proteinMin)} g`,
      `${ok(c.kcal >= c.kcalLo && c.kcal <= c.kcalHi)} Calories ${fmt(c.kcal)} kcal (target ${fmt(c.kcalTarget)})`,
      `${ok(c.steps >= c.stepsTarget)} Steps ${fmt(c.steps)}/${fmt(c.stepsTarget)}`,
      `${ok(c.water >= c.waterTarget)} Water ${c.water.toFixed(2)}/${c.waterTarget} L`,
      c.workout ? `${ok(c.workoutDone)} ${c.workout}` : "😌 Rest day",
      ...(c.prs && c.prs.length ? [`🏆 PR: ${c.prs.join(", ")}`] : []),
      ...(c.weight ? [`⚖️ ${c.weight} kg`] : []),
      `Score: ${c.score}%`].join("\n");
  }

  const api = { dateKey, parseKey, addDays, daysBetween, weekdayKey, programWeek, phase, setsFor, increment, roundTo, e1rm,
                suggestWeight, rampWeights, setCheck, movingAverage, weeklyRate, checkinAdvice, dayTotals, dayGap, gapScore, topUps, skipNudge, supplementItems, dailyScore, budget, daysLeft,
                streak, streakSoft, vitaminD, restSeconds, platesPerSide, navyBodyFat, effectiveTargets, canAdjust, mergeDay,
                bestSet, isPR, findPRs, weeklyReport, searchFoods, minutesOf, reminders, buildICS,
                blockInfo, blockPhase, blockTarget, goalCalories, adaptiveTDEE, musclesFor, resolveMuscles, muscleVolume, warmupSets, badges, bestStreak, challenge, checkinText };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Logic = api;
})(typeof window !== "undefined" ? window : globalThis);
