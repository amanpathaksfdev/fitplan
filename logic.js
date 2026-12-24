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
    if (ph === "deload") return Math.ceil(n / 2);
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
  function suggestWeight(ex, history, ph) {
    if (ex.start == null) return { weight: null, reason: ex.startLabel };
    const sessions = (history || []).filter(s => s.sets && s.sets.some(x => x.w > 0 && x.r > 0));
    let weight, reason;
    if (!sessions.length) {
      weight = ex.start;
      reason = "Starting weight from your plan";
    } else {
      const last = sessions[sessions.length - 1];
      const done = last.sets.filter(x => x.w > 0 && x.r > 0);
      const top = Math.max(...done.map(x => x.w));
      const atTop = done.filter(x => x.w === top);
      if (atTop.length >= Math.min(ex.n, 2) && atTop.every(x => x.r >= ex.hi)) {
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
    }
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

  /** Calories/protein eaten today from ticked planned meals plus extra foods. */
  function dayTotals(dayPlan, log) {
    let kcal = 0, protein = 0;
    (dayPlan.meals || []).forEach((m, i) => { if (log.meals && log.meals[i]) { kcal += m.kcal; protein += m.protein; } });
    (log.extra || []).forEach(f => { kcal += Number(f.kcal) || 0; protein += Number(f.protein) || 0; });
    return { kcal, protein };
  }

  /** Supplement checklist for a day, built from the meal rows' supplement column. */
  function supplementItems(dayPlan) {
    const items = [];
    (dayPlan.meals || []).forEach(m => {
      if (!m.supp) return;
      m.supp.split(" · ").forEach(s => items.push({ time: m.time, label: s.trim(), key: `${m.time}|${s.trim()}` }));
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
    const lines = [`💪 *FitPlan weekly report: ${r.name}*`, `${r.weekLabel} · ${r.rangeLabel}`, ""];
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
  function reminders(items, nowMinutes) {
    const now = nowMinutes < 300 ? nowMinutes + 1440 : nowMinutes;
    const timed = items.map(i => ({ ...i, m: minutesOf(i.time) })).filter(i => i.m != null).sort((a, b) => a.m - b.m);
    return { overdue: timed.filter(i => i.m <= now && !i.done), next: timed.find(i => i.m > now) || null };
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
    const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FitPlan//EN", "CALSCALE:GREGORIAN", `X-WR-CALNAME:FitPlan ${escTxt(name)}`];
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

  const api = { dateKey, parseKey, addDays, daysBetween, weekdayKey, programWeek, phase, setsFor, increment, roundTo, e1rm,
                suggestWeight, movingAverage, weeklyRate, checkinAdvice, dayTotals, supplementItems, dailyScore, budget, daysLeft,
                streak, vitaminD, restSeconds, platesPerSide, navyBodyFat, effectiveTargets, canAdjust, mergeDay,
                bestSet, isPR, findPRs, weeklyReport, searchFoods, minutesOf, reminders, buildICS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Logic = api;
})(typeof window !== "undefined" ? window : globalThis);
