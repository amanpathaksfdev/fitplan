/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Recovery check-in (readiness → lighter session / deload week) and strength levels vs bodyweight standards. */
const REC_ROWS = [["sleep", "bed", "Sleep", ["Awful", "Poor", "OK", "Good", "Great"]], ["sore", "pulse", "Soreness", ["None", "Mild", "Some", "Sore", "Very"]], ["energy", "bolt", "Energy", ["Drained", "Low", "OK", "Good", "Great"]]];

/** The session type for a day: the week's phase, made lighter if the check-in's advice was applied. */
function dayPhase(k) {
  const ph = weekInfo(k).ph, r = getLog(k).recovery || {};
  return r.applied ? Recovery.strongerPhase(ph, r.applied) : ph;
}
function readinessOn(k) { return Recovery.readiness(getLog(k).recovery); }

function recoveryCard(k) {
  const r = getLog(k).recovery || {}, rd = Recovery.readiness(r), wo = workoutOn(k), lighter = rd && (rd.mode === "light" || rd.mode === "recover");
  const rows = REC_ROWS.map(([f, ic, label, opts]) => `<div class="recrow"><span class="rl">${icon(ic, 16, 2.2)}${label}</span><div class="chips">${(f === "sore" ? opts.map((o, i) => [o, i + 1]).reverse() : opts.map((o, i) => [o, i + 1])).map(([o, v]) => `<button class="chip ${r[f] === v ? "sel" : ""}" data-act="recSet" data-f="${f}" data-v="${v}">${o}</button>`).join("")}</div></div>`).join("")
    + `<div class="tiny mut" style="margin-top:2px">Worst on the left, best on the right in every row.</div><div class="row" style="margin-top:6px;gap:8px"><label class="small" style="flex:1">Hours slept <input type="number" inputmode="decimal" step="0.5" data-rec="hours" value="${r.hours || ""}" placeholder="e.g. 7" style="width:80px;display:inline-block"></label>
      <button class="chip ${r.pain ? "sel" : ""}" data-act="recPain">⚠️ Sharp / joint pain</button></div>`;
  if (!rd) return `<h2>🔋 Recovery check-in</h2><div class="tiny mut" style="margin-bottom:6px">10 seconds each morning. It tunes today's session${wo ? ` (${esc(wo.title)})` : ""} and spots when you need a deload week.</div>${rows}`;
  const applied = r.applied && wo;
  return `<div class="row between"><h2 style="margin:0">🔋 Recovery score</h2><span class="badge ${rd.level}">${esc(rd.label)}</span></div>
    <div class="row" style="gap:12px;margin-top:6px">${ring(rd.score)}<div class="small" style="flex:1">${esc(wo ? rd.text : rd.mode === "go" ? "Well recovered. Enjoy the rest day." : "Rest day today: walk, stretch and get to bed on time.")}</div></div>
    ${wo && lighter ? (applied ? `<div class="note good" style="margin-top:8px">✓ <b>${r.applied === "light" ? "Lighter" : "Recovery"} session is on.</b> The Train tab shows fewer sets and lighter weights. <button class="chip" data-act="recUndo">Undo</button></div>`
      : `<button class="btn full" style="margin-top:8px" data-act="recApply" data-v="${rd.mode}">Use the ${rd.mode === "light" ? "lighter" : "recovery"} session today</button>`) : ""}
    ${wo && rd.mode === "recover" ? `<button class="btn full okb" style="margin-top:8px" data-act="flowStart" data-kind="rest">🧘 Or do a ${routineFor("rest", k).minutes}-min mobility routine instead</button>` : ""}
    ${rd.tips.length ? `<ul class="small" style="margin:8px 0 0 16px;padding:0">${rd.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    <details style="margin-top:6px"><summary class="small">Change today's answers</summary>${rows}</details>`;
}

// ---------- deload week ----------
function deloadState(k) {
  const scores = Array.from({ length: 14 }, (_, i) => L.addDays(k, -i)).map(d => ({ date: d, score: (readinessOn(d) || {}).score })).filter(s => s.score != null);
  let lastDeload = null, plannedSoon = null;
  for (let i = 1; i <= 21; i++) { const d = L.addDays(k, -i); if (weekInfo(d).ph === "deload") { lastDeload = d; break; } }
  for (let i = 1; i <= 7; i++) { const d = L.addDays(k, i); if (weekInfo(d).ph === "deload") { plannedSoon = d; break; } }
  const byEx = {};
  Object.keys(D().logs).sort().forEach(d => Object.entries((D().logs[d].workout || {}).sets || {}).forEach(([ex, sets]) => (byEx[ex] = byEx[ex] || []).push({ date: d, sets: (sets || []).filter(Boolean) })));
  return Recovery.deloadAdvice(scores, k, { inDeload: weekInfo(k).ph === "deload", lastDeload, plannedSoon, liftDrops: Recovery.liftDrops(byEx, k), snoozedUntil: D().deloadSnooze });
}
function deloadCard(k) {
  const a = deloadState(k);
  if (a.why === "planned-soon") return `<div class="note info">🔋 Your recovery score has been low, but a planned deload starts <b>${fmtDate(a.plannedSoon)}</b>. Hold steady until then: use lighter sessions on bad days.</div>`;
  if (!a.suggest) return "";
  return `<div class="card deload"><h2>🛌 Time for a deload week?</h2><div class="small">${esc(a.reason)}</div>
    <div class="small" style="margin-top:6px">A deload is a week at <b>half the sets and about 10% lighter</b>. Fatigue drops, and you usually come back stronger. Your next planned deload adjusts around it.</div>
    ${goalMode() === "cut" ? `<div class="tiny mut" style="margin-top:4px">Dieting makes recovery harder. Eating at maintenance (+300–500 kcal) during the deload week helps.</div>` : ""}
    <div class="row wrap" style="margin-top:8px"><button class="btn okb" data-act="deloadSet" data-v="this">Deload this week</button><button class="btn sec" data-act="deloadSet" data-v="next">From next Monday</button><button class="btn ghost" data-act="deloadSnooze">Not now</button></div></div>`;
}

function recoveryTrendCard(k) {
  const days = Array.from({ length: 28 }, (_, i) => L.addDays(k, i - 27)), vals = days.map(d => (readinessOn(d) || {}).score || 0), got = vals.filter(Boolean);
  const wk = [0, 1, 2, 3].map(w => { const xs = vals.slice(w * 7, w * 7 + 7).filter(Boolean); return xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : "—"; });
  return `<div class="card"><h2>🔋 Recovery score (28 days)</h2>${got.length ? barChart({ items: days.map((d, i) => ({ label: L.parseKey(d).getDate(), value: vals[i] })), band: [70, 100] })
    + `<div class="tiny mut">Green = 70+ (good to go). Weekly averages: ${wk.join(" → ")}. Two weeks below 55 triggers a deload suggestion.</div>`
    : `<div class="small mut">Do the morning check-in on the Today tab to see your recovery trend.</div>`}</div>`;
}

// ---------- strength levels ----------
function bodyweightNow() { const w = latest("weight"); return w ? w.value : (P().profile || {}).weight || P().bwStart; }
function liftSessions() {
  const by = {};
  Object.keys(D().logs).sort().forEach(d => Object.entries((D().logs[d].workout || {}).sets || {}).forEach(([ex, sets]) => {
    const id = Strength.liftOf(ex), ok = (sets || []).filter(x => x && x.w > 0 && x.r > 0);
    if (!id || !ok.length) return;
    const list = by[id] = by[id] || [], last = list[list.length - 1];
    if (last && last.date === d) last.sets.push(...ok); else list.push({ date: d, sets: ok.slice() });
  }));
  return by;
}
function strengthRows() {
  const pr = P().profile || {}, who = { sex: pr.sex, age: pr.age, weight: bodyweightNow() }, by = liftSessions();
  const inPlan = new Set(allExercises().map(e => Strength.liftOf(e.name)).filter(Boolean));
  return Strength.ORDER.filter(id => by[id] || inPlan.has(id)).map(id => {
    const sessions = by[id] || [], pts = Strength.series(sessions), best = pts.reduce((m, p) => Math.max(m, p.value), 0), stds = Strength.standards(id, who);
    const lastS = sessions[sessions.length - 1], workW = lastS ? Math.max(...lastS.sets.map(x => x.w)) : 0;
    return { id, name: Strength.LIFTS[id].name, pts, best, stds, cls: best ? Strength.classify(best, stds, workW) : null, workW, gain: Strength.weeklyGain(pts, TODAY), perDb: Strength.LIFTS[id].kind === "db" };
  });
}
const weeksText = n => `${n} week${n === 1 ? "" : "s"}`;
const LEVEL_COLORS = ["#a5a9c8", "#4dabf7", "#12b886", "#f59f00", "#f03e3e"];
function levelBar(row) {
  const W = 600, H = 34, max = row.stds[4].kg * 1.08, x = v => 4 + (Math.min(v, max) / max) * (W - 8);
  let g = row.stds.map((s, i) => { const x0 = x(s.kg), x1 = i < 4 ? x(row.stds[i + 1].kg) : W - 4; return `<rect x="${x0}" y="8" width="${x1 - x0}" height="12" fill="${LEVEL_COLORS[i]}" opacity=".85"/>`; }).join("");
  g = `<rect x="4" y="8" width="${x(row.stds[0].kg) - 4}" height="12" fill="var(--chip)"/>` + g;
  if (row.pts.length > 1) g += `<line x1="${x(row.pts[0].value)}" x2="${x(row.pts[0].value)}" y1="4" y2="24" stroke="var(--mut)" stroke-width="2" stroke-dasharray="3 2"/>`;
  if (row.best) g += `<polygon points="${x(row.best) - 7},0 ${x(row.best) + 7},0 ${x(row.best)},9" fill="var(--ink)"/><line x1="${x(row.best)}" x2="${x(row.best)}" y1="6" y2="24" stroke="var(--ink)" stroke-width="2.5"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(row.cls ? row.cls.level : "not logged")}">${g}</svg>`;
}
function strengthLevelsCard() {
  const rows = strengthRows(), pr = P().profile || {};
  if (!rows.length) return "";
  const each = r => (r.perDb ? " per DB" : "");
  return `<div class="card"><h2>🏅 Strength levels</h2><div class="tiny mut" style="margin-bottom:4px">Your best estimated 1-rep max vs standards for a ${pr.sex === "female" ? "woman" : "man"} of ${r1(bodyweightNow())} kg${pr.age > 40 ? ` aged ${pr.age}` : ""}. Tap a lift for its chart.</div>
    <div class="lvlegend tiny">${Strength.LEVELS.map((l, i) => `<span><i style="background:${LEVEL_COLORS[i]}"></i>${l}</span>`).join("")}</div>
    ${rows.map(r => `<div class="lvl" data-act="strengthOpen" data-id="${r.id}"><div class="row between"><b class="small">${esc(r.name)}</b>
      ${r.cls ? `<span class="small"><span class="badge" style="background:${r.cls.index >= 0 ? LEVEL_COLORS[r.cls.index] : "var(--chip)"};color:${r.cls.index >= 0 ? "#fff" : "var(--mut)"}">${esc(r.cls.level)}</span> ${r1(r.best)} kg${each(r)}</span>` : `<span class="tiny mut">not logged yet ›</span>`}</div>
      ${levelBar(r)}${r.cls && r.cls.next ? `<div class="tiny mut">${esc(r.cls.next.level)} at ${r.cls.next.kg} kg${each(r)}: +${r.cls.toNext} kg to go${r.gain > 0.05 ? ` · about ${weeksText(Math.max(1, Math.ceil(r.cls.toNext / r.gain)))} at your current pace` : ""}</div>` : r.cls ? `<div class="tiny mut">Elite. Top 5% of lifters 👑</div>` : ""}</div>`).join("")}
    <p class="tiny mut">Standards are approximate, based on large lifter databases (strengthlevel.com style) and scaled for bodyweight. 1-rep max is estimated from your sets of 1–12 reps, so there's no need to test a real max.</p></div>`;
}
function strengthSheet(id) {
  const r = strengthRows().find(x => x.id === id);
  if (!r) return;
  const each = r.perDb ? " per DB" : "", cur = r.cls ? r.cls.index : -1;
  const lines = r.stds.filter((s, i) => i >= cur && i <= cur + 2).map(s => ({ value: s.kg, color: LEVEL_COLORS[Strength.LEVELS.indexOf(s.level)], label: s.level }));
  const nextTip = r.cls && r.cls.next ? (r.cls.repsToNext ? `For example, <b>${r.workW} kg × ${r.cls.repsToNext}</b> reps gets you there, or add weight and keep the reps.` : `That's about <b>${Math.round(r.cls.next.kg / (1 + 8 / 30) / 2.5) * 2.5} kg × 8</b>. Keep adding weight with double progression.`) : "";
  openSheet(`<div class="row between"><h2 style="margin:0">🏅 ${esc(r.name)}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    ${r.cls ? `<div class="grid3" style="margin:8px 0">${kpi("Level", r.cls.level, r.cls.index >= 0 ? `stronger than ~${Strength.LEVEL_PCT[r.cls.index]}%` : "keep going")}${kpi("Best e1RM", r1(r.best) + " kg", each.trim())}${kpi("Bodyweight ×", (r.best / bodyweightNow()).toFixed(2), "")}</div>
      ${r.pts.length ? lineChart({ from: r.pts[0].date, to: [L.addDays(r.pts[0].date, 28), TODAY].sort()[1], series: [{ points: r.pts, color: accent(), dots: true }], hlines: lines }) : ""}
      ${r.cls.next ? `<div class="note info" style="margin-top:6px"><b>Next: ${esc(r.cls.next.level)} at ${r.cls.next.kg} kg${each}</b> (+${r.cls.toNext} kg). ${nextTip}${r.gain > 0.05 ? ` At your current pace (+${r1(r.gain)} kg a week) that's about <b>${weeksText(Math.max(1, Math.ceil(r.cls.toNext / r.gain)))}</b>.` : r.gain != null ? " Progress has stalled lately. Check sleep, protein and rep targets." : ""}</div>` : `<div class="note good">👑 Elite level, top 5% of lifters.</div>`}`
      : `<div class="note info" style="margin-top:8px">Log a set of 1–12 reps on the Train tab to see your level.</div>`}
    <h3>Standards for you (1-rep max${each})</h3><table><tr><th>Level</th><th class="r">kg</th><th class="r">× bodyweight</th></tr>
      ${r.stds.map((s, i) => `<tr ${i === cur ? 'style="font-weight:700"' : ""}><td><i class="dot" style="background:${LEVEL_COLORS[i]}"></i> ${s.level}${i === cur ? " ← you" : ""}</td><td class="r">${s.kg}</td><td class="r">${(s.kg / bodyweightNow()).toFixed(2)}</td></tr>`).join("")}</table>
    <p class="tiny mut">Beginner ≈ first months of training · Novice ≈ 6–12 months · Intermediate ≈ 2+ years of steady training · Advanced ≈ 5+ years · Elite ≈ competitive. ${id === "legpress" ? "Leg press machines vary a lot, so treat this one loosely." : ""}</p>`);
}
