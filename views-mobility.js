/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Warm-up, cool-down and rest-day mobility built from the day's muscles, with a guided timer player. */
const drillFrames = d => (d.lib ? [0, 1].map(i => `anim/mob-${d.id}-${i}.jpg`) : []);
const doseText = d => (d.general ? "2–3 min, easy pace" : `${d.sec ? `${d.sec} s hold` : `${d.reps} reps`}${d.side ? " each side" : ""}`);
function drillVisual(d, cls = "") {
  const vm = VIDEO_MOB[d.id];
  if (vm) return /big/.test(cls) ? ytBox(vm[0]) : ytThumbHtml(vm[0], cls, ""); // real video first
  if (Fig.has("mob", d.id)) return `<div class="demo figdemo ${cls}">${Fig.html("mob", d.id, { primary: d.regions.slice(0, 2), secondary: d.regions.slice(2) })}</div>`;
  const f = drillFrames(d);
  if (f.length) return `<div class="demo ${cls}">${f.map((src, i) => `<img src="${src}" loading="lazy" alt="${esc(d.name)}" class="f${i}">`).join("")}</div>`;
  return `<div class="demo ${cls} mapdemo">${Body.svg({ primary: d.regions.slice(0, 2), secondary: d.regions.slice(2), views: "auto" })}</div>`;
}

/** Today's routine of a kind: warm (before), post (after) or rest (rest-day mobility). */
function routineFor(kind, k) {
  const pr = P().profile || {}, o = { equipment: pr.equipment || "gym" }, wo = workoutOn(k);
  if (kind.startsWith("r:")) return Mobility.routine(kind.slice(2), o);
  if (kind === "rest" || !wo) {
    const rec = muscleRecovery(k), tired = Object.entries(rec).filter(([, r]) => r.pct < 0.8).map(([m]) => m);
    return Mobility.restDay(tired, { ...o, desk: pr.job === "desk" });
  }
  const ms = wo.exercises.map(musclesOf), p = [...new Set(ms.flatMap(m => m.primary))], s = [...new Set(ms.flatMap(m => m.secondary))].filter(m => !p.includes(m));
  return kind === "warm" ? Mobility.warmup(p, s, o) : kind === "pre" ? Mobility.activation(p, s, o) : Mobility.cooldown(p, s, o);
}
const MOB_META = {
  warm: { icon: "🔥", title: "Warm-up", when: "Before you lift", note: "Dynamic moves only, no long holds before lifting. Then do the warm-up sets shown on your first exercise." },
  pre: { icon: "⚡", title: "Muscle activation", when: "After the warm-up, before your first set", note: "Short, controlled moves that switch on the muscles you are about to train. Stop before they tire; this is not a workout." },
  post: { icon: "🧘", title: "Cool-down stretch", when: "After your last set", note: "Ease into a mild stretch (about 4/10), breathe slowly and don't bounce. Builds flexibility over the weeks." },
  rest: { icon: "🧘", title: "Rest-day mobility", when: "Any time today", note: "Focuses on what's still recovering and what a desk day tightens: hips, upper back and chest." },
};
const metaOf = kind => (kind.startsWith("r:") ? (r => ({ icon: r.icon, title: r.title, when: "Any time", note: r.note }))(Mobility.ROUTINES[kind.slice(2)]) : MOB_META[kind]);
const mobDone = (k, kind) => !!((getLog(k).mobility || {})[kind]);
function mobilityCard(kind, k) {
  const r = routineFor(kind, k), m = MOB_META[kind], done = mobDone(k, kind);
  return `<div class="card mob ${kind}"><h2>${m.icon} ${m.title} <span class="badge ${done ? "good" : ""}">${done ? "Done ✓" : `${r.minutes} min`}</span></h2>
    <div class="tiny mut" style="margin:-4px 0 6px">${m.when} · ${r.items.length} moves</div>
    ${r.items.map(d => `<div class="mrow" data-act="drillInfo" data-id="${d.id}">${drillVisual(d, "thumb")}<div class="body"><b>${esc(d.name)}</b><div class="tiny mut">${doseText(d)}</div></div>
      <div class="mreg">${d.regions.slice(0, 2).map(x => `<span class="chip ${kind === "warm" ? "ms" : "mp"}">${esc(Body.label(x))}</span>`).join("")}</div></div>`).join("")}
    <div class="tiny mut" style="margin:8px 0">${m.note}</div>
    <button class="btn full ${kind === "warm" ? "cta" : "okb"}" data-act="flowStart" data-kind="${kind}">${icon("play", 14)} ${done ? "Do it again" : `Start guided ${m.title.toLowerCase()}`} · ${r.minutes} min</button></div>`;
}
function drillSheet(id) {
  const d = Mobility.BY_ID[id], lib = d.lib && LIB_BY_ID[d.lib], steps = d.steps || (lib ? lib.i : []);
  openSheet(`<div class="row between"><h2 style="margin:0">${esc(d.name)}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    ${drillVisual(d, "big")}${VIDEO_MOB[d.id] ? `<div class="tiny mut" style="margin-top:4px">Tutorial: ${esc(VIDEO_MOB[d.id][1])} on YouTube</div>${Fig.has("mob", d.id) ? `<details style="margin-top:6px"><summary>🧍 Animated figure</summary><div class="demo figdemo big">${Fig.html("mob", d.id, { primary: d.regions.slice(0, 2), secondary: d.regions.slice(2) })}</div></details>` : ""}` : ""}${Body.svg ? `<div class="tgt compact">${Body.svg({ primary: d.regions.slice(0, 2), secondary: d.regions.slice(2), views: "auto" })}<div><div class="tiny mut">${d.kind === "warm" ? "Warms up" : "Stretches"}</div><div class="chips" style="margin-top:4px">${muscleChips({ primary: d.regions.slice(0, 2), secondary: d.regions.slice(2) })}</div></div></div>` : ""}
    <div class="chips" style="margin:8px 0"><span class="chip">${doseText(d)}</span><span class="chip">${d.kind === "warm" ? "Dynamic" : "Static hold"}</span>${d.equip ? `<span class="chip">needs a ${esc(d.equip)}</span>` : ""}</div>
    <div class="note info"><b>Key cue:</b> ${esc(d.cue)}</div>${steps.length ? `<h3>How to do it</h3><ol class="small howto">${steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
    ${d.lib ? '<p class="tiny mut">Images: free-exercise-db (public domain).</p>' : ""}`);
}

// ---------- guided player ----------
let flowTick = null;
function flowStart(kind) {
  ensureAudio(); requestWake();
  const r = routineFor(kind, UI.viewDate);
  UI.flow = { kind, k: UI.viewDate, items: r.items, i: 0, left: r.items[0].total - 10, running: true, title: metaOf(kind).title };
  flowSheet();
  clearInterval(flowTick); flowTick = setInterval(flowStep, 1000);
}
const flowDur = d => d.total - 10; // the +10 s setup time is for planning, not the countdown
function flowStep() {
  const f = UI.flow;
  if (!f || !document.getElementById("fl-t")) { clearInterval(flowTick); flowTick = null; return; }
  if (!f.running) return;
  const d = f.items[f.i], dur = flowDur(d);
  f.left -= 1;
  if (d.side && f.left === Math.floor(dur / 2)) { beep(); if (navigator.vibrate) navigator.vibrate(200); f.side = 2; }
  if (f.left <= 0) { beep(); if (navigator.vibrate) navigator.vibrate([120, 80, 120]); return flowGo(1); }
  flowPaint();
}
function flowGo(dir) {
  const f = UI.flow;
  f.i += dir; f.side = 1;
  if (f.i < 0) f.i = 0;
  if (f.i >= f.items.length) return flowFinish();
  f.left = flowDur(f.items[f.i]); f.running = true;
  flowSheet();
}
function flowFinish() {
  const f = UI.flow, l = mutLog(f.k);
  l.mobility = Object.assign(l.mobility || {}, { [f.kind]: true }); save();
  clearInterval(flowTick); flowTick = null; releaseWake();
  confetti();
  openSheet(`<div style="text-align:center;padding:10px 0"><div style="font-size:54px">🙌</div><h2 style="justify-content:center">${esc(f.title)} done</h2>
    <p class="small mut">${f.items.length} moves · about ${Math.round(f.items.reduce((a, d) => a + d.total, 0) / 60)} min. ${f.kind === "warm" && workoutOn(f.k) ? "Next, wake up the muscles you are about to train." : f.kind === "pre" ? "You're ready. Start with the warm-up sets of your first lift." : f.kind === "warm" ? "You're ready." : "Nice work. Drink some water and get your protein in."}</p>
    ${f.kind === "warm" && workoutOn(f.k) ? `<button class="btn full cta" data-act="flowStart" data-kind="pre">${icon("play", 14)} Muscle activation · ${routineFor("pre", f.k).minutes} min</button><button class="btn full ghost" style="margin-top:6px" data-act="focusOpen">Skip to the workout</button>`
      : f.kind === "pre" && workoutOn(f.k) ? `<button class="btn full cta" data-act="focusOpen">${icon("play", 14)} Start the workout</button>` : `<button class="btn full" data-act="closeSheet">Close</button>`}</div>`);
  UI.flow = null; render();
}
function flowPaint() {
  const f = UI.flow, d = f.items[f.i], dur = flowDur(d), t = document.getElementById("fl-t"), ring = document.getElementById("fl-ring"), sd = document.getElementById("fl-side");
  if (!t) return;
  t.textContent = f.left;
  const c = 2 * Math.PI * 52;
  ring.setAttribute("stroke-dasharray", `${(c * f.left / dur).toFixed(1)} ${c.toFixed(1)}`);
  if (sd) sd.textContent = d.side ? (f.side === 2 ? "Switch: other side" : "First side") : d.reps ? `${d.reps} reps at an easy pace` : "Hold and breathe";
  document.getElementById("fl-pp").innerHTML = f.running ? "❚❚ Pause" : `${icon("play", 14)} Resume`;
}
function flowSheet() {
  const f = UI.flow, d = f.items[f.i], dur = flowDur(d), next = f.items[f.i + 1], c = 2 * Math.PI * 52;
  openSheet(`<div class="flow"><div class="row between"><span class="small mut">${esc(f.title)} · ${f.i + 1} of ${f.items.length}</span><button class="chip" data-act="flowClose">✕ Stop</button></div>
    <div class="bar" style="margin:6px 0 10px"><i style="width:${(f.i / f.items.length) * 100}%"></i></div>
    ${drillVisual(d, "big")}
    <h2 style="margin:8px 0 2px">${esc(d.name)}</h2><div class="small mut">${doseText(d)}</div>
    <div class="flowmid"><svg viewBox="0 0 120 120" class="flring"><circle cx="60" cy="60" r="52" class="trk" fill="none" stroke-width="10"/>
      <circle id="fl-ring" cx="60" cy="60" r="52" fill="none" stroke="url(#flg)" stroke-width="10" stroke-linecap="round" transform="rotate(-90 60 60)" stroke-dasharray="${(c * f.left / dur).toFixed(1)} ${c.toFixed(1)}"/>
      <defs><linearGradient id="flg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${f.kind === "warm" ? "#ff7a45" : "#20c997"}"/><stop offset="1" stop-color="${f.kind === "warm" ? "#ff4d6d" : "#5b4bf5"}"/></linearGradient></defs>
      <text id="fl-t" x="60" y="68" text-anchor="middle" class="lbl" style="font-size:30px;font-weight:800">${f.left}</text></svg>
      <div><div class="small"><b id="fl-side"></b></div><div class="small" style="margin-top:4px">${esc(d.cue)}</div>
      <div class="chips" style="margin-top:6px">${muscleChips({ primary: d.regions.slice(0, 2), secondary: [] })}</div></div></div>
    ${next ? `<div class="tiny mut" style="margin:4px 0 8px">Up next: <b>${esc(next.name)}</b> · ${doseText(next)}</div>` : `<div class="tiny mut" style="margin:4px 0 8px">Last one!</div>`}
    <div class="row"><button class="btn ghost" data-act="flowNav" data-d="-1" ${f.i === 0 ? "disabled" : ""}>‹</button><button class="btn sec" style="flex:1" id="fl-pp" data-act="flowPause"></button><button class="btn ${next ? "" : "okb"}" style="flex:1" data-act="flowNav" data-d="1">${next ? "Next ›" : "Finish ✓"}</button></div></div>`);
  flowPaint();
}

/** After finishing in focus mode: nudge straight into the cool-down. */
function cooldownPrompt() {
  const r = routineFor("post", UI.viewDate);
  openSheet(`<div style="text-align:center"><div style="font-size:44px">🧘</div><h2 style="justify-content:center">Cool down while you're warm?</h2>
    <p class="small mut">${r.items.length} stretches for the muscles you just trained, about ${r.minutes} min.</p>
    <div class="chips" style="justify-content:center;margin-bottom:10px">${r.items.slice(0, 6).map(d => `<span class="chip mp">${esc(d.name)}</span>`).join("")}</div>
    <button class="btn full okb" data-act="flowStart" data-kind="post">${icon("play", 14)} Start the stretch</button><button class="btn full ghost" style="margin-top:6px" data-act="closeSheet">Skip today</button></div>`);
}

// ---------- Mobility page ----------
const MOB_GROUPS = [["Neck & traps", ["neck", "trapezius"]], ["Shoulders", ["front-deltoids", "back-deltoids"]], ["Chest", ["chest"]], ["Upper back", ["upper-back"]], ["Lower back", ["lower-back"]],
  ["Arms", ["biceps", "triceps", "forearm"]], ["Core", ["abs", "obliques"]], ["Hips & glutes", ["gluteal", "abductors", "adductor"]], ["Quads & hip flexors", ["quadriceps"]], ["Hamstrings", ["hamstring"]], ["Calves", ["calves"]]];
function viewMobility() {
  const k = UI.viewDate, wo = workoutOn(k), f = UI.mob = UI.mob || { group: "", kind: "" };
  const todays = wo ? ["warm", "pre", "post"] : ["rest"];
  let h = `<div class="card"><h2>🧘 Today${wo ? ` · ${esc(wo.title)}` : " · rest day"}</h2><div class="mtiles">${todays.map(kind => { const r = routineFor(kind, k), m = MOB_META[kind];
    return `<button class="mtile ${kind}" data-act="flowStart" data-kind="${kind}"><span>${m.icon}</span><b>${m.title}</b><i>${r.minutes} min · ${r.items.length} moves${mobDone(k, kind) ? " · ✓" : ""}</i></button>`; }).join("")}</div>
    <div class="tiny mut" style="margin-top:6px">${wo ? "Built from today's muscles: dynamic moves before, static holds after." : "Targets what's still recovering, plus what a desk day tightens."}</div></div>`;
  h += `<div class="card"><h2>⚡ Quick routines</h2><div class="mtiles">${Object.entries(Mobility.ROUTINES).map(([id, r]) => { const p = routineFor("r:" + id, k);
    return `<button class="mtile" data-act="flowStart" data-kind="r:${id}"><span>${r.icon}</span><b>${esc(r.title)}</b><i>${p.minutes} min${mobDone(k, "r:" + id) ? " · ✓" : ""}</i></button>`; }).join("")}</div></div>`;
  const want = f.group ? (MOB_GROUPS.find(g => g[0] === f.group) || [, []])[1] : null;
  const list = Mobility.DRILLS.filter(d => !d.general && (!f.kind || d.kind === f.kind) && (!want || d.regions.some(r => want.includes(r))));
  h += `<div class="card"><h2>📚 All moves <span class="badge">${list.length}</span></h2>
    <div class="chips scroller" style="margin-bottom:6px">${[["", "All"], ["warm", "🔥 Warm-up"], ["stretch", "🧘 Stretch"]].map(([v, n]) => `<button class="chip ${f.kind === v ? "sel" : ""}" data-act="mobFilter" data-f="kind" data-v="${v}">${n}</button>`).join("")}</div>
    <div class="chips scroller" style="margin-bottom:8px"><button class="chip ${!f.group ? "sel" : ""}" data-act="mobFilter" data-f="group" data-v="">Any muscle</button>${MOB_GROUPS.map(([g]) => `<button class="chip ${f.group === g ? "sel" : ""}" data-act="mobFilter" data-f="group" data-v="${esc(g)}">${esc(g)}</button>`).join("")}</div>
    ${list.map(d => `<div class="mrow" data-act="drillInfo" data-id="${d.id}">${drillVisual(d, "thumb")}<div class="body"><b>${esc(d.name)}</b><div class="tiny mut">${d.kind === "warm" ? "Warm-up" : "Stretch"} · ${doseText(d)}</div></div>
      <div class="mreg">${d.regions.slice(0, 2).map(x => `<span class="chip ${d.kind === "warm" ? "ms" : "mp"}">${esc(Body.label(x))}</span>`).join("")}</div></div>`).join("")}</div>`;
  return h;
}
