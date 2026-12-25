/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Retention features: day wrap-up, "on this day", weekly check-in, couple goal and milestone cards. */
const wrapCfg = () => Object.assign({ on: true, at: "20:00" }, D().wrap || {});
const nowMinutes = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };

/** The Monday of the week a check-in covers: this week on Sunday, the one just ended on Monday. */
function reviewWeek(k) { const d = L.weekdayKey(k); return d === "Sun" ? weekStartOf(k) : d === "Mon" ? L.addDays(weekStartOf(k), -7) : null; }
const reviewDue = k => { const w = reviewWeek(k); return !!w && !(D().reviewed || []).includes(w); };

function dayWinData(k) {
  const l = getLog(k), t = targets(), tot = L.dayTotals(dayPlan(k), l);
  return Moments.dayWin({ protein: tot.protein, proteinMin: t.proteinMin, steps: l.steps || 0, stepsTarget: t.steps, water: l.water || 0, waterTarget: t.water, workoutPlanned: !!workoutOn(k), workoutDone: !!(l.workout && l.workout.done) });
}

// ---------- couple goal ----------
function duoData() {
  const wk = weekStartOf(TODAY), days = Array.from({ length: 7 }, (_, i) => L.addDays(wk, i));
  const count = logs => days.filter(d => logs[d] && logs[d].workout && logs[d].workout.done).length;
  const other = Object.keys(S.profiles).find(n => n !== S.active && S.profiles[n].profile);
  const target = Math.min(7, Math.max(1, Number((S.settings || {}).duoTarget) || 4));
  if (other) return { me: count(D().logs), name: other, them: count(S.profiles[other].logs || {}), target };
  const p = Object.values(S.partner || {}).sort((a, b) => b.at - a.at).find(x => x.week && x.week.weekStart === wk);
  return p ? { me: count(D().logs), name: p.who, them: Number(p.week.workouts) || 0, target } : null;
}
function duoLine() {
  const d = duoData();
  if (!d) return "";
  const s = Moments.duoStatus(d.me, d.them, d.target);
  return `<div class="tiny mut duol">${s.done ? "🎉" : "🤝"} Together this week: you ${d.me}/${s.target} · ${esc(d.name)} ${d.them}/${s.target}${s.done ? ". Goal hit!" : ""}</div>`;
}
function duoCard() {
  const d = duoData();
  if (!d) return `<div class="card"><h2>🤝 Couple goal</h2><div class="small mut">Add your partner as a second profile on this phone, or swap week codes in the challenge below, and you'll set one shared workout target for the week.</div></div>`;
  const s = Moments.duoStatus(d.me, d.them, d.target), bar = (n, name) => `<div class="duob"><div class="row between small"><b>${esc(name)}</b><span>${n}/${s.target}</span></div><div class="vtrack"><i class="fill ${n >= s.target ? "ok" : "low"}" style="width:${Math.min(100, (n / s.target) * 100)}%"></i></div></div>`;
  return `<div class="card"><h2>🤝 Couple goal <span class="seg2"><button class="chip" data-act="duoTarget" data-d="-1" aria-label="Fewer">−</button><button class="chip" data-act="duoTarget" data-d="1" aria-label="More">＋</button></span></h2>
    <div class="small mut" style="margin:-4px 0 8px">Both of you hit <b>${s.target} workouts</b> this week (Mon–Sun).</div>${bar(d.me, S.active)}${bar(d.them, d.name)}
    <div class="note ${s.done ? "good" : "info"}" style="margin-top:8px">${s.done ? "🎉 You both made it. Treat yourselves to a walk and something nice." : `${s.left} more session${s.left === 1 ? "" : "s"} between you to hit it.`}</div></div>`;
}

// ---------- end of day ----------
function dayWrapCard(k) {
  if (k !== TODAY) return "";
  const c = wrapCfg(), l = getLog(k), rv = reviewDue(k);
  if (!rv && (!c.on || l.wrapOff || nowMinutes() < Rhythm.toMin(c.at))) return "";
  const w = dayWinData(k), nxt = L.addDays(k, 1), wo = workoutOn(nxt);
  return `<div class="card wrapc"><div class="row between" style="align-items:flex-start"><div style="min-width:0"><div class="tiny mut">🌙 DAY WRAP-UP</div><div class="wline">${esc(w.line)}</div></div><button class="chip" data-act="wrapOff" aria-label="Hide for today">✕</button></div>
    ${w.open.length ? `<div class="chips" style="margin-top:6px">${w.open.map(o => `<span class="chip">${esc(o)}</span>`).join("")}</div>` : `<div class="tiny mut" style="margin-top:4px">Everything covered. Good day.</div>`}
    ${duoLine()}<div class="row wrap" style="margin-top:10px;gap:8px"><button class="btn sm" data-act="day" data-d="1">Plan tomorrow${wo ? ` · ${esc(wo.title)}` : ""} ›</button>${rv ? `<button class="btn sm okb" data-act="weekReview">Weekly check-in</button>` : ""}</div></div>`;
}

// ---------- on this day ----------
function memoryData(k) {
  const logs = D().logs, bests = [];
  Object.keys(logs).forEach(d => Object.entries((logs[d].workout || {}).sets || {}).forEach(([ex, sets]) => {
    const w = Math.max(0, ...(sets || []).filter(s => s && s.r > 0).map(s => Number(s.w) || 0));
    if (w > 0) bests.push({ date: d, ex, w });
  }));
  return Moments.memory(weights(), bests, k);
}
function memoryCard(k) {
  if (k !== TODAY || getLog(k).memoOff) return "";
  const m = memoryData(k);
  if (!m) return "";
  const txt = m.kind === "lift" ? `${m.label[0].toUpperCase() + m.label.slice(1)} your best ${esc(m.ex)} was <b>${m.from} kg</b>. Now it's <b>${m.to} kg</b>, up ${r1(m.to - m.from)} kg.`
    : `${m.label[0].toUpperCase() + m.label.slice(1)} you weighed <b>${m.from} kg</b>. Now <b>${m.to} kg</b> (${m.delta > 0 ? "+" : "−"}${Math.abs(m.delta)} kg).`;
  return `<div class="card memo"><span class="memi">🕰️</span><div class="small" style="flex:1;min-width:0">${txt}</div><button class="chip" data-act="memoOff" aria-label="Hide">✕</button></div>`;
}

// ---------- weekly check-in ----------
function weekReviewSheet() {
  const wk = reviewWeek(TODAY) || weekStartOf(TODAY), end = L.addDays(wk, 6), s = weekStats(wk), ma = L.movingAverage(weights());
  const at = d => { const c = ma.filter(x => x.date <= d); return c.length ? c[c.length - 1].value : null; };
  const now = at(end), prev = at(L.addDays(end, -7)), dw = now != null && prev != null ? r1(now - prev) : null;
  const en = Array.from({ length: 7 }, (_, i) => ((D().logs[L.addDays(wk, i)] || {}).recovery || {}).energy).filter(Boolean), energy = en.length ? en.reduce((a, b) => a + b, 0) / en.length : null;
  const tw = Moments.weeklyTweak({ workouts: s.workouts, planned: s.planned, proteinDays: s.proteinDays, energy, advice: currentAdvice(end) });
  const act = tw.id === "deload" ? `<button class="btn full okb" data-act="reviewDeload">Make next week a deload</button>` : "";
  openSheet(`<div class="row between"><h2 style="margin:0">🗓️ Weekly check-in</h2><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
    <div class="tiny mut" style="margin:2px 0 8px">${esc(shortDate(wk))} – ${esc(shortDate(end))} · 20 seconds</div>
    <div class="grid2">${kpi("Workouts", `${s.workouts}/${s.planned}`, "done / planned")}${kpi("Protein days", `${s.proteinDays}/7`, "hit target")}${kpi("Avg score", `${s.avgScore}%`, "daily")}${kpi("Weight", dw == null ? "—" : `${dw > 0 ? "+" : ""}${dw} kg`, "vs last week")}</div>
    ${energy != null ? `<div class="tiny mut" style="margin-top:6px">Energy averaged ${energy.toFixed(1)} / 5${s.prs ? ` · 🏆 ${s.prs} PR${s.prs > 1 ? "s" : ""}` : ""}</div>` : s.prs ? `<div class="tiny mut" style="margin-top:6px">🏆 ${s.prs} PR${s.prs > 1 ? "s" : ""} this week</div>` : ""}
    <div class="card" style="margin:10px 0 0;box-shadow:none;border:1px solid var(--line, rgba(0,0,0,.1))"><div class="tiny mut">ONE THING FOR NEXT WEEK</div><b>${esc(tw.title)}</b><div class="small" style="margin-top:4px">${esc(tw.text)}</div></div>
    ${duoLine()}<div style="margin-top:10px">${act}<button class="btn full ${act ? "sec" : ""}" style="margin-top:6px" data-act="reviewDone" data-wk="${wk}">Got it</button></div>`);
}

// ---------- milestones ----------
function drawMoment(cv, b) {
  const x = cv.getContext("2d"), W = 1080, H = 1350, F = "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif", st = badgeStats();
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#4338ca"); g.addColorStop(.55, "#7c3aed"); g.addColorStop(1, "#c026d3"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = "rgba(255,255,255,.07)"; x.beginPath(); x.arc(W - 120, 200, 380, 0, 7); x.fill(); x.beginPath(); x.arc(100, H - 100, 320, 0, 7); x.fill();
  x.fillStyle = "#fff"; x.font = `800 44px ${F}`; x.fillText("FitPlan", 80, 120);
  x.textAlign = "center"; x.font = `300px ${F}`; x.fillText(b.icon, W / 2, 620);
  x.font = `800 84px ${F}`; x.fillText(b.name, W / 2, 800); x.font = `500 42px ${F}`; x.fillStyle = "rgba(255,255,255,.85)"; x.fillText(b.desc, W / 2, 870);
  x.fillStyle = "#fff"; x.font = `700 56px ${F}`; x.fillText(S.active, W / 2, 1010);
  x.font = `500 38px ${F}`; x.fillStyle = "rgba(255,255,255,.8)"; x.fillText(`🔥 ${st.streak}-day best streak · 🏋️ ${st.workouts} workouts`, W / 2, 1080);
  x.font = `500 30px ${F}`; x.fillStyle = "rgba(255,255,255,.7)"; x.fillText("Private. Offline. Made with FitPlan.", W / 2, H - 70);
}
function celebrateSheet(b) {
  UI.moment = b;
  openSheet(`<div class="celeb"><div class="row between"><h2 style="margin:0">${b.icon} ${esc(b.name)}</h2><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
    <p class="small mut" style="margin:4px 0 8px">New badge unlocked: ${esc(b.desc)}</p><canvas id="momentCv" class="recap" width="1080" height="1350"></canvas>
    <div class="row wrap" style="margin-top:8px"><button class="btn cta" data-act="shareMoment">Share image</button><button class="btn sec" data-act="closeSheet">Nice</button></div></div>`);
  const cv = document.getElementById("momentCv"); if (cv) drawMoment(cv, b);
}
