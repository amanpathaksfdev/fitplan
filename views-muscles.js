/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Muscle maps: targets per exercise and workout, muscle recovery heatmap, weekly volume heatmap. */
const LIB_BY_ID = Object.fromEntries((window.EXLIB || []).map(e => [e.id, e]));
const LIB_BY_NAME = Object.fromEntries((window.EXLIB || []).map(e => [e.n, e]));
function musclesOf(ex) {
  if (!ex) return { primary: [], secondary: [] };
  const db = (window.EXDB || {})[ex.name], lib = ex.lib ? LIB_BY_ID[ex.id] : db && db.fedb ? LIB_BY_ID[db.fedb] : LIB_BY_NAME[ex.name];
  return Body.musclesFor(ex, lib);
}
const exByName = name => findEx(name) || (window.EXDB || {})[name] || (LIB_BY_NAME[name] && libToExercise(LIB_BY_NAME[name]));

function muscleChips(m) {
  return m.primary.map(x => `<span class="chip mp">${esc(Body.label(x))}</span>`).join("") + m.secondary.map(x => `<span class="chip ms">${esc(Body.label(x))}</span>`).join("");
}
/** Body map + muscle names for one exercise (how-to, library, focus). */
function targetBlock(ex, compact) {
  const m = musclesOf(ex);
  if (!m.primary.length) return "";
  return `<div class="tgt ${compact ? "compact" : ""}">${Body.svg({ ...m, views: compact ? "auto" : "both", labels: !compact })}
    <div><div class="tiny mut">${compact ? "Targets" : "Muscles worked"}</div><div class="chips" style="margin-top:4px">${muscleChips(m)}</div>
    ${compact ? "" : `<div class="tiny mut" style="margin-top:6px"><i class="sw p"></i>Main · <i class="sw s"></i>Also works</div>`}</div></div>`;
}
const miniMap = ex => { const m = musclesOf(ex); return m.primary.length ? `<div class="exmap">${Body.svg({ ...m, views: "auto", cls: "mini" })}</div>` : ""; };

// ---------- recovery heatmap ----------
function trainedSessions(k, days) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = L.addDays(k, -i), l = D().logs[d];
    if (!l || !l.workout) continue;
    Object.entries(l.workout.sets || {}).forEach(([name, sets]) => {
      const n = (sets || []).filter(x => x && x.r > 0).length;
      if (n) out.push({ date: d, ex: name, sets: n, muscles: musclesOf(exByName(name) || { name }) });
    });
  }
  return out;
}
const nowFor = k => (k === TODAY ? Date.now() : new Date(k + "T23:59:00").getTime());
function muscleRecovery(k, atMs) { return Body.recovery(trainedSessions(k, 6), atMs || nowFor(k)); }
const REC_COLORS = [[0.4, "#f03e3e", "Fatigued"], [0.7, "#ff8a5b", "Recovering"], [0.9, "#fcc419", "Almost"], [1.01, "#a6e9d5", "Ready"]];
const recColor = pct => REC_COLORS.find(([lim]) => pct < lim)[1];
function hoursUntilFresh(k, muscle) {
  const t0 = nowFor(k), s = trainedSessions(k, 6);
  for (let h = 2; h <= 96; h += 2) { const r = Body.recovery(s, t0 + h * 36e5)[muscle]; if (!r || r.pct >= 0.9) return h; }
  return 96;
}
/** Muscles today's workout leans on that aren't recovered yet. */
function recoveryClashes(k, wo) {
  if (!wo) return [];
  const rec = muscleRecovery(k), prim = [...new Set(wo.exercises.flatMap(e => musclesOf(e).primary))];
  return prim.filter(m => rec[m] && rec[m].pct < 0.6).map(m => ({ m, pct: rec[m].pct, hours: rec[m].hours }));
}
function muscleRecoveryCard(k) {
  const rec = muscleRecovery(k), list = Object.entries(rec).sort((a, b) => a[1].pct - b[1].pct);
  if (!list.length) return "";
  const fill = Object.fromEntries(list.map(([m, r]) => [m, recColor(r.pct)])), wo = workoutOn(k), clash = recoveryClashes(k, wo);
  const sore = list.filter(([, r]) => r.pct < 0.9).slice(0, 3);
  return `<div class="card"><h2>🧍 Muscle recovery</h2>
    <div class="tgt">${Body.svg({ fill, labels: true })}<div>
      ${sore.length ? sore.map(([m, r]) => `<div class="recm"><i style="background:${recColor(r.pct)}"></i><b>${esc(Body.label(m))}</b><span>${Math.round(r.pct * 100)}% · fresh in ~${hoursUntilFresh(k, m)} h</span></div>`).join("")
        : `<div class="small">Everything you trained recently is recovered. Go hard today 💪</div>`}
      <div class="lvlegend tiny" style="margin-top:8px">${REC_COLORS.map(([, c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div></div></div>
    ${clash.length ? `<div class="note" style="margin:8px 0 0">⚠️ Today's ${esc(wo.title)} hits <b>${clash.map(c => `${esc(Body.label(c.m))} (${Math.round(c.pct * 100)}%)`).join(", ")}</b>, which ${clash.length > 1 ? "are" : "is"} still recovering. Warm up longer and go lighter on ${clash.length > 1 ? "those" : "that muscle"}, or swap the order.</div>` : ""}
    <div class="tiny mut" style="margin-top:6px">Estimated from the sets you logged in the last 5 days: big muscles need about 72 h, small ones about 48 h.</div></div>`;
}

// ---------- workout + weekly volume ----------
function workoutTargetsCard(wo, k) {
  const ms = wo.exercises.map(musclesOf), p = new Set(ms.flatMap(m => m.primary)), s = new Set(ms.flatMap(m => m.secondary).filter(m => !p.has(m)));
  const clash = recoveryClashes(k, wo);
  return `<div class="card"><h2>🎯 Today's targets</h2><div class="tgt">${Body.svg({ primary: [...p], secondary: [...s], labels: true })}
    <div><div class="chips">${muscleChips({ primary: [...p], secondary: [...s] })}</div>
    ${clash.length ? `<div class="tiny" style="margin-top:8px;color:var(--warn)">⚠️ Still recovering: ${clash.map(c => `${esc(Body.label(c.m))} ${Math.round(c.pct * 100)}%`).join(", ")}</div>` : `<div class="tiny" style="margin-top:8px;color:var(--ok)">✓ Target muscles are recovered</div>`}</div></div></div>`;
}
const VOL_COLORS = [[0.1, null, "None"], [10, "#fcc419", "Under 10"], [20.01, "#12b886", "10–20 sets (sweet spot)"], [Infinity, "#ff6b4a", "20+"]];
function volumeMap(k) {
  const sets = Body.weeklySets(trainedSessions(k, 7)), fill = {};
  Object.entries(sets).forEach(([m, n]) => { const c = VOL_COLORS.find(([lim]) => n < lim)[1]; if (c) fill[m] = c; });
  if (!Object.keys(fill).length) return "";
  return `<div class="tgt">${Body.svg({ fill, labels: true })}<div class="lvlegend tiny" style="flex-direction:column;gap:6px">${VOL_COLORS.slice(1).map(([, c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}<span class="mut">Hard sets per muscle this week, with secondary muscles counted as half.</span></div></div>`;
}
