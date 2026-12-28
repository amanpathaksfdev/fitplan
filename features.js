/* Gritlab (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Exercise demos & library, workout focus mode, WhatsApp group + partner challenge, check-ins, adaptive calories, badges. */
const EXLIB = window.EXLIB || [];
const CDN = "https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/";
const LIB_MUSCLE = { chest: "Chest", lats: "Back", "middle back": "Back", "lower back": "Back", traps: "Back", neck: "Back", shoulders: "Shoulders",
  biceps: "Biceps", forearms: "Biceps", triceps: "Triceps", quadriceps: "Quads", adductors: "Quads", hamstrings: "Hamstrings", glutes: "Glutes",
  abductors: "Glutes", calves: "Calves", abdominals: "Abs" };
const MUSCLE_FILTERS = ["Chest", "Back", "Shoulders", "Biceps", "Triceps", "Quads", "Hamstrings", "Glutes", "Calves", "Abs"];
const EQUIP_FILTERS = [["barbell", "Barbell"], ["dumbbell", "Dumbbell"], ["cable", "Cable"], ["machine", "Machine"], ["body only", "Bodyweight"], ["kettlebells", "Kettlebell"], ["bands", "Bands"]];

// ---------- workouts with the user's swaps and extra exercises ----------
function workoutFor(wd, prof, name) {
  const base = PLAN[name || S.active].workouts[wd], pr = prof || D(), sw = (pr.exSwaps || {})[wd] || {}, extra = (pr.exExtra || {})[wd] || [];
  if (!base && !extra.length) return null;
  const w = base ? { ...base } : { title: "Extra workout", tag: "Custom", exercises: [] };
  w.exercises = (base ? base.exercises : []).map((e, i) => (sw[i] ? { ...sw[i], swappedFrom: e.name, slot: i } : { ...e, slot: i })).concat(extra.map((e, j) => ({ ...e, extra: j })));
  return w;
}

// ---------- animated demos ----------
function demo(ex, cls = "") {
  const a = ex.anim || [], id = Anims.forExercise(ex.name), vid = videoId(ex);
  if (vid) return /big/.test(cls) ? ytBox(vid) : ytThumbHtml(vid, cls, `data-act="demo" data-ex="${esc(ex.name)}"`); // real video first
  if (id && Fig.has("ex", id)) return `<div class="demo figdemo ${cls}" data-act="demo" data-ex="${esc(ex.name)}">${Fig.html("ex", id, musclesOf(ex))}<span class="play">▶</span></div>`;
  if (!a.length) return "";
  return `<div class="demo ${cls}" data-act="demo" data-ex="${esc(ex.name)}">${a.slice(0, 2).map((src, i) => `<img src="${esc(src)}" loading="lazy" alt="${esc(ex.name)} ${i ? "end" : "start"} position" class="f${i}">`).join("")}<span class="play">▶</span></div>`;
}
function demoSheet(name) {
  const ex = findEx(name) || libExercises().find(e => e.name === name);
  if (!ex) return;
  openSheet(`<div class="row between"><h2 style="margin:0">${esc(ex.name)}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    ${demo(ex, "big")}${videoId(ex) ? `<div class="tiny mut" style="margin-top:4px">Tutorial: ${esc(((window.EXDB || {})[ex.name] || {}).videoInfo || (VIDEO_EX[ex.name] || [])[1] || ex.videoInfo || "")} on YouTube</div>` : ""}${targetBlock(ex)}
    ${videoId(ex) && Anims.forExercise(ex.name) ? `<details style="margin-top:6px"><summary>🧍 Animated figure</summary><div class="demo figdemo big">${Fig.html("ex", Anims.forExercise(ex.name), musclesOf(ex))}</div></details>` : ""}
    ${(ex.anim || []).length && (Anims.forExercise(ex.name) || videoId(ex)) ? `<details style="margin-top:6px"><summary>📷 Real photos</summary><div class="demo big">${ex.anim.slice(0, 2).map((src, i) => `<img src="${esc(src)}" loading="lazy" alt="" class="f${i}">`).join("")}</div></details>` : ""}
    <div class="chips" style="margin:8px 0">${ex.sets ? `<span class="chip">${esc(ex.sets)}</span>` : ""}${ex.rest ? `<span class="chip">rest ${esc(ex.rest)}</span>` : ""}</div>
    ${ex.cue ? `<div class="note info"><b>Key cue:</b> ${esc(ex.cue)}</div>` : ""}
    ${(ex.howto || []).length ? `<h3>How to do it</h3><ol class="small howto">${ex.howto.map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
    <a class="btn ghost full" href="${esc(videoId(ex) ? `https://www.youtube.com/watch?v=${videoId(ex)}` : ex.video)}" target="_blank" rel="noopener">${videoId(ex) ? "Open in the YouTube app" : "▶ Find a video on YouTube"}</a>
    <p class="tiny mut">Demo images: free-exercise-db (public domain).</p>`);
}

// ---------- exercise library (897 exercises) ----------
let _libCache = null;
function libKind(e) { return /barbell|e-z/.test(e.e) ? "bb" : /dumbbell|kettlebell/.test(e.e) ? "db" : /cable|machine/.test(e.e) ? "stack" : "bw"; }
function libToExercise(e, slot) {
  const n = slot ? slot.n : 3, lo = slot ? slot.lo : 8, hi = slot ? slot.hi : 12, kind = libKind(e), map = {};
  e.m.forEach(m => { if (LIB_MUSCLE[m]) map[LIB_MUSCLE[m]] = 1; });
  e.s.forEach(m => { const g = LIB_MUSCLE[m]; if (g && !map[g]) map[g] = 0.5; });
  return { name: e.n, lib: true, id: e.id, sets: `${n} × ${lo}–${hi}`, n, lo, hi, unit: "reps", rest: slot ? slot.rest : kind === "bb" ? "2 min" : "90 s",
    cue: (e.i[0] || "").slice(0, 110), kind, start: null, target: null, startLabel: `Pick a weight you can lift ${hi}× with 2 reps left`, targetLabel: "Beat last session",
    perHand: kind === "db", video: `https://www.youtube.com/results?search_query=${encodeURIComponent(`how to ${e.n} proper form`)}`, videoInfo: "YouTube",
    anim: e.img.map(p => CDN + p), howto: e.i, muscles: e.m, muscleMap: map, level: e.l, equipment: e.e, cat: e.c };
}
function libExercises() { return _libCache || (_libCache = EXLIB.map(e => libToExercise(e))); }
function libSearch(q, muscle, equip) {
  const words = String(q || "").toLowerCase().split(/\s+/).filter(Boolean);
  return EXLIB.filter(e => (!muscle || e.m.some(m => LIB_MUSCLE[m] === muscle)) && (!equip || e.e === equip)
    && words.every(w => `${e.n} ${e.m.join(" ")} ${e.e}`.toLowerCase().includes(w)))
    .sort((a, b) => (a.l === "beginner" ? 0 : a.l === "intermediate" ? 1 : 2) - (b.l === "beginner" ? 0 : b.l === "intermediate" ? 1 : 2) || a.n.length - b.n.length);
}
function librarySheet(ctx) {
  UI.lib = Object.assign({ q: "", muscle: "", equip: "", mode: "browse" }, UI.lib || {}, ctx || {});
  openSheet(`<div class="row between"><h2 style="margin:0">📚 Exercise library</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <p class="tiny mut">${EXLIB.length} exercises with demos & instructions${UI.lib.mode === "swap" ? ` · <b>picking a swap for ${esc(UI.lib.fromName)}</b>` : UI.lib.mode === "add" ? ` · <b>adding to ${esc(UI.lib.day)}</b>` : ""}</p>
    <input id="lib-q" placeholder="🔍 Search: row, squat, cable, curl…" value="${esc(UI.lib.q)}" autocomplete="off">
    <div class="chips scroller" style="margin:8px 0">${MUSCLE_FILTERS.map(m => `<button class="chip ${UI.lib.muscle === m ? "sel" : ""}" data-act="libMuscle" data-v="${m}">${m}</button>`).join("")}</div>
    <div class="chips scroller" style="margin-bottom:6px">${EQUIP_FILTERS.map(([v, n]) => `<button class="chip ${UI.lib.equip === v ? "sel" : ""}" data-act="libEquip" data-v="${v}">${n}</button>`).join("")}</div>
    <div id="lib-picks">${swapPicks()}</div><div id="lib-results"></div>`);
  renderLibResults();
}
function renderLibResults() {
  const box = document.getElementById("lib-results"), pk = document.getElementById("lib-picks");
  if (!box) return;
  if (pk) pk.innerHTML = swapPicks();
  const list = libSearch(UI.lib.q, UI.lib.muscle, UI.lib.equip);
  box.innerHTML = `<div class="tiny mut">${list.length} match${list.length === 1 ? "" : "es"}${list.length > 40 ? " · showing 40" : ""}</div>` + list.slice(0, 40).map(e => `<div class="libitem" data-act="libOpen" data-id="${esc(e.id)}">
      <img src="${CDN + e.img[0]}" loading="lazy" alt=""><div class="body"><b>${esc(e.n)}</b><div class="tiny mut">${esc(e.m.join(", "))} · ${esc(e.e)} · ${esc(e.l)}</div></div><span class="mut">›</span></div>`).join("");
}
function libDetail(id) {
  const e = EXLIB.find(x => x.id === id), ex = libToExercise(e), ctx = UI.lib || {};
  const action = ctx.mode === "swap" ? `<button class="btn full okb" data-act="libUse" data-id="${esc(id)}">⇄ Use instead of ${esc(ctx.fromName)}</button>`
    : ctx.mode === "add" ? `<button class="btn full okb" data-act="libUse" data-id="${esc(id)}">＋ Add to ${esc(ctx.day)}'s workout</button>`
    : `<div class="grid2">${WEEK.map(d => `<button class="btn sec sm" data-act="libAddTo" data-id="${esc(id)}" data-day="${d}">＋ ${d}</button>`).join("")}</div>`;
  openSheet(`<div class="row between"><button class="chip" data-act="libBack">‹ Back</button><button class="chip" data-act="closeSheet">✕</button></div>
    <h2 style="margin:8px 0 6px">${esc(e.n)}</h2>${demo(ex, "big")}${targetBlock(ex)}
    <div class="chips" style="margin:8px 0">${e.m.map(m => `<span class="chip ok">${esc(m)}</span>`).join("")}${e.s.map(m => `<span class="chip">${esc(m)}</span>`).join("")}<span class="chip">${esc(e.e)}</span><span class="chip">${esc(e.l)}</span></div>
    ${e.i.length ? `<h3>How to do it</h3><ol class="small howto">${e.i.map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
    <a class="btn ghost full" style="margin:6px 0 10px" href="${esc(ex.video)}" target="_blank" rel="noopener">▶ Find a video</a>${action}`);
}

// ---------- guided session: warm-up → exercises one by one → cool-down ----------
function sessionState(k, wo) {
  const l = getLog(k), sets = l.workout.sets || {}, wi = { ...weekInfo(k), ph: dayPhase(k) };
  const left = ex => (sets[Data.exId(ex.name)] || []).filter(s => s.r > 0).length < setsN(ex, wi.ph);
  return { started: Object.values(sets).some(a => (a || []).some(s => s.r > 0)), warm: mobDone(k, "warm"), pre: mobDone(k, "pre"), post: mobDone(k, "post"), total: wo.exercises.length,
    doneEx: wo.exercises.filter(ex => !left(ex)).length, resume: wo.exercises.findIndex(left), done: !!l.workout.done };
}
function sessionLine(k, wo) {
  const s = sessionState(k, wo);
  if (s.done) return s.post ? "Session complete ✓" : "🧘 Stretch next";
  if (s.started) return `🏋️ ${s.doneEx} of ${s.total} exercises done`;
  if (s.pre) return "⚡ Activated ✓ · ready to lift";
  return s.warm ? "🔥 Warm-up done ✓ · activation next, then lift" : `🔥 Warm-up (${routineFor("warm", k).minutes} min), ⚡ activation, then lifting and stretches`;
}
function startBtn(k) {
  const wo = woFor(k);
  if (!wo || isFuture(k)) return "";
  const s = sessionState(k, wo);
  return `<button class="btn cta" data-act="sessionStart">${icon("play", 14)} ${s.started ? (s.resume < 0 ? "Review" : `Continue · ${s.resume + 1}/${s.total}`) : "Start"}</button>`;
}
/** The three-step plan shown before a fresh session: warm-up, lifting, cool-down. */
function sessionSheet() {
  const k = UI.viewDate, wo = woFor(k), wi = { ...weekInfo(k), ph: dayPhase(k) };
  const lift = Math.round(wo.exercises.reduce((a, ex) => a + setsN(ex, wi.ph) * (L.restSeconds(ex.rest) + 40), 0) / 60 / 5) * 5;
  const w = routineFor("warm", k), a = routineFor("pre", k), c = routineFor("post", k);
  openSheet(`<div class="row between"><h2 style="margin:0">${esc(wo.title)}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="small mut" style="margin:2px 0 10px">${esc(wo.tag)} · ${esc(gymAtOn(k))}</div>
    <div class="sessplan"><div class="sp"><span>1</span><div class="body"><b>🔥 Warm-up</b><div class="tiny mut">${w.minutes} min · ${w.items.length} dynamic moves</div></div></div>
      <div class="sp"><span>2</span><div class="body"><b>⚡ Muscle activation</b><div class="tiny mut">${a.minutes} min · wake up the muscles you are about to train</div></div></div>
      <div class="sp"><span>3</span><div class="body"><b>🏋️ ${wo.exercises.length} exercises, one at a time</b><div class="tiny mut">about ${lift} min · log each set, rest timer runs by itself</div></div></div>
      <div class="sp"><span>4</span><div class="body"><b>🧘 Cool-down</b><div class="tiny mut">${c.minutes} min · stretches for what you trained</div></div></div></div>
    <button class="btn full cta" style="margin-top:12px" data-act="sessionWarm">${icon("play", 14)} Start with the warm-up</button>
    <button class="btn full ghost" style="margin-top:6px" data-act="sessionSkipWarm">Skip warm-up and activation, start lifting</button>`);
}

// ---------- wheel picker (weight and reps) ----------
const WHEEL_H = 44;
const wheelRange = (lo, hi, step) => { const out = []; for (let v = lo; v <= hi + 1e-9; v += step) out.push(Math.round(v * 100) / 100); return out; };
function wheelValues(f, ex, cur) {
  if (f === "r") return ex.unit === "sec" ? wheelRange(5, 300, 5) : wheelRange(1, 60, 1);
  return wheelRange(0, Math.max(60, Math.ceil(((cur || 0) * 1.6) / 5) * 5), 0.5);
}
function wheelHtml(f, vals, cur) {
  let idx = vals.findIndex(v => v >= cur - 1e-9); if (idx < 0) idx = vals.length - 1;
  if (idx > 0 && Math.abs(vals[idx - 1] - cur) < Math.abs(vals[idx] - cur)) idx--;
  return `<div class="wheel"><div class="wl" data-wf="${f}" data-idx="${idx}" tabindex="0" aria-label="${f === "w" ? "Weight" : "Reps"}">${vals.map((v, i) => `<div class="wi${i === idx ? " sel" : ""}" data-act="wheelTap" data-i="${i}">${v}</div>`).join("")}</div><div class="wband"></div></div>`;
}
function wheelInit() {
  requestAnimationFrame(() => document.querySelectorAll("#sheet .wl").forEach(el => {
    const idx = Number(el.dataset.idx);
    el._init = true; el._idx = idx; el.scrollTop = idx * WHEEL_H;
    setTimeout(() => { el._init = false; }, 200);
  }));
}
document.addEventListener("scroll", e => {
  const el = e.target;
  if (!el || !el.classList || !el.classList.contains("wl")) return;
  const items = el.children, idx = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / WHEEL_H)));
  if (idx === el._idx) return;
  if (items[el._idx]) items[el._idx].classList.remove("sel");
  items[idx].classList.add("sel"); el._idx = idx;
  if (UI.focusDraft) UI.focusDraft[el.dataset.wf] = Number(items[idx].textContent);
  if (!el._init && navigator.vibrate) navigator.vibrate(4);
}, true);

// ---------- workout focus mode ----------
function focusSheet() {
  const k = UI.viewDate, wo = woFor(k);
  if (!wo) return;
  const i = Math.min(UI.focus || 0, wo.exercises.length - 1), ex = wo.exercises[i], wi = { ...weekInfo(k), ph: dayPhase(k) }, hist = exHistory(ex.name, k);
  const sug = suggestFor(ex, k, wi.ph), n = setsN(ex, wi.ph), logged = setsOf(k, ex.name);
  const rows = Math.max(n, logged.length), inc = L.increment(ex, sug.weight || 10), next = Array.from({ length: rows }, (_, s) => s).find(s => !(logged[s] && logged[s].r > 0));
  const warm = warmupText(ex, sug.weight), plates = platesText(ex, sug.weight), target = blockTargetFor(ex, k);
  UI.focusDraft = UI.focusDraft && UI.focusDraft.ex === ex.name ? UI.focusDraft : { ex: ex.name, w: sug.weight != null ? sug.weight : 0, r: ex.hi };
  if (sug.sets && next != null && UI.focusDraft.s !== next) { UI.focusDraft.w = setW(sug, next); UI.focusDraft.s = next; }
  const dw = wheelValues("w", ex, UI.focusDraft.w), dr = wheelValues("r", ex), lastSet = hist.length ? hist[hist.length - 1] : null;
  openSheet(`<div class="focus"><div class="row between"><span class="small mut">Exercise ${i + 1} of ${wo.exercises.length}</span><button class="chip" data-act="closeSheet">✕ Close</button></div>
    <div class="sessstrip"><span class="${mobDone(k, "warm") ? "ok" : ""}">🔥 Warm-up${mobDone(k, "warm") ? " ✓" : ""}</span><span class="${mobDone(k, "pre") ? "ok" : ""}">⚡ Activate${mobDone(k, "pre") ? " ✓" : ""}</span><b>🏋️ Lifting</b><span class="${mobDone(k, "post") ? "ok" : ""}">🧘 Cool-down${mobDone(k, "post") ? " ✓" : ""}</span></div>
    <div class="bar" style="margin:6px 0 10px"><i style="width:${((i + (next == null ? 1 : next / rows)) / wo.exercises.length) * 100}%"></i></div>
    ${demo(ex, "big")}${targetBlock(ex, true)}<h2 style="margin:10px 0 2px">${esc(ex.name)}</h2>
    <div class="small mut">${n} × ${ex.lo}${ex.hi !== ex.lo ? "–" + ex.hi : ""}${ex.unit === "sec" ? " s" : ""} · rest ${esc(ex.rest)} · ${esc(ex.cue)}</div>
    <div class="sug">${sug.weight != null ? `Target today: <b>${sugKg(sug, ex)}</b> · ${esc(sug.reason)}` : `<b>${esc(sug.reason || ex.startLabel)}</b>`}
      ${plates ? `<div class="tiny plates">🏋️ ${esc(plates)}</div>` : ""}${warm ? `<div class="tiny mut">🔥 Warm-up: ${esc(warm)}</div>` : ""}${target ? `<div class="tiny mut">🎯 ${esc(target)}</div>` : ""}</div>
    ${buildUpChip(ex, true) ? `<div class="chips" style="margin:2px 0 8px">${buildUpChip(ex, true)}</div>` : ""}
    <div class="fsets">${Array.from({ length: rows }, (_, s) => { const v = logged[s] || {}, done = v.r > 0, pr = done && prLevel(v, hist);
      return `<div class="fset ${done ? "done" : ""} ${s === next ? "cur" : ""}"><span>Set ${s + 1}${lastSet && lastSet.sets[s] ? `<i class="lastv">last ${lastSet.sets[s].w || "BW"}×${lastSet.sets[s].r}</i>` : ""}</span><b>${done ? `${v.w || "BW"} × ${v.r}` : s === next ? "up next" : "—"}</b>${prIcon(done, pr)}</div>`; }).join("")}</div>
    ${next != null ? `<div class="steppers"><div><label class="f">${ex.kind === "assist" ? "Assist kg" : ex.start == null && ex.kind === "bw" ? "Added kg" : "Weight kg"}</label>${wheelHtml("w", dw, UI.focusDraft.w)}</div>
      <div><label class="f">${ex.unit === "sec" ? "Seconds" : "Reps"}</label>${wheelHtml("r", dr, UI.focusDraft.r)}</div></div>
      <div class="tiny mut center" style="margin:-4px 0 8px">Scroll each wheel to pick${lastSet ? ` · last time ${lastSet.sets.map(s => `${s.w || "BW"}×${s.r}`).slice(0, 3).join(", ")}` : ""}</div>
      <div class="chips rirrow" style="margin:0 0 8px;justify-content:center"><span class="tiny mut" style="align-self:center">Reps left in the tank?</span>${[0, 1, 2, 3, 4].map(v => `<button class="chip ${UI.focusDraft.rir === v ? "sel" : ""}" data-act="fRir" data-v="${v}">${v === 4 ? "4+" : v}</button>`).join("")}</div>
      <button class="btn full okb big" data-act="fLog" data-s="${next}">✓ Log set ${next + 1}</button>`
      : `<div class="note good">All sets done for this exercise. Nice work 💪</div>`}
    <div class="row" style="margin-top:10px"><button class="btn ghost" data-act="fNav" data-d="-1" ${i === 0 ? "disabled" : ""}>‹ Prev</button>
      ${i < wo.exercises.length - 1 ? `<button class="btn sec" style="flex:1" data-act="fNav" data-d="1">Next: ${esc(wo.exercises[i + 1].name)} ›</button>` : `<button class="btn okb" style="flex:1" data-act="fFinish">Finish workout ✓</button>`}</div></div>`);
  wheelInit();
}
function warmupText(ex, w) {
  if (!(ex.kind === "bb" || /leg press/i.test(ex.name)) || !w) return "";
  return L.warmupSets(w, barFor(ex)).map(x => `${x.w || "sled"}×${x.r}`).join(" · ");
}
function blockStartKey(block) { return L.addDays(S.start, (block - 1) * 84); }
function blockTargetFor(ex, k) {
  const b = weekInfo(k).block;
  if (ex.target == null) return ex.lib ? "Target: beat last session" : "";
  if (b <= 1) return `Week-12 target: ${ex.targetLabel}`;
  const best = exHistory(ex.name, blockStartKey(b)).reduce((m, s) => Math.max(m, ...s.sets.map(x => x.w || 0)), 0);
  return `Block ${b} target: ${L.blockTarget(ex, b, best)} kg${ex.perHand ? " each" : ""}`;
}

// ---------- group (WhatsApp) + partner challenge (share codes) ----------
// The group runs on WhatsApp; the weekly challenge syncs with a short share code pasted from the partner's message.
const waLink = text => `https://wa.me/?text=${encodeURIComponent(text)}`;
function weekStartOf(k) { let d = k; while (L.weekdayKey(d) !== "Mon") d = L.addDays(d, -1); return d; }
/** This calendar week's (Mon–Sun) stats used for the partner challenge. */
function weekStats(k) {
  const start = weekStartOf(k), t = targets(), out = { weekStart: start, workouts: 0, planned: 0, proteinDays: 0, stepDays: 0, waterDays: 0, avgScore: 0, prs: 0 };
  const scores = [];
  for (let i = 0; i < 7; i++) {
    const d = L.addDays(start, i), l = D().logs[d];
    if (workoutOn(d)) out.planned++;
    if (!l) continue;
    const sc = L.dailyScore(dayPlan(d), l, t);
    scores.push(sc.score);
    if (l.workout && l.workout.done) out.workouts++;
    if (sc.totals.protein >= t.proteinMin) out.proteinDays++;
    if ((l.steps || 0) >= t.steps) out.stepDays++;
    if ((l.water || 0) >= t.water) out.waterDays++;
  }
  out.avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  out.prs = allPRs().filter(p => p.date >= start && p.date <= L.addDays(start, 6)).length;
  return out;
}
const CODE_KEYS = ["workouts", "planned", "proteinDays", "stepDays", "waterDays", "avgScore", "prs"];
/** Compact share code, e.g. "FP1-Riya-20261228-5.6.4.3.5.82.2". */
function challengeCode(k) { const w = weekStats(k); return `FP1-${S.active.replace(/[^A-Za-z]/g, "") || "Friend"}-${w.weekStart.replace(/-/g, "")}-${CODE_KEYS.map(x => w[x]).join(".")}`; }
function parseChallengeCode(text) {
  const m = String(text || "").match(/FP1-([A-Za-z]+)-(\d{8})-([\d.]+)/);
  if (!m) return null;
  const vals = m[3].split(".").map(Number);
  if (vals.length !== CODE_KEYS.length || vals.some(isNaN)) return null;
  const week = { weekStart: `${m[2].slice(0, 4)}-${m[2].slice(4, 6)}-${m[2].slice(6)}` };
  CODE_KEYS.forEach((x, i) => { week[x] = vals[i]; });
  return { who: m[1], at: Date.now(), week };
}
function shareWeekText(k) {
  const w = weekStats(k);
  return `⚔️ ${S.active}'s week so far: 🏋️ ${w.workouts}/${w.planned} workouts · 🥚 ${w.proteinDays} protein days · 👟 ${w.stepDays} step days · 💧 ${w.waterDays} water days · ✅ ${w.avgScore}% · 🏆 ${w.prs} PRs\n`
    + `Paste this in Gritlab → Stats → Weekly challenge:\n${challengeCode(k)}`;
}
function groupCard() {
  const quick = ["🏋️ Leaving for the gym in 15 min", `⏰ Gym at ${gymAtOn(TODAY)} today?`, "💪 Workout done!", "🥚 Protein target hit", "🛒 Doing the weekly shop", "😴 Rest day for me today"];
  return acc("group", "👥 Group (WhatsApp)", `<div class="tiny mut" style="margin-bottom:6px">Tap a message: WhatsApp opens with it ready. Pick your Gritlab group and send.</div>
    <div class="chips">${quick.map(q => `<a class="chip" href="${waLink(q)}" target="_blank" rel="noopener">${esc(q)}</a>`).join("")}</div>
    <div class="row" style="margin-top:8px"><input id="grp-msg" placeholder="Your own message…"><button class="btn" style="flex:none" data-act="grpSend">Send</button></div>`);
}
// ---------- daily check-in ----------
function checkinData(k) {
  const l = getLog(k), t = targets(), tot = L.dayTotals(dayPlan(k), l), wo = workoutOn(k);
  return { name: S.active, dateLabel: fmtDate(k), protein: tot.protein, proteinMin: t.proteinMin, kcal: tot.kcal, kcalLo: t.kcalLo, kcalHi: t.kcalHi, kcalTarget: t.kcal,
    steps: l.steps || 0, stepsTarget: t.steps, water: l.water || 0, waterTarget: t.water, workout: wo ? `${wo.title} (${wo.tag})` : null,
    workoutDone: !!(l.workout && l.workout.done), prs: allPRs().filter(p => p.date === k).map(p => `${p.ex} ${p.w}×${p.r}`), weight: l.weight, score: scoreFor(k) || 0 };
}
function checkinSheet() {
  UI.checkin = L.checkinText(checkinData(UI.viewDate));
  openSheet(`<h2 style="margin-top:0">✅ Daily check-in</h2><pre>${esc(UI.checkin)}</pre>
    <div class="row wrap"><a class="btn okb" href="https://wa.me/?text=${encodeURIComponent(UI.checkin)}" target="_blank" rel="noopener">WhatsApp group</a>
    <button class="btn sec" data-act="copyCheckin">Copy</button><button class="btn ghost" data-act="closeSheet">Close</button></div>
    <p class="tiny mut">On WhatsApp, pick your Gritlab group and tap Send.</p>`);
}

// ---------- goals, adaptive maintenance ----------
const goalMode = () => (D().goal && D().goal.mode) || "cut";
const goalWeight = () => (D().goal && D().goal.weight) || P().goal;
function intakeSeries() { const logs = D().logs; return Object.keys(logs).sort().map(k => ({ date: k, kcal: L.dayTotals(dayPlan(k), logs[k]).kcal })).filter(x => x.kcal > 0); }
function adaptive(k) { return L.adaptiveTDEE(intakeSeries(), weights(), k || TODAY); }
const planMaintenance = () => P().targets.kcal + 550;
function maintEstimate() { const a = adaptive(); return a ? a.tdee : planMaintenance(); }
function adaptiveCard(k) {
  const a = adaptive(k), g = goalMode(), floor = Math.round(P().targets.kcal * 0.85 / 10) * 10;
  if (!a) return `<div class="card"><h2>🔬 Your real maintenance</h2><div class="small mut">After about 2–3 weeks of logging food and weighing in, the app works out <b>your actual maintenance calories</b> from your weight trend and intake (the MacroFactor method). Log everything you eat for the best accuracy.</div>
    <div class="small" style="margin-top:6px">Plan estimate for now: <b>${planMaintenance().toLocaleString("en-IN")} kcal</b></div></div>`;
  const rec = g === "cut" ? Math.max(floor, Math.round((a.tdee - 550) / 10) * 10) : L.goalCalories(a.tdee, g).kcal, cur = targets().kcal;
  return `<div class="card"><h2>🔬 Your real maintenance <span class="badge ${a.confidence === "high" ? "good" : ""}">${a.confidence} confidence</span></h2>
    <div class="grid3">${kpi("Maintenance", a.tdee.toLocaleString("en-IN"), "kcal / day")}${kpi("You eat", a.avgIntake.toLocaleString("en-IN"), `avg · ${a.days} days`)}${kpi("Trend", `${a.weeklyChange > 0 ? "+" : ""}${a.weeklyChange.toFixed(2)}`, "kg / week")}</div>
    <div class="small" style="margin-top:8px">For your goal (<b>${{ cut: "Cut", maintain: "Maintain", bulk: "Lean bulk" }[g]}</b>) the best target is <b>${rec.toLocaleString("en-IN")} kcal</b>. You're on ${cur.toLocaleString("en-IN")} kcal now.</div>
    ${g === "cut" && Math.abs(rec - cur) >= 50 ? `<button class="btn full" style="margin-top:8px" data-act="useAdaptive" data-v="${rec}">Use ${rec.toLocaleString("en-IN")} kcal</button>` : ""}
    <div class="tiny mut" style="margin-top:6px">Accuracy depends on logging all food, including extras and oil. In Maintain or Lean bulk mode, targets follow this number automatically.</div></div>`;
}

// ---------- badges ----------
function badgeStats() {
  const logs = D().logs, keys = Object.keys(logs).sort(), t = targets();
  let protein = 0, steps = 0, water = 0;
  keys.forEach(k => { const l = logs[k], tot = L.dayTotals(dayPlan(k), l); if (tot.protein >= t.proteinMin) protein++; if ((l.steps || 0) >= t.steps) steps++; if ((l.water || 0) >= t.water) water++; });
  const w = weights(), ma = L.movingAverage(w), startW = w.length ? w[0].value : P().bwStart;
  return { streak: Math.max(L.bestStreak(keys, k => (scoreFor(k) || 0) >= 70), streakNow(TODAY)), workouts: keys.filter(k => logs[k].workout && logs[k].workout.done).length,
    prs: allPRs().length, proteinDays: protein, stepDays: steps, waterDays: water, kgLost: ma.length ? Math.max(0, Math.floor((startW - ma[ma.length - 1].value) * 10) / 10) : 0,
    blocks: Math.max(0, L.blockInfo(S.start, TODAY).block - 1) };
}
function checkBadges() {
  if (demoMode) return;
  const all = L.badges(badgeStats()), earned = all.filter(b => b.earned).map(b => b.id);
  if (!D().badgesSeen) { D().badgesSeen = earned; save(); return; }
  const fresh = earned.filter(id => !D().badgesSeen.includes(id));
  if (!fresh.length) return;
  D().badgesSeen = earned; save();
  const b = all.find(x => x.id === fresh[fresh.length - 1]);
  confetti();
  if (document.getElementById("sheet").innerHTML.trim() || UI.flow) { toast(`🎖️ New badge: ${b.icon} ${b.name}`); sharePrompt(`🎖️ ${S.active} unlocked the ${b.icon} ${b.name} badge in Gritlab!`, `${b.icon} ${b.name} unlocked`); }
  else celebrateSheet(b);
}
function badgesCard() {
  const all = L.badges(badgeStats()), earned = all.filter(b => b.earned);
  const next = Object.values(all.filter(b => !b.earned).reduce((m, b) => { const key = b.id.split("-")[0]; if (!m[key]) m[key] = b; return m; }, {})).sort((a, b) => b.progress - a.progress);
  return `<div class="card"><h2>🎖️ Badges <span class="badge good">${earned.length} / ${all.length}</span></h2>
    ${earned.length ? `<div class="badges">${earned.map(b => `<div class="bdg"><span>${b.icon}</span><b>${esc(b.name)}</b></div>`).join("")}</div>` : `<div class="small mut">Your first badges unlock as you log days and workouts.</div>`}
    <h3>Up next</h3>${next.slice(0, 4).map(b => `<div class="row between small"><span>${b.icon} ${esc(b.name)} <span class="tiny mut">${esc(b.desc)}</span></span><span class="tiny mut">${b.value}/${b.need}</span></div><div class="bar"><i style="width:${b.progress * 100}%"></i></div>`).join("")}</div>`;
}
function challengeCard() {
  const other = Object.keys(S.partner || {}).filter(n => n !== S.active.replace(/[^A-Za-z]/g, "")).sort((a, b) => S.partner[b].at - S.partner[a].at)[0] || "your partner", mine = weekStats(TODAY), p = (S.partner || {})[other];
  const actions = `<div class="row wrap" style="margin-top:8px"><a class="btn okb sm" href="${waLink(shareWeekText(TODAY))}" target="_blank" rel="noopener">📤 Share my week</a><button class="btn sec sm" data-act="pastePartner">📋 Paste ${esc(other)}'s code</button></div>`;
  if (!p || p.week.weekStart !== mine.weekStart) return `<div class="card"><h2>⚔️ Weekly challenge vs ${esc(other)}</h2><div class="small mut">Each of you taps <b>Share my week</b> (sends a short code on WhatsApp), then copies the other's message and taps <b>Paste</b>. Do it whenever you like, e.g. Sunday night.${p ? ` Last code from ${esc(other)}: week of ${shortDate(p.week.weekStart)}.` : ""}</div>${actions}</div>`;
  const c = L.challenge(mine, p.week);
  return `<div class="card"><h2>⚔️ This week: ${esc(S.active)} vs ${esc(other)}</h2>
    <div class="vs"><div class="${c.result === "me" ? "win" : ""}"><b>${c.mine}</b><span>${esc(S.active)}</span></div><div class="mut">vs</div><div class="${c.result === "them" ? "win" : ""}"><b>${c.theirs}</b><span>${esc(other)}</span></div></div>
    <table>${c.rows.map(r => `<tr><td>${r.label}</td><td class="r ${r.winner === "me" ? "wincell" : ""}">${r.me}</td><td class="r ${r.winner === "them" ? "wincell" : ""}">${r.them}</td></tr>`).join("")}</table>
    <div class="tiny mut" style="margin-top:6px">${c.result === "tie" ? "Dead level, so everything rides on the weekend 👀" : c.result === "me" ? "You're ahead. Keep it up 🔥" : `${esc(other)} is ahead. Time to catch up 💪`} · ${esc(other)}'s numbers from ${new Date(p.at).toLocaleString("en-IN", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</div>${actions}</div>`;
}
/** After a workout or new badge: offer a one-tap WhatsApp share (no automatic posting). */
function sharePrompt(text, title) {
  const t = document.createElement("div"); t.className = "toast sharetoast";
  t.innerHTML = `<b>${esc(title)}</b><a class="btn okb sm" href="${waLink(text)}" target="_blank" rel="noopener">Share on WhatsApp</a>`;
  document.body.appendChild(t); setTimeout(() => t.remove(), 7000);
}
function volumeCard(k) {
  const sessions = [];
  for (let i = 0; i < 7; i++) {
    const d = L.addDays(k, -i), l = D().logs[d];
    if (!l || !l.workout) continue;
    loggedEx(d).forEach(e => { sessions.push({ ex: e.name, sets: e.sets.filter(x => x && !Data.isWarm(x)), exRec: exByName(e.name) }); });
  }
  const v = L.muscleVolume(sessions), mx = Math.max(22, ...v.map(x => x.sets));
  return `<div class="card"><h2>💪 Weekly volume (last 7 days)</h2><div class="tiny mut" style="margin-bottom:6px">Hard sets per muscle. The green zone is the research-backed sweet spot for growth.</div>${volumeMap(k)}
    ${v.map(x => { const st = x.sets < x.lo ? "low" : x.sets > x.hi ? "high" : "ok";
      return `<div class="vol"><span>${x.muscle}</span><div class="vtrack"><i class="zone" style="left:${(x.lo / mx) * 100}%;width:${((x.hi - x.lo) / mx) * 100}%"></i><i class="fill ${st}" style="width:${Math.min(100, (x.sets / mx) * 100)}%"></i></div><b>${x.sets}</b></div>`; }).join("")}</div>`;
}

// ---------- meal rhythm: usual eating times and skip habits, learned from the log ----------
function rhythmReport(days = 28) {
  const samples = [], pairs = {};
  for (let n = days; n >= 0; n--) {
    const d = L.addDays(TODAY, -n), l = D().logs[d];
    if (!l) continue;
    const wd = L.weekdayKey(d), eatenN = Object.values(l.meals || {}).filter(Boolean).length;
    Sched.ordered(dayPlan(d).meals).forEach(({ m, i }) => {
      if (!(m.kcal || m.protein) || /gym/i.test(m.meal)) return;
      const eaten = !!(l.meals || {})[i], skipped = mealSkipped(l, i) && !mealAutoSkipped(l, i), key = mealKey(m);
      samples.push({ key, label: key, date: d, planned: m.time, ate: eaten ? (l.mealAt || {})[i] || null : null, skipped, missed: !eaten && !skipped && d < TODAY && eatenN >= 2 });
      (pairs[key] = pairs[key] || new Set()).add(`${wd}:${i}`);
    });
  }
  return Rhythm.analyse(samples).map(r => ({ ...r, pairs: [...pairs[r.key]] }));
}
/** Changes worth offering: move a meal to your real time, or stop nudging about one you keep skipping. */
function rhythmSuggestions() {
  const r0 = D().rhythm || {}, dis = r0.dismissed || {}, fresh = (key, kind) => !dis[`${key}|${kind}`] || L.daysBetween(dis[`${key}|${kind}`], TODAY) >= 21;
  return rhythmReport().flatMap(r => [r.suggestMove && fresh(r.key, "move") ? { kind: "move", r } : null, r.suggestSkip && !(r0.quiet || {})[r.key] && fresh(r.key, "skip") ? { kind: "skip", r } : null]).filter(Boolean);
}
const minsText = n => { const a = Math.abs(n); return a >= 60 ? `${Math.floor(a / 60)} h${a % 60 ? ` ${a % 60} min` : ""}` : `${a} min`; };
function rhythmCards() {
  return rhythmSuggestions().slice(0, 1).map(({ kind, r }) => kind === "move"
    ? `<div class="card rhy"><div class="tiny mut">YOUR RHYTHM</div><b>You usually have ${esc(r.label)} around ${esc(r.typical)}</b>
        <div class="small mut">${minsText(r.shift)} ${r.shift > 0 ? "later" : "earlier"} than planned (${esc(r.planned)}), over your last ${r.n} logged days.</div>
        <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm okb" data-act="rhythmMove" data-key="${esc(r.key)}">Move it to ${esc(r.typical)}</button><button class="btn sm ghost" data-act="rhythmNo" data-key="${esc(r.key)}" data-kind="move">Not now</button></div></div>`
    : `<div class="card rhy"><div class="tiny mut">YOUR RHYTHM</div><b>You often skip ${esc(r.label)}</b>
        <div class="small mut">Skipped or missed on ${r.skips} of the last ${r.opp} days. Its protein and calories don't get made up elsewhere, so keep an eye on your totals.</div>
        <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm okb" data-act="rhythmQuiet" data-key="${esc(r.key)}">Stop nudging me</button><button class="btn sm ghost" data-act="rhythmNo" data-key="${esc(r.key)}" data-kind="skip">Keep it</button></div></div>`).join("");
}
function rhythmCard() {
  const rows = rhythmReport().filter(r => r.opp >= 3), quiet = Object.keys((D().rhythm || {}).quiet || {});
  if (!rows.length && !quiet.length) return "";
  return acc("rhythm", "⏱ Your meal rhythm", `<div class="tiny mut" style="margin-bottom:6px">Learned from the last 4 weeks of what you log. Tick meals when you eat them and this gets sharper.</div>
    ${rows.map(r => `<div class="item"><div class="body"><b class="small">${esc(r.label)}</b><div class="tiny mut">Plan ${esc(r.planned)}${r.n >= 3 ? ` · usually ${esc(r.typical)}` : ""} · skipped ${r.skips} of ${r.opp}</div></div></div>`).join("") || '<div class="tiny mut">Not enough logged days yet.</div>'}
    ${quiet.length ? `<h3>Muted</h3>${quiet.map(q => `<div class="item"><div class="body small">${esc(q)}</div><button class="chip" data-act="rhythmUnmute" data-key="${esc(q)}">Unmute</button></div>`).join("")}` : ""}`, "usual times & skips");
}

/** Confirm a meal you did eat (auto-skipped or skipped by mistake) with the time, so the rings catch up. */
function mealAteSheet(k, i) {
  const m = dayPlan(k).meals[i], l = getLog(k), auto = mealAutoSkipped(l, i);
  UI.mealAte = { k, i };
  openSheet(`<div class="row between"><h2 style="margin:0">🍽️ Did you eat ${esc(m.meal)}?</h2><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
    <div class="small mut" style="margin:4px 0 10px">${auto ? `It was marked skipped because ${esc(m.time)} passed without a tick.` : "You marked it skipped."} Confirm it and it counts toward today's rings (${m.kcal} kcal · ${m.protein} g protein).</div>
    <label class="f">I ate it at</label><div class="row" style="gap:8px"><input type="time" id="ma-time" value="${esc(m.time)}" style="flex:1"></div>
    <div class="chips" style="margin:8px 0"><button class="chip" data-act="maPlanned" data-v="${esc(m.time)}">Planned ${esc(m.time)}</button>${k === TODAY ? '<button class="chip" data-act="maNow">Now</button>' : ""}</div>
    <button class="btn full okb" style="margin-top:6px" data-act="maSave">Yes, I ate it</button>
    <button class="btn full ghost" style="margin-top:6px" data-act="closeSheet">Keep as skipped</button>
    <div class="tiny mut" style="margin-top:8px">Ate something different? Use <b>Add food</b> on the Meals page.</div>`);
}

/** Skip nudge: say what skipping costs today and offer easier ways out before it is logged. */
function mealSkipSheet(k, i) {
  const m = dayPlan(k).meals[i], n = L.skipNudge(dayPlan(k), getLog(k), i, targets(), k === TODAY ? nowMinutes() : null);
  UI.mealSkip = { k, i };
  const head = n.level === "warn" ? (n.proteinLeft > 0 ? `Skipping leaves you about <b>${n.proteinLeft} g short</b> of today's protein minimum (${targets().proteinMin} g).` : `Skipping drops you under today's calorie floor (about ${n.kcalShort} kcal short).`) : "You're still on track for the day without it.";
  const later = n.late >= 30 ? ` It is ${n.late} min past ${esc(m.time)}.` : "";
  openSheet(`<div class="row between"><h2 style="margin:0">⏭ Skip ${esc(m.meal)}?</h2><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
    <div class="note ${n.level === "warn" ? "warn" : ""}" style="margin:8px 0">${head}${later}</div>
    <div class="tiny mut" style="margin-bottom:8px">This meal: ${n.kcal} kcal · ${n.protein} g protein. On track for ${n.projectedProtein} g protein and ${n.projectedKcal} kcal without it.</div>
    <div class="small" style="margin-bottom:6px"><b>Easier than skipping</b></div>
    <div class="chips"><button class="chip" data-act="skipSwap">⇄ Swap for something quicker</button><button class="chip" data-act="skipLater">🕒 Eat it later</button>${n.level === "warn" ? '<button class="chip" data-act="skipAdd">＋ Log a snack instead</button>' : ""}</div>
    <button class="btn full okb" style="margin-top:12px" data-act="closeSheet">Keep it on the plan</button>
    <button class="btn full ghost" style="margin-top:6px" data-act="mealSkipGo">Skip anyway</button>`);
}

/** Move a meal to another time (this day or every such weekday) and record when you actually ate it. */
function mealTimeSheet(k, i) {
  const m = dayPlan(k).meals[i], l = getLog(k), wd = L.weekdayKey(k), eaten = !!l.meals[i], canWd = i < dayPlanFor(wd).meals.length;
  UI.mealTime = { k, i };
  openSheet(`<div class="row between"><h2 style="margin:0">🕒 ${esc(m.meal)}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="small mut" style="margin:2px 0 10px">${eaten ? "Eaten" : "Planned"} ${esc(m.time)}${m.moved ? " · moved by you" : ""}${m.shifted ? ` · follows your last meal (planned ${esc(m.keyTime)})` : ""} · ${m.kcal} kcal</div>
    ${eaten ? `<label class="f">I ate it at</label><div class="row" style="gap:8px"><input type="time" id="mt-ate" value="${esc((l.mealAt || {})[i] || m.time)}" style="flex:1"><button class="btn okb" data-act="mtAte">Save</button></div><hr style="margin:14px 0;border:0;border-top:1px solid var(--line)">` : ""}
    <label class="f">${eaten ? "Planned time" : "Eat it at"}</label>
    <div class="row" style="gap:8px"><input type="time" id="mt-time" value="${esc(m.time)}" style="flex:1"></div>
    <div class="chips" style="margin:8px 0">${[[-60, "−1 h"], [-30, "−30 min"], [30, "+30 min"], [60, "+1 h"]].map(([d, n]) => `<button class="chip" data-act="mtStep" data-d="${d}">${n}</button>`).join("")}</div>
    <label class="small rad"><input type="radio" name="mt-scope" value="day" checked> Just ${k === TODAY ? "today" : esc(fmtDate(k))}</label>
    ${canWd ? `<label class="small rad"><input type="radio" name="mt-scope" value="wd"> Every ${wd}</label>` : ""}
    <button class="btn full okb" style="margin-top:10px" data-act="mtSave">Save time</button>
    ${m.moved ? '<button class="btn full ghost" style="margin-top:6px" data-act="mtReset">Back to the plan\'s time</button>' : ""}`);
}
