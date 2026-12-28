/* Gritlab (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Sheets, demo data, rendering and event handling. */
function recRefresh() { const b = document.getElementById("recbox"); if (b) { const t = document.createElement("div"); t.innerHTML = recoveryCard(UI.viewDate); decorate(t); Morph.into(b, t.innerHTML); } else render(); }
function tickRow(el, on) { el.classList.toggle("done", !!on); }
function openSheet(html) {
  const el = document.getElementById("sheet"), inn = el.querySelector(".sheet:not(.wizsheet) > .in");
  if (inn) { const t = document.createElement("div"); t.innerHTML = html; decorate(t); Morph.into(inn, t.innerHTML); } // already open: update in place, no slide-in again
  else { el.innerHTML = `<div class="sheet" data-act="closeSheet"><div class="in" data-stop>${html}</div></div>`; decorate(el); Router.sheetOpened(); }
  Fig.mount(el);
}
function closeSheet() { document.getElementById("sheet").innerHTML = ""; Router.sheetClosed(); }

function settingsSheet() {
  const t = targets(), plan = P().targets;
  const others = Object.keys(S.profiles).filter(n => n !== S.active && S.profiles[n].profile);
  openSheet(`<div class="row between"><h2 style="margin:0">Settings · ${esc(S.active)}</h2><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
    <div class="row wrap" style="margin-bottom:10px"><button class="btn sec sm" data-act="editProfile">✎ Edit my profile & plan</button><button class="btn ghost sm" data-act="addPerson">＋ Add another person</button>${others.map(n => `<button class="btn ghost sm" data-act="switchProfile" data-v="${esc(n)}">Switch to ${esc(n)}</button>`).join("")}</div>
    <label class="f">12-week plan start date (a Monday works best)</label><input type="date" data-setting="start" value="${S.start}">
    <p class="tiny mut">Weeks 1–2 = ramp-in, weeks 7 and 12 = deload. The app adjusts sets and weights automatically.</p>
    <label class="f">Look</label><div class="looks">${LOOKS.map(x => `<button class="look ${S.settings.style === x.id ? "sel" : ""}" data-act="look" data-v="${x.id}"><span class="sw">${x.sw.map(c => `<i style="background:${c}"></i>`).join("")}</span>${x.name}<small>${x.sub}</small></button>`).join("")}</div>
    <div class="grid2"><div><label class="f">Theme</label><select data-setting="theme">${[["auto", "Auto (phone setting)"], ["light", "Light"], ["dark", "Dark"]].map(([v, n]) => `<option value="${v}" ${S.settings.theme === v ? "selected" : ""}>${n}</option>`).join("")}</select></div>
      <div><label class="f">Rest-timer sound</label><select data-setting="sound"><option value="1" ${S.settings.sound ? "selected" : ""}>On</option><option value="0" ${S.settings.sound ? "" : "selected"}>Off</option></select></div>
      <div><label class="f">Barbell weight (kg)</label><input type="number" inputmode="decimal" data-setting="bar" value="${S.settings.bar}"></div>
      <div><label class="f">EZ bar weight (kg)</label><input type="number" inputmode="decimal" data-setting="ezBar" value="${S.settings.ezBar}"></div></div>
    <h3>Goal for this block</h3><div class="grid2"><div><label class="f">Mode</label><select data-setting="goal">${[["cut", "Cut (lose fat)"], ["maintain", "Maintain"], ["bulk", "Lean bulk (+250 kcal)"]].map(([v, n]) => `<option value="${v}" ${goalMode() === v ? "selected" : ""}>${n}</option>`).join("")}</select></div>
      <div><label class="f">Goal weight (kg)</label><input type="number" inputmode="decimal" step="0.5" data-setting="goalWeight" value="${goalWeight()}"></div></div>
    <p class="tiny mut">The plan keeps rolling after 12 weeks as Block 2, 3… with new strength targets from your best lifts. Maintain and Lean bulk use your measured maintenance calories.</p>
    <h3>Daily targets</h3><div class="grid2">${TARGET_FIELDS.map(([f, lb]) => `<div><label class="f">${lb} <span class="mut">(plan ${plan[f]})</span></label><input type="number" inputmode="decimal" data-target="${f}" value="${t[f]}"></div>`).join("")}</div>
    <button class="btn ghost" style="margin-top:8px" data-act="resetTargets">Reset targets to the plan</button>
    <h3>Water reminders</h3><div class="grid2"><div><label class="f">Reminders</label><select data-wrem="on"><option value="1" ${waterCfg().on ? "selected" : ""}>On</option><option value="0" ${waterCfg().on ? "" : "selected"}>Off</option></select></div>
      <div><label class="f">Every</label><select data-wrem="every">${[1, 1.5, 2, 3].map(h => `<option value="${h}" ${Number(waterCfg().every) === h ? "selected" : ""}>${h} h</option>`).join("")}</select></div>
      <div><label class="f">From</label><input type="time" data-wrem="from" value="${waterCfg().from}"></div><div><label class="f">Until</label><input type="time" data-wrem="to" value="${waterCfg().to}"></div></div>
    <p class="tiny mut">Your daily water target is spread across these times. When one is due and you are behind, it shows up as the Up Next card, with a snooze. Missed ones also appear under Needs attention.</p>
    <h3>Evening wrap-up</h3><div class="grid2"><div><label class="f">Wrap-up card</label><select data-wrap="on"><option value="1" ${wrapCfg().on ? "selected" : ""}>On</option><option value="0" ${wrapCfg().on ? "" : "selected"}>Off</option></select></div><div><label class="f">Show after</label><input type="time" data-wrap="at" value="${wrapCfg().at}"></div></div>
    <p class="tiny mut">After this time Today shows one card: what you hit, what is still open and a tap to plan tomorrow. Turn it on in the calendar file too and your phone nudges you at the same time.</p>
    <h3>Reminders on your phone</h3><p class="small mut">Download a calendar file with every meal, supplement, water, gym and bedtime reminder (repeating, with alerts). Open it and tap <b>Add all</b> (iPhone) or import it into Google Calendar (Android).</p>
    <button class="btn" data-act="ics">📅 Add reminders to calendar</button>
    <h3>Help</h3><button class="btn sec" data-act="tourStart">🧭 Replay the tour</button>
    <h3>About & legal</h3><p class="small mut">Gritlab © 2026 Aman Pathak. All rights reserved. No part of the app, its plans, text or design may be copied or reused without written permission.</p>
    <p class="small mut"><b>Your data</b> stays on this phone. The app has no server that sees it. Back it up from Me › Settings.</p>
    <p class="small mut"><b>Not medical advice.</b> This is general fitness and nutrition information. Check with a doctor before changing your diet or training, especially with a health condition, injury or pregnancy. Use at your own risk; the author is not liable for outcomes or lost data.</p>
    <h3>Step sync</h3><p class="small mut">Apple Health and Google Fit don't let web apps read your steps directly. Use the 2-tap shortcut instead.</p>
    <button class="btn sec" data-act="stepHelp">👟 How to sync steps</button>
    <h3>Backups & moving to a new phone</h3><p class="small mut">Weekly backups, restore and automatic snapshots are under Me › Settings.</p>
    <button class="btn sec" data-act="tab" data-v="data">💾 Open backups</button>
    <h3>Navigation</h3><label class="small"><input type="checkbox" data-setting="bottomNav" ${S.settings.nav === "bottom" ? "checked" : ""}> Show the bottom tab bar (on by default; the side menu ☰ is always there)</label>
    <h3>Try it out</h3><div class="row wrap"><button class="btn ghost" data-act="demoLoad">Load demo data</button><button class="btn danger" data-act="reset">Reset ${esc(S.active)}'s data</button></div>
    <h3>Install on your phone</h3><p class="small mut"><b>Android (Chrome):</b> ⋮ → <i>Install app</i>. <b>iPhone (Safari):</b> Share → <i>Add to Home Screen</i>.</p>
    <button class="btn full" style="margin-top:8px" data-act="closeSheet">Done</button>
    <p class="tiny mut" style="text-align:center;margin-top:12px">Gritlab © 2026 Aman Pathak · All rights reserved<br>Exercise images: free-exercise-db (public domain) · Body maps: react-body-highlighter (MIT)</p>`);
}

function welcomeSheet() {
  openSheet(`<h2 style="margin-top:0">👋 Welcome to Gritlab</h2><p class="small">Who's using this phone? You only choose once, and you can change it later in ⚙ Settings.</p>
    <div class="grid2">${Object.keys(PLAN).map(n => `<button class="btn full" style="padding:18px" data-act="pickMe" data-v="${n}">I'm ${n}</button>`).join("")}</div>`);
}

function stepHelpHtml() {
  return `<h2 style="margin-top:0">👟 Sync steps from your phone</h2>
    <h3>iPhone (Apple Health → Gritlab), one-time setup ~2 min</h3><ol class="small">
      <li>Open the <b>Shortcuts</b> app → <b>+</b> (new shortcut).</li>
      <li>Add action <b>Find Health Samples</b> → set <i>Type</i> = <b>Steps</b>, <i>Start Date</i> = <b>is today</b>.</li>
      <li>Add action <b>Calculate Statistics</b> → <b>Sum</b>.</li>
      <li>Add action <b>Round Number</b>, then <b>Copy to Clipboard</b>.</li>
      <li>(Optional) add <b>Show Notification</b> → "Steps copied".</li>
      <li>Name it <b>Gritlab steps</b>. Allow Health access when asked. Add it to your Home Screen or a widget.</li></ol>
    <p class="small"><b>Every night:</b> tap the <b>Gritlab steps</b> shortcut → open Gritlab → tap <b>📋</b> next to Steps. Done.</p>
    <p class="tiny mut">If the number looks wrong, add <b>Get Details of Health Sample → Value</b> before Calculate Statistics.</p>
    <h3>Android (Google Fit / Samsung Health)</h3><p class="small">Open your step app, long-press today's step count to copy it (or just read it), then tap <b>📋</b> in Gritlab or type it in. Links like <code>…/index.html?steps=8423</code> also save steps for today.</p>
    <button class="btn full" data-act="closeSheet">Got it</button>`;
}

function platesSheet(w) {
  const bars = [[S.settings.bar, `Barbell (${S.settings.bar} kg)`], [S.settings.ezBar, `EZ bar (${S.settings.ezBar} kg)`], [15, "15 kg bar"], [0, "Leg press / sled (per side)"]];
  openSheet(`<h2 style="margin-top:0">🧮 Plate calculator</h2><div class="grid2"><div><label class="f">Total weight (kg)</label><input type="number" inputmode="decimal" id="pc-w" value="${w || 60}"></div>
    <div><label class="f">Bar</label><select id="pc-bar">${bars.map(([v, n]) => `<option value="${v}">${n}</option>`).join("")}</select></div></div>
    <div id="pc-out" style="margin-top:10px"></div><p class="tiny mut">Plates assumed: 25, 20, 15, 10, 5, 2.5, 1.25 kg.</p><button class="btn full" data-act="closeSheet">Done</button>`);
  updatePlates();
}
function updatePlates() {
  const w = num(document.getElementById("pc-w").value), b = Number(document.getElementById("pc-bar").value), out = document.getElementById("pc-out");
  if (w == null) { out.innerHTML = ""; return; }
  const r = L.platesPerSide(w, b), col = { 25: "#c53030", 20: "#2b6cb0", 15: "#d69e2e", 10: "#2f9e6b", 5: "#718096", 2.5: "#4a5568", 1.25: "#a0aec0" };
  out.innerHTML = r.underBar ? `<div class="note">That's lighter than the bar (${b} kg).</div>` : `<div class="small"><b>Each side:</b></div><div class="chips" style="margin:6px 0">${r.perSide.map(p => `<span class="chip" style="background:${col[p]};color:#fff;font-weight:700">${p}</span>`).join("") || '<span class="mut small">Nothing, just the bar</span>'}</div>
    <div class="small">Loaded: <b>${r.loaded} kg</b>${r.remainder ? ` · ${r.remainder} kg short (closest possible)` : ""}</div>`;
}

function mealFoodHits(q) {
  const { day, i } = UI.editMeal, m = dayPlanFor(day).meals[i], pr = P().profile || {};
  if (!q.trim()) return "";
  const list = L.searchFoods(FOODS.filter(f => (!m.fast || Nutrition.fastFoodOk(f)) && Nutrition.dietOk(f.diet || "vegan", pr.diet, m.where || "home")), q, 6);
  return list.length ? list.map(f => `<div class="item"><div class="body"><b>${foodIcon(f.name)}${esc(f.name)}</b><div class="tiny mut">${esc(f.serving || "")} · ${f.kcal} kcal · P ${f.protein}</div></div>
      <div class="addm">${[0.5, 1, 2].map(x => `<button class="chip" data-act="mealFoodAdd" data-name="${esc(f.name)}" data-m="${x}">${x === 0.5 ? "½" : "×" + x}</button>`).join("")}</div></div>`).join("") : `<div class="small mut" style="padding:6px 0">No match${m.fast ? " among fasting foods" : ""}.</div>`;
}
function mealSheet(day, i) {
  const m = dayPlanFor(day).meals[i];
  UI.editMeal = { day, i };
  openSheet(`<h2 style="margin-top:0">✎ ${esc(day)} · ${esc(m.time)}</h2><label class="f">Meal</label><input id="me-meal" value="${esc(m.meal)}">
    <label class="f" style="margin-top:8px">What you eat</label><textarea id="me-desc" rows="3">${esc(m.desc)}</textarea>
    <div class="grid2" style="margin-top:8px"><div><label class="f">kcal</label><input id="me-kcal" type="number" inputmode="numeric" value="${m.kcal}"></div><div><label class="f">Protein (g)</label><input id="me-p" type="number" inputmode="numeric" value="${m.protein}"></div></div>
    <div class="grid3" style="margin-top:8px">${[["me-c", "Carbs (g)", m.carbs], ["me-f", "Fat (g)", m.fat], ["me-fi", "Fibre (g)", m.fiber]].map(([id, lb, v]) => `<div><label class="f">${lb}</label><input id="${id}" type="number" inputmode="decimal" value="${Math.round((v || 0) * 10) / 10}"></div>`).join("")}</div>
    <input id="mf-q" placeholder="${m.fast ? "🔍 Add a fasting food: fills calories & protein for you" : "🔍 Add a food: fills calories & protein for you"}" autocomplete="off" style="margin-top:8px"><div id="mf-hits"></div>
    <div class="row" style="margin:4px 0"><button class="chip" data-act="mealFoodClear">Start from empty</button></div>
    <div class="row"><button class="btn" data-act="saveMeal">Save</button>${m.edited ? '<button class="btn ghost" data-act="resetMeal">Back to plan</button>' : ""}<button class="btn ghost" data-act="closeSheet">Cancel</button></div>`);
}

const bdFoods = () => FOODS.concat(recipeFoods());
const bdTitle = id => (String(id).startsWith("f:") ? id.slice(2) : (Nutrition.DISHES[id] || {}).name || id);
const bdKey = id => (UI.build.parts.findIndex(p => p[0] === id));
function bdList() {
  const b = UI.build, m = dayPlanFor(b.day).meals[b.i], foods = bdFoods(), c = Nutrition.customMeal(b.parts, foods), gk = m.goalKcal || 0, d = Math.round(c.kcal) - gk;
  const rows = b.parts.map(([id, q], k) => {
    const one = Nutrition.customMeal([[id, q]], foods);
    return `<div class="item"><div class="body"><b>${foodIcon(bdTitle(id))}${esc(bdTitle(id))}</b><div class="tiny mut">${esc(one.desc)} · ${Math.round(one.kcal)} kcal · P ${one.protein}</div></div>
      <div class="addm"><button class="chip" data-act="bdQty" data-k="${k}" data-d="-1" aria-label="Less">−</button><button class="chip" data-act="bdQty" data-k="${k}" data-d="1" aria-label="More">+</button><button class="chip" data-act="bdDel" data-k="${k}" aria-label="Remove">✕</button></div></div>`;
  }).join("");
  return `${rows || '<div class="small mut" style="padding:6px 0">Nothing yet. Search below and tap Add on each thing you want in this meal.</div>'}
    <div class="grid3" style="margin-top:8px">${kpi("Calories", Math.round(c.kcal), "kcal")}${kpi("Protein", c.protein + " g", "")}${kpi("Carbs", c.carbs + " g", "")}${kpi("Fat", c.fat + " g", "")}${kpi("Fiber", c.fiber + " g", "")}${kpi("Goal", gk || "–", m.goalProtein ? `${m.goalProtein} g protein` : "")}</div>
    ${gk && b.parts.length ? `<div class="tiny mut" style="margin-top:4px">${Math.abs(d) < gk * 0.08 ? "Right on this meal's calorie goal." : d > 0 ? `${d} kcal over this meal's goal.` : `${-d} kcal under this meal's goal.`}</div>` : ""}`;
}
function bdHits(q) {
  const b = UI.build, m = dayPlanFor(b.day).meals[b.i];
  if (!q.trim()) return "";
  const list = Nutrition.searchParts(P().profile || {}, m, bdFoods(), q, 8);
  return list.length ? list.map(r => `<div class="item"><div class="body"><b>${foodIcon(r.name)}${esc(r.name)}</b><div class="tiny mut">${esc(r.sub)} · ${r.kcal} kcal · P ${r.protein}</div></div>
      <div class="addm"><button class="chip" data-act="bdAdd" data-id="${esc(r.id)}">+ Add</button></div></div>`).join("") : `<div class="small mut" style="padding:6px 0">No match${m.fast ? " among fasting foods" : ""}. Try another word.</div>`;
}
function buildSheet(day, i) {
  const m = dayPlanFor(day).meals[i];
  UI.build = { day, i, parts: (m.parts || []).map(p => [p[0], p[1]]).filter(p => Nutrition.customMeal([p], bdFoods()).parts.length) };
  openSheet(`<div class="row between"><span class="tiny mut">${esc(day)} · ${esc(m.time)} · ${esc(m.meal)}</span><button class="chip" data-act="closeSheet">✕</button></div>
    <h2 style="margin:6px 0">🍳 Build your own</h2>
    <div class="small mut" style="margin-bottom:6px">${UI.build.parts.length ? "Starts from the planned meal. Change portions, remove things, or add recipes and foods." : "Add recipes and foods to make this meal your own."}</div>
    <label class="f">Name</label><input id="bd-name" value="${esc(m.edited ? m.name || "" : "")}" placeholder="My ${esc(m.meal.toLowerCase())}" maxlength="40">
    <h3>In this meal</h3><div id="bd-list">${bdList()}</div>
    <input id="bd-q" placeholder="${m.fast ? "🔍 Add a fasting recipe or food…" : "🔍 Add a recipe or food: dal, roti, paneer, banana…"}" autocomplete="off" style="margin-top:8px"><div id="bd-hits"></div>
    <div class="row wrap" style="margin-top:10px"><button class="btn" data-act="bdSave">Save meal</button>${m.edited ? '<button class="btn ghost" data-act="resetMeal2">Back to plan</button>' : ""}<button class="btn ghost" data-act="closeSheet">Cancel</button></div>`);
}

function reportSheet() {
  UI.report = reportText();
  openSheet(`<h2 style="margin-top:0">📤 Weekly report</h2><canvas id="recap" class="recap" width="1080" height="1350" aria-label="Weekly recap card"></canvas><pre>${esc(UI.report)}</pre>
    <div class="row wrap"><button class="btn cta" data-act="shareRecap">Share image</button><a class="btn okb" href="https://wa.me/?text=${encodeURIComponent(UI.report)}" target="_blank" rel="noopener">WhatsApp</a>
    ${navigator.share ? '<button class="btn" data-act="shareReport">Share…</button>' : ""}<button class="btn sec" data-act="copyReport">Copy</button><button class="btn ghost" data-act="closeSheet">Close</button></div>`);
}

async function shareBlob(blob, name, title) {
  const f = new File([blob], name, { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title }); } catch (e) { /* cancelled */ } return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500); toast("Saved the image");
}
/** A shareable weekly recap card, drawn on a canvas (no network, nothing leaves the phone until you share it). */
function drawRecap(cv) {
  const r = reportData(), x = cv.getContext("2d"), W = 1080, H = 1350, days = r.days, logged = days.filter(d => d.logged), n = logged.length || 1;
  const planned = days.filter(d => d.workoutPlanned).length, done = days.filter(d => d.workoutPlanned && d.workoutDone).length;
  const avgScore = Math.round(logged.reduce((a, d) => a + d.score, 0) / n), pDays = logged.filter(d => d.protein >= r.targets.proteinMin).length;
  const dw = r.weightNow != null && r.weightPrev != null ? r.weightNow - r.weightPrev : null;
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#4338ca"); g.addColorStop(.55, "#7c3aed"); g.addColorStop(1, "#c026d3"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = "rgba(255,255,255,.07)"; x.beginPath(); x.arc(W - 120, 160, 360, 0, 7); x.fill(); x.beginPath(); x.arc(80, H - 80, 300, 0, 7); x.fill();
  const F = "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif", rr = (a, b, w, h, rad) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, rad) : x.rect(a, b, w, h); };
  x.fillStyle = "#fff"; x.font = `800 44px ${F}`; x.fillText("Gritlab", 80, 120); x.font = `500 34px ${F}`; x.fillStyle = "rgba(255,255,255,.8)"; x.fillText(`${r.weekLabel} · ${r.rangeLabel}`, 80, 172);
  x.fillStyle = "#fff"; x.font = `800 96px ${F}`; x.fillText(r.name, 80, 320);
  x.font = `600 40px ${F}`; x.fillStyle = "rgba(255,255,255,.85)"; x.fillText("My week", 80, 380);
  const tiles = [[`${done}/${planned}`, "workouts"], [`${avgScore}%`, "avg daily score"], [`${pDays}/7`, "protein days"], [dw == null ? `${r.streak}` : `${dw <= 0 ? "" : "+"}${dw.toFixed(1)} kg`, dw == null ? "day streak" : "vs last week"]];
  tiles.forEach(([v, l], i) => { const a = 80 + (i % 2) * 460, b = 450 + Math.floor(i / 2) * 290;
    x.fillStyle = "rgba(255,255,255,.16)"; rr(a, b, 440, 260, 36); x.fill();
    x.fillStyle = "#fff"; x.font = `800 100px ${F}`; x.fillText(v, a + 36, b + 138); x.font = `500 36px ${F}`; x.fillStyle = "rgba(255,255,255,.82)"; x.fillText(l, a + 36, b + 200); });
  x.fillStyle = "#fff"; x.font = `700 44px ${F}`;
  const foot = [`🔥 ${r.streak}-day streak${r.saves ? ` (${r.saves} saved)` : ""}`, r.prs.length ? `🏆 ${r.prs.length} new PR${r.prs.length > 1 ? "s" : ""}` : ""].filter(Boolean);
  foot.forEach((t, i) => x.fillText(t, 80, 1080 + i * 64));
  x.font = `500 30px ${F}`; x.fillStyle = "rgba(255,255,255,.7)"; x.fillText("Private. Offline. Made with Gritlab.", 80, H - 70);
}
const recapBlob = () => new Promise(res => { const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1350; drawRecap(cv); cv.toBlob(res, "image/png"); });

// ---------- demo data (deterministic) ----------
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function makeDemo() {
  const st = normalize(fresh()), start = nextMonday(L.addDays(TODAY, -27));
  st.start = start;
  Object.keys(DEMO_PROFILES).forEach(name => { st.profiles[name] = Object.assign(blankProfile(), { profile: JSON.parse(JSON.stringify(DEMO_PROFILES[name])) }); PLAN[name] = buildPlan(DEMO_PROFILES[name]); });
  st.active = "Arjun";
  Object.keys(DEMO_PROFILES).forEach((name, ni) => {
    const p = PLAN[name], prof = st.profiles[name], r = rng(ni ? 11 : 7);
    for (let k = start; k <= TODAY; k = L.addDays(k, 1)) {
      const i = L.daysBetween(start, k), wd = L.weekdayKey(k), dp = p.days[wd], log = emptyLog();
      dp.meals.forEach((m, j) => { if ((m.kcal || m.protein) && r() < 0.9) log.meals[j] = true; });
      L.supplementItems(dp).forEach(s => { if (r() < 0.88) log.supps[s.key] = true; });
      if (r() < 0.4) log.extra.push({ name: "Chai with sugar", kcal: 80, protein: 2, carbs: 11.4, fat: 2.5, fiber: 0 });
      log.water = Math.round(p.targets.water * (0.75 + 0.4 * r()) * 4) / 4;
      log.steps = Math.round((p.targets.steps * (0.65 + 0.55 * r())) / 100) * 100;
      log.sleep = Math.round((6.25 + 1.5 * r()) * 4) / 4;
      log.weight = Math.round((p.bwStart - 0.075 * i + (r() - 0.5) * 0.7) * 10) / 10;
      if (wd === "Sun") { log.waist = Math.round(((ni ? 92 : 86) - (0.4 * i) / 7) * 2) / 2; log.neck = ni ? 39 : 37; }
      const wo = p.workouts[wd], ph = L.phase(L.programWeek(start, k));
      if (wo && r() < 0.92) {
        wo.exercises.forEach(ex => {
          const sug = L.suggestWeight(ex, exHistory(ex.name, k, prof), ph);
          const id = Data.exId(ex.name); prof.exNames[id] = ex.name;
          log.workout.sets[id] = Array.from({ length: L.setsFor(ex.n, ph) }, () => Data.stamp({ w: sug.weight || 0, r: Math.min(ex.hi + 1, ex.lo + Math.floor(r() * (ex.hi - ex.lo + 3))) }, new Date(k + "T18:00:00").getTime()));
        });
        log.workout.done = true;
      }
      if (wd === "Sun") prof.vitD.push(k);
      prof.logs[k] = log;
    }
    prof.spends = [{ id: "d1", date: start, cat: "Supplements", amount: 8049, note: "Whey 2 kg" }, { id: "d2", date: L.addDays(start, 1), cat: "Groceries", amount: 2200, note: "Weekly shop" }];
    p.supplements.forEach(s => { prof.purchases[s.id] = start; });
  });
  return st;
}

// ---------- render ----------
function renderChrome() {
  // Each phone belongs to one person; the switcher only appears in demo mode.
  Morph.into(document.getElementById("who"), demoMode
    ? Object.keys(PLAN).map(n => `<button class="${n === S.active ? "on" : ""}" data-act="who" data-v="${n}">${n}</button>`).join("")
    : S.active && PLAN[S.active] ? `<button class="on avbtn" data-act="tab" data-v="profile">${avatarHtml(22)} ${esc(S.active)}</button>` : "");
  UI.last[groupOf(UI.tab).id] = UI.tab;
  Morph.into(document.getElementById("nav"), NAV_GROUPS.map(g => { const on = g === groupOf(UI.tab); return `<button class="${on ? "on" : ""}" data-act="tab" data-v="${groupTarget(g)}"${on ? ' aria-current="page"' : ""}><span class="ic">${icon(g.ic, 22, on ? 2.3 : 1.9)}${g.id === "me" && S.active && PLAN[S.active] && suppNudgeOn() ? '<i class="ndot" aria-label="Supplement prices needed"></i>' : ""}</span>${g.lb}</button>`; }).join(""));
  document.body.classList.toggle("bottomnav", S.settings.nav === "bottom");
  const mb = document.querySelector("header .menu"); if (mb) mb.style.visibility = S.active && PLAN[S.active] ? "" : "hidden";
  renderDrawer();
}
const VIEWS = { today: viewToday, train: viewTrain, eat: viewMeals, week: viewWeek, recipes: viewRecipes, supps: viewSupps, body: viewBody, health: viewHealth, stats: viewStats, trends: viewTrends, profile: viewProfile, mobility: viewMobility, posing: viewPosing, budget: viewBudget, data: viewData };
const tabOrder = t => { let n = 0; for (const g of NAV_GROUPS) for (const v of g.views) { if (v[0] === t) return n; n++; } return -1; };
function render() {
  applyTheme(); renderChrome();
  const hd = document.querySelector("header"); if (hd) document.documentElement.style.setProperty("--hh", hd.offsetHeight + "px");
  if (!S.active || !PLAN[S.active]) { document.getElementById("main").innerHTML = `<div class="card" style="text-align:center;padding:30px 16px"><div style="font-size:42px">🏋️</div><h2 style="justify-content:center">Welcome to Gritlab</h2><p class="small mut">Answer a few questions and get your own calorie targets, Indian meal plan, workouts and supplement guide.</p><button class="btn full okb" data-act="startWizard">Build my plan</button></div>`; return; }
  if (UI.tab === "money") UI.tab = "budget";
  if (!VIEWS[UI.tab]) UI.tab = "today";
  if (autoSkipMeals()) save();
  Router.sync(); UI.last[groupOf(UI.tab).id] = UI.tab;
  const main = document.getElementById("main");
  const html = segBar() + tipBar() + VIEWS[UI.tab]();
  const tmp = document.createElement("div"); tmp.innerHTML = html; decorate(tmp);
  if (UI.lastTab !== UI.tab || !main.firstElementChild) { const dir = tabOrder(UI.tab) - tabOrder(UI.lastTab); main.innerHTML = tmp.innerHTML; main.classList.remove("enter", "fwd", "back"); void main.offsetWidth; main.classList.add("enter"); if (UI.lastTab && dir) main.classList.add(dir > 0 ? "fwd" : "back"); UI.lastTab = UI.tab; } // new tab: fresh, with the entrance
  else { main.classList.remove("enter"); Morph.into(main, tmp.innerHTML); } // same tab: patch only what changed
  if (UI.tab === "data") loadSnaps();
  if (UI.tab === "posing") loadPosePhotos();
  Fig.mount(main); hookLazy(main);
  if (main.classList.contains("enter")) countUp(main);
  if (UI.tab === "body") loadPhotos();
  checkBadges();
  setTimeout(tourMaybe, 500);
}
function refreshToday() {
  [["scorebox", scoreBox], ["nutribox", nutriBox], ["gapbox", gapNudge]].forEach(([id, fn]) => Morph.into(document.getElementById(id), fn(UI.viewDate)));
  const rb = document.getElementById("remindbox"); if (rb) { const t = document.createElement("div"); t.innerHTML = reminderBox(); decorate(t); Morph.into(rb, t.innerHTML); }
}

// ---------- actions ----------
function addFoodToLog(f, m) {
  const at = document.getElementById("food-at"), t = at && /^\d\d:\d\d$/.test(at.value) ? at.value : UI.viewDate === TODAY ? nowHHMM() : "";
  mutLog(UI.viewDate).extra.push({ ...(t ? { at: t } : {}), ...(at && UI.addAfter != null ? { after: UI.addAfter } : {}), name: m === 1 ? f.name : `${f.name} ×${m}`, kcal: Math.round(f.kcal * m), protein: r1(f.protein * m), carbs: r1((f.carbs || 0) * m), fat: r1((f.fat || 0) * m), fiber: r1((f.fiber || 0) * m) });
  const rec = D().recentFoods.filter(n => n !== f.name); rec.unshift(f.name); D().recentFoods = rec.slice(0, 8);
}
const actions = {
  mealDetail: el => mealDetailSheet(el.dataset.day, Number(el.dataset.i)),
  mealSwap: el => {
    const { wd, i } = UI.mealCtx, alt = mealAlternatives(wd, i)[Number(el.dataset.k)];
    if (!alt) return;
    const e = D().mealEdits[wd] = D().mealEdits[wd] || {};
    e[i] = altEdit(alt);
    save(); render(); mealDetailSheet(wd, i); toast(`Swapped to ${alt.name}`);
  },
  gapSwap: el => {
    const s = (UI.gapSwaps || [])[Number(el.dataset.n)];
    if (!s) return;
    (D().mealEdits[s.wd] = D().mealEdits[s.wd] || {})[s.i] = altEdit(s.alt);
    save(); render(); toast(`Swapped to ${s.alt.name}`);
  },
  mealSwapHit: el => {
    const { wd, i } = UI.mealCtx, alt = (UI.mealHits || [])[Number(el.dataset.k)];
    if (!alt) return;
    const e = D().mealEdits[wd] = D().mealEdits[wd] || {};
    e[i] = altEdit(alt);
    save(); render(); mealDetailSheet(wd, i); toast(`Swapped to ${alt.name}`);
  },
  weekCost: () => weekCostSheet(),
  limitSet: () => { D().weekCap = Math.max(100, Math.round(weekShopCost() / 50) * 50); save(); weekCostSheet(); render(); },
  limitStep: el => { D().weekCap = Math.max(100, weekLimit() + Number(el.dataset.v)); save(); weekCostSheet(); render(); },
  limitNone: () => { D().weekCap = null; save(); weekCostSheet(); render(); },
  cheaper: () => {
    const lim = weekLimit(), wk = Math.round(weekShopCost()), r = makeCheaper(lim && wk > lim ? lim : Math.round(wk * 0.9));
    save(); render(); if (document.getElementById("wc-sheet")) weekCostSheet();
    toast(r.swaps ? `${r.swaps} swap${r.swaps > 1 ? "s" : ""}: about ${inr(r.before - r.after)} less a week` : "No cheaper swaps with the same calories and protein");
  },
  cheaperUndo: () => {
    (D().cheapUndo || []).forEach(u => { const e = D().mealEdits[u.wd] = D().mealEdits[u.wd] || {}; if (u.prev) e[u.i] = u.prev; else delete e[u.i]; });
    D().cheapUndo = []; save(); render(); if (document.getElementById("wc-sheet")) weekCostSheet(); toast("Meals back as they were");
  },
  mealReset: () => { const { wd, i } = UI.mealCtx; if (D().mealEdits[wd]) delete D().mealEdits[wd][i]; save(); render(); mealDetailSheet(wd, i); toast("Back to the plan's meal"); },

  startWizard: () => openWizard(S.settings.me || (Object.keys(S.profiles).find(n => !S.profiles[n].profile)) || null),
  editProfile: () => openWizard(S.active),
  addPerson: () => openWizard(null, true),
  switchProfile: el => { S.active = S.settings.me = el.dataset.v; save(); closeSheet(); render(); toast(`Now showing ${S.active}`); },
  wSet: el => { const f = el.dataset.f, v = el.dataset.v === "true" ? !UI.wiz.d[f] : el.dataset.v; UI.wiz.d[f] = v; if (f === "gymTime") UI.wiz.d.gymAt = Sched.DEFAULT_AT[v]; renderWizard(); },
  wToggle: el => { const f = el.dataset.f, a = UI.wiz.d[f] = UI.wiz.d[f] || [], i = a.indexOf(el.dataset.v); if (i >= 0) a.splice(i, 1); else a.push(el.dataset.v); renderWizard(); },
  wNext: () => {
    if (WIZ_STEPS[UI.wiz.step] === "Access") {
      const inp = document.getElementById("wtoken"), msg = document.getElementById("wtoken-msg"), btn = document.querySelector('[data-act="wNext"]');
      if (!inp || !inp.value.trim()) return toast("Paste your access token");
      if (btn) { btn.disabled = true; btn.textContent = "Checking…"; }
      return verifyAccess(inp.value).then(() => { UI.wiz.step++; renderWizard(); })
        .catch(e => { if (msg) msg.textContent = "⚠️ " + e.message; if (btn) { btn.disabled = false; btn.textContent = "Next ›"; } toast(e.message); });
    }
    const err = wizardError(); if (err) return toast(err); UI.wiz.step++; renderWizard(); document.querySelector(".wiz").scrollTop = 0; },
  wBack: () => { UI.wiz.step--; renderWizard(); },
  wFinish: finishWizard,
  wClose: () => { UI.wiz = null; closeSheet(); render(); },
  suppToggle: el => {
    const pr = D().profile, a = pr.supps = pr.supps || [], i = a.indexOf(el.dataset.id), powder = ["whey", "plant"].includes(el.dataset.id);
    if (i >= 0) a.splice(i, 1); else { a.push(el.dataset.id); ((pr.suppInfo = pr.suppInfo || {})[el.dataset.id] = pr.suppInfo[el.dataset.id] || {}).have = true; }
    PLAN[S.active] = buildPlan(pr); if (powder) { D().mealEdits = {}; toast("Meal plan updated for the protein powder change"); }
    save(); render();
  },
  suppNudgeOff: () => { D().suppSnooze = L.addDays(TODAY, 1); save(); render(); toast("OK, we'll ask again tomorrow"); },
  suppEdit: el => suppSheet(el.dataset.id ? -1 : Number(el.dataset.i), el.dataset.id),
  suppSave: () => {
    const g = id => { const e = document.getElementById(id); return e ? e.value.trim() : ""; }, pr = D().profile, sid = UI.suppId;
    const f = { brand: brandVal("sp-brand"), qty: g("sp-qty"), unit: g("sp-unit"), price: g("sp-price"), perDay: g("sp-perday"), per: g("sp-per") || "day" };
    const ack = document.getElementById("sp-ack");
    if (ack && !ack.checked) return toast("Tick the box to confirm you have read the note");
    const first = sid ? !(pr.suppInfo || {})[sid] && !(pr.supps || []).includes(sid) : UI.suppIdx < 0;
    if (first && !(Number(f.qty) > 0 && Number(f.price) > 0) && !UI.suppWarned) { UI.suppWarned = true; return toast("Add the pack size and price so Budget and Restock work. Tap Save again to skip."); }
    UI.suppWarned = false;
    const opened = g("sp-opened"), keep = id => { if (opened) (D().purchases = D().purchases || {})[id] = opened; };
    if (sid) { keep(sid); if (document.getElementById("sp-prot")) { f.protein = g("sp-prot"); f.serve = g("sp-serve"); } (pr.suppInfo = pr.suppInfo || {})[sid] = { ...(pr.suppInfo[sid] || {}), ...f, have: true }; if (!(pr.supps = pr.supps || []).includes(sid)) { pr.supps.push(sid); if (["whey", "plant"].includes(sid)) D().mealEdits = {}; } }
    else {
      const name = g("sp-name"); if (!name) return toast("Enter a name");
      const list = pr.customSupps = pr.customSupps || [], i = UI.suppIdx, old = i >= 0 ? list[i] : null, rec = { id: old ? old.id : "c" + Date.now(), name, slot: g("sp-slot"), ...f };
      if (old) list[i] = rec; else list.push(rec);
      keep(rec.id);
    }
    PLAN[S.active] = buildPlan(pr); save(); closeSheet(); render(); toast("Saved");
  },
  suppRemove: () => {
    const pr = D().profile;
    if (UI.suppId) { if ((pr.supps || []).includes(UI.suppId)) actions.suppToggle({ dataset: { id: UI.suppId } }); delete (pr.suppInfo || {})[UI.suppId]; save(); closeSheet(); render(); return toast("Removed"); }
    pr.customSupps.splice(UI.suppIdx, 1); PLAN[S.active] = buildPlan(pr); save(); closeSheet(); render(); toast("Removed");
  },  recipeOpen: el => { UI.recipeServ = 1; recipeSheet(el.dataset.id); },
  recipeFilter: el => { UI.recipeF = el.dataset.v; document.querySelectorAll('[data-act="recipeFilter"]').forEach(b => b.classList.toggle("sel", b.dataset.v === el.dataset.v)); refreshRecipeList(); },
  recipeFilterPick: el => { UI.recipeF = el.dataset.v; document.querySelectorAll('[data-act="recipeFilterPick"]').forEach(b => b.classList.toggle("sel", b.dataset.v === el.dataset.v)); refreshRecipeList("prepPick", "recipe-list-pick"); },
  recipeServ: el => { UI.recipeServ = Number(el.dataset.v); recipeSheet(el.dataset.id); },
  recipeToGrocery: el => { const n = UI.recipeServ || 1; addRecipeToGrocery(el.dataset.id, n); toast(`Added ${n} serving${n > 1 ? "s" : ""} to this week's grocery list`); },
  groceryExtraDel: el => { groceryExtras().splice(Number(el.dataset.i), 1); save(); grocerySheet(); },
  prepSwap: el => prepSwapSheet(el.dataset.k, el.dataset.label),
  prepSwapServ: el => { UI.prepSwap.serv = Number(el.dataset.v); document.querySelectorAll('[data-act="prepSwapServ"]').forEach(b => b.classList.toggle("sel", b === el)); },
  prepPick: el => { const ps = UI.prepSwap, groc = document.getElementById("ps-groc").checked; prepSwaps()[ps.key] = { type: "recipe", id: el.dataset.id, serv: ps.serv }; if (groc) addRecipeToGrocery(el.dataset.id, ps.serv); save(); prepSheet(); toast(groc ? "Swapped, and its ingredients are on the grocery list" : "Prep task swapped"); },
  prepCustom: () => { const t = document.getElementById("ps-text").value.trim(); if (!t) return toast("Type what you'll prep"); prepSwaps()[UI.prepSwap.key] = { type: "custom", text: t, min: num(document.getElementById("ps-min").value) || 15 }; save(); prepSheet(); },
  prepSkipTask: () => { prepSwaps()[UI.prepSwap.key] = { type: "skip" }; save(); prepSheet(); },
  prepUnswap: () => { delete prepSwaps()[UI.prepSwap.key]; save(); prepSheet(); },
  recipeNew: () => { UI.ingQ = ""; recipeBuilder(null); },
  recipeEdit: el => { UI.ingQ = ""; recipeBuilder((D().recipes || []).find(r => r.id === el.dataset.id)); },
  recipeCopy: el => { const r = allRecipes().find(x => x.id === el.dataset.id); UI.ingQ = ""; recipeBuilder({ id: "my-" + Date.now(), name: `${r.name} (mine)`, servings: 1, ing: r.ing.map(x => x.slice()), method: (r.method || []).join("\n") }); },
  recipeDel: el => { if (!confirm("Delete this recipe?")) return; D().recipes = (D().recipes || []).filter(r => r.id !== el.dataset.id); save(); closeSheet(); render(); },
  recipeLog: el => { const r = allRecipes().find(x => x.id === el.dataset.id), m = r.macros; addFoodToLog({ name: r.name, kcal: Math.round(m.kcal), protein: r1(m.protein), carbs: r1(m.carbs), fat: r1(m.fat), fiber: r1(m.fiber) }, 1); save(); closeSheet(); render(); toast(`Logged ${r.name}`); },
  ingAdd: el => { UI.recipe.ing.push([el.dataset.id, 100]); UI.ingQ = ""; renderBuilder(); },
  ingDel: el => { UI.recipe.ing.splice(Number(el.dataset.i), 1); renderBuilder(); },
  recipeSave: () => {
    const r = UI.recipe; r.name = document.getElementById("rb-name").value.trim(); r.servings = Math.max(1, num(document.getElementById("rb-serv").value) || 1);
    r.method = document.getElementById("rb-method").value.split("\n").map(x => x.trim()).filter(Boolean);
    if (!r.name || !r.ing.length) return toast("Add a name and at least one ingredient");
    D().recipes = (D().recipes || []).filter(x => x.id !== r.id).concat([r]); save(); closeSheet(); render(); toast("Recipe saved. It's in food search too");
  },

  qWeigh: () => { UI.tab = "today"; UI.open.quick = true; render(); const w = document.querySelector('[data-field="weight"]'); if (w) { w.scrollIntoView({ block: "center" }); w.focus(); } },
  demo: el => demoSheet(el.dataset.ex),
  libraryOpen: () => librarySheet({ mode: "browse", q: "", muscle: "", equip: "" }),
  timebox: el => { const v = Number(el.dataset.v) || 0, l = mutLog(UI.viewDate); if (v) l.timebox = v; else delete l.timebox; save(); render(); },
  coachFb: el => { coachRecord(el); save(); render(); toast(el.dataset.state === "rejected" ? "Okay, I won't suggest that for a while" : "I'll bring it back in a few days"); },
  coachDo: el => {
    const a = JSON.parse(el.dataset.args || "{}"), act = el.dataset.do;
    coachRecord(el); const d = D();
    if (act === "coachSwap") { actions.exSwap({ dataset: { day: a.day, i: a.slot } }); save(); return; }
    if (act === "coachReset") { d.liftReset = d.liftReset || {}; d.liftReset[Data.exId(a.name)] = TODAY; toast(`${a.name} restarts 10% lighter`, () => { delete d.liftReset[Data.exId(a.name)]; save(); render(); }); }
    else if (act === "coachTrim") { mutLog(TODAY).timebox = a.minutes; toast(`Session fitted to ${a.minutes} min`, () => { delete mutLog(TODAY).timebox; save(); render(); }); }
    else if (act === "coachTrimPick") UI.tab = "train";
    else if (act === "coachEat") UI.tab = "eat";
    save(); render();
  },
  libMuscle: el => { UI.lib.muscle = UI.lib.muscle === el.dataset.v ? "" : el.dataset.v; librarySheet(); },
  libEquip: el => { UI.lib.equip = UI.lib.equip === el.dataset.v ? "" : el.dataset.v; librarySheet(); },
  libOpen: el => libDetail(el.dataset.id),
  libBack: () => librarySheet(),
  exSwap: el => {
    const wd = el.dataset.day, i = Number(el.dataset.i), base = PLAN[S.active].workouts[wd].exercises[i], m = (base.muscles || [])[0] || "";
    librarySheet({ mode: "swap", day: wd, slot: i, fromName: base.name, q: "", equip: "", muscle: LIB_MUSCLE[m] || "" });
  },
  exAdd: el => librarySheet({ mode: "add", day: el.dataset.day, q: "", muscle: "", equip: "" }),
  libUse: el => {
    const e = EXLIB.find(x => x.id === el.dataset.id), c = UI.lib, d = D();
    if (c.mode === "swap") { const slot = PLAN[S.active].workouts[c.day].exercises[c.slot]; d.exSwaps = d.exSwaps || {}; (d.exSwaps[c.day] = d.exSwaps[c.day] || {})[c.slot] = libToExercise(e, slot); toast(`Swapped in ${e.n}`); }
    else { d.exExtra = d.exExtra || {}; (d.exExtra[c.day] = d.exExtra[c.day] || []).push(libToExercise(e)); toast(`Added ${e.n} to ${c.day}`); }
    save(); closeSheet(); UI.tab = "train"; UI.trainDay = c.day === L.weekdayKey(UI.viewDate) ? null : c.day; render();
  },
  libAddTo: el => { UI.lib = Object.assign(UI.lib || {}, { mode: "add", day: el.dataset.day }); actions.libUse(el); },
  exRemove: el => { const a = D().exExtra[el.dataset.day]; a.splice(Number(el.dataset.i), 1); save(); render(); },
  exRestore: el => { delete D().exSwaps[el.dataset.day][el.dataset.i]; save(); render(); toast("Back to the plan's exercise"); },
  focusOpen: () => { const wo = woFor(UI.viewDate), s = wo ? sessionState(UI.viewDate, wo) : null; UI.focus = s && s.started && s.resume > 0 ? s.resume : 0; UI.focusDraft = null; focusSheet(); },
  sessionStart: () => {
    const k = UI.viewDate, wo = woFor(k);
    if (!wo) return;
    if (sessionState(k, wo).started || mobDone(k, "warm") || mobDone(k, "pre") || UI.warmSkipped === k) return actions.focusOpen();
    sessionSheet();
  },
  sessionWarm: () => flowStart("warm"),
  sessionSkipWarm: () => { UI.warmSkipped = UI.viewDate; actions.focusOpen(); },
  buildUp: el => {
    const b = D().buildup = D().buildup || {}, n = el.dataset.ex, on = !b[n];
    if (on) b[n] = 1; else delete b[n];
    save(); toast(on ? "Ramp-up sets on: each set climbs to your top weight" : "Ramp-up sets off");
    if (el.dataset.focus) { UI.focusDraft = null; focusSheet(); } else render();
  },
  fNav: el => { UI.focus = Math.max(0, (UI.focus || 0) + Number(el.dataset.d)); UI.focusDraft = null; focusSheet(); },
  wheelTap: el => { const w = el.parentElement; w.scrollTo({ top: Number(el.dataset.i) * WHEEL_H, behavior: "smooth" }); },
  fRir: el => {
    const v = Number(el.dataset.v), d = UI.focusDraft; if (!d) return;
    d.rir = d.rir === v ? undefined : v;
    el.parentElement.querySelectorAll(".chip").forEach(c => c.classList.toggle("sel", Number(c.dataset.v) === d.rir));
  },
  fLog: el => {
    const wo = woFor(UI.viewDate), ex = wo.exercises[UI.focus || 0], s = Number(el.dataset.s), sets = mutSets(UI.viewDate, ex.name);
    const hist = exHistory(ex.name, UI.viewDate), prev = sets[s], rir = Data.cleanRir(UI.focusDraft.rir), set = { w: UI.focusDraft.w, r: UI.focusDraft.r }, chk = L.setCheck(ex, hist, set.w, set.r);
    if (chk && !confirm(setWarn(ex, chk, set.w, set.r))) return;
    if (prev && prev.id) set.id = prev.id;
    if (prev && prev.t) set.t = prev.t;
    if (rir != null) set.rir = rir;
    sets[s] = Data.stamp(set); UI.focusDraft.rir = undefined; save();
    prCelebrate(ex.name, set, hist);
    if (navigator.vibrate) navigator.vibrate(15);
    const n = Math.max(setsN(ex, dayPhase(UI.viewDate)), sets.length), more = sets.filter(x => x && x.r > 0).length < n;
    if (more || (UI.focus || 0) < wo.exercises.length - 1) startTimer(L.restSeconds(ex.rest), ex.name);
    if (!more && (UI.focus || 0) < wo.exercises.length - 1) { UI.focus++; UI.focusDraft = null; }
    focusSheet();
  },
  fFinish: () => { closeSheet(); const l = mutLog(UI.viewDate); if (!l.workout.done) actions.woDone(); else render(); if (!mobDone(UI.viewDate, "post")) cooldownPrompt(); },
  grpSend: () => { const msg = document.getElementById("grp-msg").value.trim(); if (!msg) return toast("Type a message first"); window.open(waLink(msg), "_blank"); },
  pastePartner: () => {
    const fail = () => toast("Copy your partner's whole WhatsApp message first, then tap Paste");
    if (!navigator.clipboard || !navigator.clipboard.readText) return fail();
    navigator.clipboard.readText().then(txt => {
      const p = parseChallengeCode(txt);
      if (!p) return fail();
      if (p.who === S.active.replace(/[^A-Za-z]/g, "")) return toast("That's your own code. Paste your partner's");
      S.partner = S.partner || {}; S.partner[p.who] = p; save(); render(); toast(`Got ${p.who}'s week ⚔️`);
    }).catch(fail);
  },
  checkin: checkinSheet,
  copyCheckin: () => (navigator.clipboard ? navigator.clipboard.writeText(UI.checkin).then(() => toast("Copied: paste it in WhatsApp")) : toast("Copy not supported here")),
  useAdaptive: el => {
    const a = D().adjust, v = Number(el.dataset.v), prev = JSON.parse(JSON.stringify(a.manual || {}));
    a.manual = Object.assign({}, a.manual, { kcal: v - a.kcalDelta, kcalLo: v - 50 - a.kcalDelta, kcalHi: v + 100 - a.kcalDelta });
    a.history.push({ date: UI.viewDate, delta: 0, kind: "adaptive", kcal: v, prevManual: prev }); save(); render(); toast(`New calorie target: ${v} kcal`);
  },
  setGoal: el => { D().goal = Object.assign(D().goal || {}, { mode: el.dataset.v }); save(); render(); toast(`Goal: ${{ cut: "Cut", maintain: "Maintain", bulk: "Lean bulk" }[el.dataset.v]}`); },

  who: el => { S.active = el.dataset.v; UI.statEx = null; UI.cmpA = UI.cmpB = null; save(); render(); },
  pickMe: el => {
    if (el.dataset.confirm && !confirm(`Make this ${el.dataset.v}'s phone? ${S.active}'s data stays saved here.`)) return;
    S.active = S.settings.me = el.dataset.v; UI.statEx = null; UI.cmpA = UI.cmpB = null; save(); closeSheet(); render();
    toast(`Hi ${S.active}! Next: ⚙ Settings → Add reminders to calendar`);
  },
  tab: el => { UI.tab = el.dataset.v; UI.trainDay = null; drawer(false); closeSheet(); render(); window.scrollTo(0, 0); },
  menu: () => drawer(!drawerIsOpen()),
  menuClose: () => drawer(false),
  reloadApp: () => { const r = navigator.serviceWorker && navigator.serviceWorker.getRegistration ? navigator.serviceWorker.getRegistration() : Promise.resolve(); r.then(g => (g ? g.update() : null)).catch(() => {}).finally(() => location.reload()); },
  navTool: el => { drawer(false); actions[el.dataset.v](el); },
  saveBackup: () => Backup.saveToPhone(true).catch(e => toast("Backup failed: " + e.message)),
  backupLater: () => { S.settings.backupSnooze = TODAY; save(); render(); },
  snapRestore: el => { if (confirm(`Restore all data from the snapshot of ${fmtDate(el.dataset.v.slice(0, 10))}? Today's data is snapshotted first, so you can undo.`)) Backup.restore(el.dataset.v).then(() => { location.reload(); }).catch(e => toast(e.message)); },
  repNew: () => healthReportSheet(null),
  repEdit: el => healthReportSheet(el.dataset.id),
  testOpen: el => testSheet(el.dataset.id),
  repSave: () => {
    const r = UI.repDraft, list = reports();
    r.date = document.getElementById("rep-date").value || TODAY; r.lab = document.getElementById("rep-lab").value.trim(); r.values = {};
    document.querySelectorAll("[data-rep]").forEach(el => { if (el.value !== "") r.values[el.dataset.rep] = Number(el.value); });
    if (!Object.keys(r.values).length) return toast("Enter at least one result");
    const isNew = r.isNew; delete r.isNew;
    const i = list.findIndex(x => x.id === r.id); if (i >= 0) list[i] = r; else list.push(r);
    const t = D().tests = D().tests || {}; // newest values feed supplement advice
    Object.entries(r.values).forEach(([id, v]) => { if (!t[id] || !t[id].date || t[id].date <= r.date) t[id] = { value: v, date: r.date }; });
    save(); closeSheet(); render(); toast(isNew ? `Report saved: ${Object.keys(r.values).length} results` : "Report updated");
  },
  repDel: () => { if (!confirm("Delete this report?")) return; D().reports = reports().filter(x => x.id !== UI.repDraft.id); save(); closeSheet(); render(); },
  day: el => { UI.viewDate = L.addDays(UI.viewDate, Number(el.dataset.d)); UI.trainDay = null; render(); },
  today: () => { UI.viewDate = TODAY; UI.trainDay = null; render(); },
  settings: settingsSheet,
  look(el) { S.settings.style = el.dataset.v; applyTheme(); save(); document.querySelectorAll(".look").forEach(b => b.classList.toggle("sel", b === el)); },
  closeSheet: () => { if (UI.flow) return actions.flowClose(); closeSheet(); render(); },
  waterSnooze: () => { const n = new Date(); mutLog(TODAY).waterSnooze = n.getHours() * 60 + n.getMinutes() + 30; save(); render(); toast("Water reminder in 30 min"); },
  water: el => { const d = Number(el.dataset.d); undoable(UI.viewDate, `${d > 0 ? "+" : "−"}${Math.abs(d * 1000)} ml`, () => { const l = mutLog(UI.viewDate); l.water = Math.max(0, Math.round(((l.water || 0) + d) * 100) / 100); }); },
  meal: el => { if (mealSkipped(getLog(UI.viewDate), el.dataset.i)) return mealAteSheet(UI.viewDate, Number(el.dataset.i)); const m = dayPlan(UI.viewDate).meals[el.dataset.i], was = !!getLog(UI.viewDate).meals[el.dataset.i]; undoable(UI.viewDate, `${was ? "Unticked" : "✓"} ${m ? m.meal : "meal"}`, () => {
    const l = mutLog(UI.viewDate), i = el.dataset.i; l.meals[i] = !l.meals[i];
    if (l.meals[i]) { delete l.mealSkip[i]; if (UI.viewDate === TODAY) l.mealAt[i] = nowHHMM(); } else delete l.mealAt[i];
  }); },
  mealSkip: el => {
    const k = UI.viewDate, i = el.dataset.i;
    if (!mealSkipped(getLog(k), i)) return mealSkipSheet(k, Number(i));
    actions.mealSkipGo({ dataset: { i } });
  },
  skipSwap: () => { const { k, i } = UI.mealSkip; closeSheet(); mealDetailSheet(L.weekdayKey(k), i); },
  skipLater: () => { const { k, i } = UI.mealSkip; closeSheet(); mealTimeSheet(k, i); },
  skipAdd: () => { closeSheet(); actions.addFoodOpen(); },
  mealSkipGo: el => {
    closeSheet();
    const k = UI.viewDate, i = el.dataset.i != null ? el.dataset.i : UI.mealSkip.i, m = dayPlan(k).meals[i], was = mealSkipped(getLog(k), i);
    undoable(k, was ? `Back on the plan: ${m.meal}` : `Skipped ${m.meal}${m.protein ? ` (−${m.protein} g protein)` : ""}`, () => {
      const l = mutLog(k);
      if (was) l.mealSkip[i] = 0; else { l.mealSkip[i] = true; delete l.meals[i]; delete l.mealAt[i]; }
    });
  },
  mealTime: el => mealTimeSheet(UI.viewDate, Number(el.dataset.i)),
  mealAte: el => mealAteSheet(UI.viewDate, Number(el.dataset.i)),
  maNow: () => { const inp = document.getElementById("ma-time"); if (inp) inp.value = nowHHMM(); },
  maPlanned: el => { const inp = document.getElementById("ma-time"); if (inp) inp.value = el.dataset.v; },
  maSave: () => {
    const { k, i } = UI.mealAte, t = (document.getElementById("ma-time") || {}).value;
    if (!/^\d\d:\d\d$/.test(t || "")) return toast("Pick the time you ate");
    const m = dayPlan(k).meals[i];
    closeSheet();
    undoable(k, `Logged ${m.meal}, ate at ${t}`, () => { const l = mutLog(k); l.meals[i] = true; delete l.mealSkip[i]; l.mealAt[i] = t; });
  },
  mtStep: el => { const inp = document.getElementById("mt-time"); if (inp && inp.value) inp.value = Sched.fmt(Sched.toMin(inp.value) + Number(el.dataset.d)); },
  mtSave: () => {
    const { k, i } = UI.mealTime, t = (document.getElementById("mt-time") || {}).value, scope = (document.querySelector('input[name="mt-scope"]:checked') || {}).value;
    if (!/^\d\d:\d\d$/.test(t || "")) return toast("Pick a time first");
    const d = D(), wd = L.weekdayKey(k);
    if (scope === "wd") { (d.mealTimes = d.mealTimes || {})[wd] = d.mealTimes[wd] || {}; d.mealTimes[wd][i] = t; if (d.mealMove && d.mealMove[k]) delete d.mealMove[k][i]; }
    else { (d.mealMove = d.mealMove || {})[k] = d.mealMove[k] || {}; d.mealMove[k][i] = t; }
    if (mealAutoSkipped(getLog(k), i)) delete mutLog(k).mealSkip[i];
    save(); closeSheet(); render(); toast(`🕒 ${dayPlan(k).meals[i].meal} at ${t}${scope === "wd" ? ` every ${wd}` : ""}`);
  },
  mtReset: () => {
    const { k, i } = UI.mealTime, d = D(), wd = L.weekdayKey(k);
    if (d.mealMove && d.mealMove[k]) delete d.mealMove[k][i];
    if (d.mealTimes && d.mealTimes[wd]) delete d.mealTimes[wd][i];
    save(); closeSheet(); render(); toast("Back to the plan's time");
  },
  mtAte: () => {
    const { k, i } = UI.mealTime, t = (document.getElementById("mt-ate") || {}).value;
    if (!/^\d\d:\d\d$/.test(t || "")) return toast("Pick a time first");
    mutLog(k).mealAt[i] = t; save(); closeSheet(); render(); toast(`Logged: ate at ${t}`);
  },
  rhythmMove: el => {
    const r = rhythmReport().find(x => x.key === el.dataset.key);
    if (!r) return;
    const d = D(); d.mealTimes = d.mealTimes || {};
    r.pairs.forEach(p => { const [wd, i] = p.split(":"); (d.mealTimes[wd] = d.mealTimes[wd] || {})[i] = r.typical; });
    save(); render(); toast(`${r.label} now at ${r.typical}`);
  },
  rhythmNo: el => { const d = D(); d.rhythm = d.rhythm || {}; (d.rhythm.dismissed = d.rhythm.dismissed || {})[`${el.dataset.key}|${el.dataset.kind}`] = TODAY; save(); render(); },
  rhythmQuiet: el => { const d = D(); d.rhythm = d.rhythm || {}; (d.rhythm.quiet = d.rhythm.quiet || {})[el.dataset.key] = true; save(); render(); toast(`No more nudges for ${el.dataset.key}`); },
  rhythmUnmute: el => { const q = (D().rhythm || {}).quiet; if (q) delete q[el.dataset.key]; save(); render(); },
  supp: el => { const was = !!getLog(UI.viewDate).supps[el.dataset.key]; undoable(UI.viewDate, was ? "Unticked supplement" : "✓ Supplement taken", () => { const l = mutLog(UI.viewDate); l.supps[el.dataset.key] = !l.supps[el.dataset.key]; }); },
  doneRem: el => {
    if (el.dataset.kind === "weigh") { UI.tab = "today"; UI.open.quick = true; render(); const w = document.querySelector('[data-field="weight"]'); if (w) w.focus(); return; }
    if (el.dataset.kind === "water") { const l = mutLog(UI.viewDate); l.water = Math.round(((l.water || 0) + 0.25) * 100) / 100; save(); render(); toast(`💧 ${l.water.toFixed(2)} L today`); return; }
    if (el.dataset.kind === "steps") { actions.pasteSteps(); return; }
    if (el.dataset.kind === "night") { const l = mutLog(UI.viewDate); l.night = Object.assign(l.night || {}, el.dataset.i === "all" ? Object.fromEntries(nightJobs(UI.viewDate).map((j, n) => [n, true])) : { [el.dataset.i]: true }); save(); render(); toast("🌙 Done. Tomorrow's sorted"); return; }
    if (el.dataset.kind === "prep") { prepSheet(); return; }
    const l = mutLog(UI.viewDate), i = Number(el.dataset.i), m = dayPlan(UI.viewDate).meals[i];
    if (m.kcal || m.protein) { l.meals[i] = true; delete l.mealSkip[i]; if (UI.viewDate === TODAY) l.mealAt[i] = nowHHMM(); }
    L.supplementItems({ meals: [m] }).forEach(s => { if (!/opt\./i.test(s.label)) l.supps[s.key] = true; });
    save(); render();
  },
  pasteSteps: () => {
    const fail = () => { toast("Couldn't read a step count. Type it in the Steps box."); UI.open.quick = true; render(); const i = document.querySelector('[data-field="steps"]'); if (i) i.focus(); };
    if (!navigator.clipboard || !navigator.clipboard.readText) return fail();
    navigator.clipboard.readText().then(txt => {
      const n = parseSteps(txt);
      if (n == null) return fail();
      setSteps(UI.viewDate, n); render(); toast(`👟 ${n.toLocaleString("en-IN")} steps saved`);
    }).catch(fail);
  },
  stepHelp: () => openSheet(stepHelpHtml()),
  addFoodOpen: () => addFoodSheet(),
  extraTime: el => {
    const f = (getLog(UI.viewDate).extra || [])[Number(el.dataset.i)];
    if (!f) return;
    openSheet(`<div class="row between"><h2 style="margin:0">🕒 When did you have it?</h2><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
      <div class="small mut" style="margin:6px 0">${esc(f.name)}</div>
      <input id="xt-time" type="time" value="${esc(f.at || "")}" style="width:100%">
      <div class="row" style="margin-top:10px"><button class="btn" data-act="extraTimeSave" data-i="${el.dataset.i}">Save time</button><button class="btn ghost" data-act="closeSheet">Cancel</button></div>`);
  },
  extraTimeSave: el => {
    const v = document.getElementById("xt-time").value, f = (getLog(UI.viewDate).extra || [])[Number(el.dataset.i)];
    if (!f) return;
    if (!/^\d\d:\d\d$/.test(v)) return toast("Pick a time first");
    mutLog(UI.viewDate).extra[Number(el.dataset.i)].at = v; save(); closeSheet(); render(); toast(`Logged at ${v}`);
  },
  ateElse: el => addFoodSheet(Number(el.dataset.i)),
  portions: portionsSheet,
  cmpMode: el => { UI.cmpMode = el.dataset.v; loadPhotos(); },
  portionGroup: el => { UI.porG = el.dataset.g; document.querySelectorAll("#por-g .chip").forEach(c => c.classList.toggle("sel", c.dataset.g === UI.porG)); document.getElementById("por-list").innerHTML = portionList(document.getElementById("por-q").value, UI.porG); },
  portionLog: el => { const r = Portions.ALL[Number(el.dataset.i)]; addFoodToLog({ ...r, name: `${r.name} (${r.portion})` }, 1); save(); render(); toast(`Logged ${r.name}`); },
  customOpen: customizeSheet,
  tourNext: () => { if (UI.tour) { UI.tour.i = Math.min(UI.tour.i + 1, TOUR.length - 1); tourShow(); } },
  tourBack: () => { if (UI.tour) { UI.tour.i = Math.max(UI.tour.i - 1, 0); tourShow(); } },
  tourEnd, tourStart,
  tipOff: el => { (S.settings.tips = S.settings.tips || {})[el.dataset.v] = 1; save(); render(); },
  exListOpen: () => { UI.open.exlist = true; closeSheet(); render(); },
  trainDayPick: el => { UI.trainDay = el.dataset.v; closeSheet(); render(); },
  addFood: el => {
    const f = recipeFoods().concat(D().customFoods, FOODS).find(x => x.name === el.dataset.name);
    if (!f) return toast("Food not found");
    addFoodToLog(f, Number(el.dataset.m)); save(); render(); toast(`Added ${f.name}`);
  },
  addExtra: () => {
    const name = document.getElementById("xf-name").value.trim(), kcal = num(document.getElementById("xf-kcal").value), p = num(document.getElementById("xf-p").value) || 0;
    if (!name || kcal == null) return toast("Add a food name and its calories");
    const f = { name, serving: "1 serving", kcal, protein: p };
    if (document.getElementById("xf-save").checked) D().customFoods = D().customFoods.filter(x => x.name !== name).concat([f]);
    addFoodToLog(f, 1); save(); render(); ["xf-name", "xf-kcal", "xf-p"].forEach(i => { const x = document.getElementById(i); if (x) x.value = ""; }); toast(`Added ${f.name}`);
  },
  delExtra: el => { const f = (getLog(UI.viewDate).extra || [])[Number(el.dataset.i)]; undoable(UI.viewDate, `Removed ${f ? f.name : "food"}`, () => { mutLog(UI.viewDate).extra.splice(Number(el.dataset.i), 1); }); },
  delMyFood: el => { D().customFoods.splice(Number(el.dataset.i), 1); save(); render(); },
  vitdDel: el => { const v = D().vitD, i = v.indexOf(el.dataset.d); if (i >= 0) v.splice(i, 1); save(); render(); toast("Dose removed"); },
  vitdReset: () => { if (!confirm("Clear all Vitamin D doses and start the course again?")) return; D().vitD.length = 0; save(); render(); toast("Vitamin D tracker reset"); },
  vitd: () => { const v = D().vitD, i = v.indexOf(UI.viewDate); if (i >= 0) v.splice(i, 1); else v.push(UI.viewDate); save(); render(); },
  trainDay: el => { UI.trainDay = el.dataset.v; render(); },
  addSet: el => {
    const n = el.dataset.ex, wo = woFor(UI.viewDate), ex = (wo && wo.exercises.find(e => e.name === n)) || findEx(n), cur = mutSets(UI.viewDate, n);
    while (cur.length < setsN(ex, dayPhase(UI.viewDate))) cur.push(Data.stamp({}));
    cur.push(Data.stamp({})); save(); render();
  },
  woDone: () => {
    const l = mutLog(UI.viewDate); l.workout.done = !l.workout.done; save(); render();
    if (!l.workout.done) return;
    toast("Workout logged 💪"); stopTimer();
    const wo = woFor(UI.viewDate), prs = allPRs().filter(p => p.date === UI.viewDate);
    setTimeout(() => sharePrompt(`💪 ${S.active} finished ${wo ? wo.title : "the workout"}${prs.length ? ` · 🏆 ${prs.length} PR${prs.length > 1 ? "s" : ""}: ${prs.slice(0, 3).map(p => `${p.ex} ${p.w}×${p.r}`).join(", ")}` : ""}`, "Workout logged 💪"), 400);
  },
  tStart: el => { const ex = findEx(el.dataset.ex); startTimer(L.restSeconds(ex.rest), ex.name); },
  tAdj: el => { if (timer) { timer.end += Number(el.dataset.d) * 1000; timer.total = Math.max(timer.total, Math.round((timer.end - Date.now()) / 1000)); updateTimer(); } },
  tStop: stopTimer,
  plates: () => platesSheet(),
  eatDay: el => { UI.eatDay = el.dataset.v; render(); },
  openGrocery: () => grocerySheet(),
  schedOpen: () => scheduleSheet(),
  schedSkip: () => schedApply(Sched.skip(UI.viewDate), "Skipped. Today is a rest day"),
  schedMove: el => schedApply(Sched.moveTo(schedOf(), UI.viewDate, el.dataset.to, plannedWd), `Moved to ${fmtDate(el.dataset.to)}`),
  schedSwapAsk: el => swapSheet(UI.viewDate, el.dataset.to),
  schedSwapGo: () => { const c = UI.swapCtx; if (!c) return; const ch = Sched.rotate(schedOf(), c.k, c.to, plannedWd), t = Object.keys(ch).length; schedApply(ch, `Sessions swapped (${t} days updated)`); },
  schedPush: () => schedApply(Sched.pushBack(schedOf(), UI.viewDate, plannedWd), "Week pushed back a day"),
  schedDo: el => schedApply({ [UI.viewDate]: { wo: el.dataset.wd } }, `${workoutFor(el.dataset.wd).title} today 💪`),
  schedReset: () => { const s = schedOf()[UI.viewDate]; if (s) { delete s.wo; if (!Object.keys(s).length) delete schedOf()[UI.viewDate]; } save(); closeSheet(); render(); toast("Back to the plan"); },
  schedAtReset: () => schedSetAt(Sched.gymAt(P().profile)),
  schedUsual: () => {
    const v = document.getElementById("sc-usual").value, pr = P().profile;
    if (!v) return;
    const bucket = Sched.bucketOf(v), rebuild = bucket !== pr.gymTime;
    pr.gymAt = v; pr.gymTime = bucket;
    if (rebuild) { D().mealEdits = {}; PLAN[S.active] = buildPlan(pr); }
    save(); closeSheet(); render(); toast(rebuild ? `Usual time ${v}. Meal plan rebuilt for ${bucket} training` : `Usual gym time is now ${v}`);
  },
  flowStart: el => flowStart(el.dataset.kind),
  flowPause: () => { if (!UI.flow) return; UI.flow.running = !UI.flow.running; flowPaint(); },
  flowNav: el => flowGo(Number(el.dataset.d)),
  flowClose: () => { UI.flow = null; clearInterval(flowTick); flowTick = null; releaseWake(); closeSheet(); render(); },
  drillInfo: el => drillSheet(el.dataset.id),
  poseGroup: el => { UI.poseGroup = el.dataset.v; render(); window.scrollTo(0, 0); },
  ytPlay: el => { el.outerHTML = `<div class="yt ${el.classList.contains("short") ? "short" : ""}" data-id="${el.dataset.id}"><iframe src="https://www.youtube-nocookie.com/embed/${el.dataset.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`; },
  mobFilter: el => { UI.mob = UI.mob || {}; UI.mob[el.dataset.f] = el.dataset.v; render(); },
  recSet: el => { const l = mutLog(UI.viewDate); l.recovery = Object.assign(l.recovery || {}, { [el.dataset.f]: Number(el.dataset.v) }); save(); recRefresh(); },
  recPain: () => { const l = mutLog(UI.viewDate); l.recovery = Object.assign(l.recovery || {}, { pain: !(l.recovery || {}).pain }); save(); recRefresh(); },
  recApply: el => { const l = mutLog(UI.viewDate); l.recovery.applied = el.dataset.v; save(); render(); toast(el.dataset.v === "light" ? "Lighter session set. Check the Train tab" : "Recovery session set"); },
  recUndo: () => { const l = mutLog(UI.viewDate); if (l.recovery) delete l.recovery.applied; save(); render(); toast("Back to the normal session"); },
  deloadSet: el => { const mon = weekStartOf(el.dataset.v === "next" ? L.addDays(UI.viewDate, 7) : UI.viewDate); D().deloads = [...new Set((D().deloads || []).concat(mon))]; save(); render(); toast(`Deload week from ${fmtDate(mon)}. Half the sets, about 10% lighter`); },
  deloadCancel: () => { const mon = weekStartOf(UI.viewDate); D().deloads = (D().deloads || []).filter(d => d !== mon); save(); render(); toast("Deload cancelled"); },
  deloadSnooze: () => { D().deloadSnooze = L.addDays(UI.viewDate, 7); save(); render(); toast("OK. I'll ask again in a week if it's still needed"); },
  strengthOpen: el => strengthSheet(el.dataset.id),
  openPrep: () => prepSheet(),
  gTick: el => { const g = groceryState(), k = el.dataset.k; if (g.checked[k]) delete g.checked[k]; else { g.checked[k] = true; g.at = g.at || TODAY; } groceryTicked(k, !!g.checked[k]); save(); tickRow(el, g.checked[k]);
    const left = groceryList().flatMap(c => c.items).filter(x => !g.checked[x.key]).length, n = document.getElementById("g-left"); if (n) n.textContent = left; if (!left) { confetti(); toast("All shopping done 🎉"); } },
  gInfo: el => groceryItemSheet(el.dataset.k),
  gInfoSave: () => { const g = id => { const e = document.getElementById(id); return e ? e.value.trim() : ""; }, f = { brand: brandVal("gi-brand"), qty: g("gi-qty"), unit: g("gi-unit"), price: g("gi-price") };
    if (f.brand || f.qty !== "" || f.price !== "") groceryInfo()[UI.gKey] = f; else delete groceryInfo()[UI.gKey];
    groceryPaid(UI.gKey, f); save(); grocerySheet(); toast("Saved"); },
  gInfoClear: () => { delete groceryInfo()[UI.gKey]; groceryPaid(UI.gKey, {}); save(); grocerySheet(); },
  priceLevel: el => { S.settings.priceLevel = el.dataset.v; save(); if (document.getElementById("g-left")) grocerySheet(); else { if (document.getElementById("wc-sheet")) weekCostSheet(); render(); } },
  foodReset: el => { delete D().overrides.food[el.dataset.id]; save(); render(); },
  spendSheet: el => spendSheet(el && el.dataset && el.dataset.cat),
  spAmt: el => { const i = document.getElementById("sp-amt"); if (i) { i.value = el.dataset.v; i.focus(); } },
  spCat: el => { const c = document.getElementById("sp-cat"); if (c) c.value = el.dataset.v; document.querySelectorAll("#sp-cats .chip").forEach(b => b.classList.toggle("sel", b === el)); },
  capStep: el => { D().weekCap = Math.max(100, moneyWeek().cap + Number(el.dataset.v)); save(); render(); },
  capUse: el => { D().weekCap = Number(el.dataset.v); save(); render(); },
  capReset: () => { D().weekCap = null; save(); render(); },
  weekGo: el => { UI.moneyWk = Math.min(0, (UI.moneyWk || 0) + Number(el.dataset.v)); render(); },
  fastToggle: () => { const pr = P().profile, wd = L.weekdayKey(UI.viewDate), on = new Set(pr.fastDays || []), was = on.has(wd);
    was ? on.delete(wd) : on.add(wd); pr.fastDays = [...on]; PLAN[S.active] = buildPlan(pr); if (D().mealEdits) delete D().mealEdits[wd]; save(); render();
    toast(was ? `${wd} is back to your normal plan` : `${wd} is now a fasting day: menu and grocery list updated`); },
  spendAll: () => { UI.allSpends = !UI.allSpends; render(); },
  gPeople: el => { groceryState().people = Number(el.dataset.v); save(); grocerySheet(); },
  gClear: () => { const g = groceryState(); g.checked = {}; g.at = null; D().spends = D().spends.filter(s => !(s.est && s.id.endsWith(":" + weekStartKey()))); save(); grocerySheet(); },
  gCopy: () => { const list = groceryList(); navigator.clipboard.writeText(groceryText(list, false)).then(() => toast("List copied"), () => toast("Couldn't copy")); },
  prepTick: el => { const p = prepState(), k = el.dataset.k; if (p.done[k]) delete p.done[k]; else { p.done[k] = true; p.at = p.at || TODAY; } save(); tickRow(el, p.done[k]); },
  prepDay: el => { const p = prepState(), v = el.dataset.v; p.days = p.days.includes(v) ? p.days.filter(x => x !== v) : p.days.concat(v); if (!p.days.length) p.days = [v]; p.done = {}; save(); prepSheet(); },
  editMeal: el => mealSheet(el.dataset.day, Number(el.dataset.i)),
  saveMeal: () => {
    const { day, i } = UI.editMeal, e = D().mealEdits[day] = D().mealEdits[day] || {};
    e[i] = { meal: document.getElementById("me-meal").value.trim(), desc: document.getElementById("me-desc").value.trim(), kcal: num(document.getElementById("me-kcal").value) || 0, protein: num(document.getElementById("me-p").value) || 0, carbs: num(document.getElementById("me-c").value) || 0, fat: num(document.getElementById("me-f").value) || 0, fiber: num(document.getElementById("me-fi").value) || 0, parts: [], name: "" };
    save(); closeSheet(); render(); toast("Meal updated");
  },
  mealFoodAdd: el => {
    const f = FOODS.find(x => x.name === el.dataset.name), x = Number(el.dataset.m);
    if (!f) return;
    const d = document.getElementById("me-desc"), k = document.getElementById("me-kcal"), p = document.getElementById("me-p"), add = x === 1 ? f.name : `${f.name} ×${x}`;
    d.value = d.value.trim() ? `${d.value.trim()} · ${add}` : add;
    k.value = Math.round((num(k.value) || 0) + f.kcal * x); p.value = Math.round(((num(p.value) || 0) + f.protein * x) * 10) / 10;
    [["me-c", "carbs"], ["me-f", "fat"], ["me-fi", "fiber"]].forEach(([id, key]) => { const e = document.getElementById(id); e.value = Math.round(((num(e.value) || 0) + (f[key] || 0) * x) * 10) / 10; });
  },
  mealFoodClear: () => { ["me-desc", "me-kcal", "me-p", "me-c", "me-f", "me-fi"].forEach(id => { document.getElementById(id).value = ""; }); },
  buildMeal: el => buildSheet(el.dataset.day, Number(el.dataset.i)),
  bdAdd: el => {
    const id = el.dataset.id, k = bdKey(id);
    if (k >= 0) UI.build.parts[k][1] += Nutrition.partStep(id); else UI.build.parts.push([id, 1]);
    document.getElementById("bd-list").innerHTML = bdList(); toast(`Added ${bdTitle(id)}`);
  },
  bdQty: el => {
    const p = UI.build.parts[Number(el.dataset.k)];
    if (!p) return;
    const st = Nutrition.partStep(p[0]); p[1] = Math.max(st, Math.round((p[1] + Number(el.dataset.d) * st) * 100) / 100);
    document.getElementById("bd-list").innerHTML = bdList();
  },
  bdDel: el => { UI.build.parts.splice(Number(el.dataset.k), 1); document.getElementById("bd-list").innerHTML = bdList(); },
  bdSave: () => {
    const { day, i, parts } = UI.build, m = dayPlanFor(day).meals[i];
    if (!parts.length) { toast("Add at least one recipe or food first"); return; }
    const c = Nutrition.customMeal(parts, bdFoods()), e = D().mealEdits[day] = D().mealEdits[day] || {};
    e[i] = { name: document.getElementById("bd-name").value.trim() || `My ${m.meal.toLowerCase()}`, desc: c.desc, kcal: Math.round(c.kcal), protein: c.protein, carbs: c.carbs, fat: c.fat, fiber: c.fiber, parts: c.parts, recipes: c.recipes, custom: true };
    save(); closeSheet(); render(); toast("Meal saved");
  },
  resetMeal2: () => { const { day, i } = UI.build; if (D().mealEdits[day]) delete D().mealEdits[day][i]; save(); closeSheet(); render(); },
  resetMeal: () => { const { day, i } = UI.editMeal; if (D().mealEdits[day]) delete D().mealEdits[day][i]; save(); closeSheet(); render(); },
  applyAdjust: () => {
    const adv = currentAdvice(UI.viewDate), a = D().adjust;
    if (!adv.delta || !L.canAdjust(a.history, UI.viewDate)) return;
    a.kcalDelta += adv.delta; a.history.push({ date: UI.viewDate, delta: adv.delta }); save(); render();
    toast(`New calorie target: ${targets().kcal} kcal`);
  },
  undoAdjust: () => { const a = D().adjust, last = a.history.pop(); if (last) { a.kcalDelta -= last.delta || 0; if (last.prevManual) a.manual = last.prevManual; } save(); render(); },
  resetTargets: () => { if (confirm("Reset all targets (including check-in calorie changes) back to the plan?")) { D().adjust = { kcalDelta: 0, manual: {}, history: [] }; save(); settingsSheet(); } },
  suppOn: el => { const o = D().overrides, s = L.budget(P(), o).supps.find(x => x.id === el.dataset.id); o.enabled[s.id] = !s.on; save(); render(); },
  addSpend: () => {
    const amount = num(document.getElementById("sp-amt").value);
    if (!amount) return toast("Enter an amount");
    D().spends.push({ id: String(Date.now()), date: document.getElementById("sp-date").value || UI.viewDate, cat: document.getElementById("sp-cat").value, amount, note: document.getElementById("sp-note").value.trim() });
    save(); closeSheet(); render(); toast("Spend added");
  },
  delSpend: el => { D().spends = D().spends.filter(s => s.id !== el.dataset.id); save(); render(); },
  delPhoto: el => { if (confirm("Delete this photo?")) PDB.del(el.dataset.id).then(loadPhotos); },
  report: () => { reportSheet(); const cv = document.getElementById("recap"); if (cv) drawRecap(cv); },
  shareRecap: async () => shareBlob(await recapBlob(), "gritlab-week.png", "My Gritlab week"),
  shareMoment: () => document.getElementById("momentCv").toBlob(b => shareBlob(b, "gritlab-milestone.png", UI.moment.name), "image/png"),
  wrapOff: () => { mutLog(TODAY).wrapOff = true; save(); render(); },
  memoOff: () => { mutLog(TODAY).memoOff = true; save(); render(); },
  weekReview: weekReviewSheet,
  reviewDone: el => { D().reviewed = [...new Set((D().reviewed || []).concat(el.dataset.wk))]; save(); closeSheet(); render(); toast("Check-in saved"); },
  reviewDeload: () => { D().deloads = [...new Set((D().deloads || []).concat(L.addDays(weekStartOf(TODAY), 7)))]; D().reviewed = [...new Set((D().reviewed || []).concat(reviewWeek(TODAY) || weekStartOf(TODAY)))]; save(); closeSheet(); render(); toast("Next week is a deload"); },
  duoTarget: el => { S.settings.duoTarget = Math.min(7, Math.max(1, (Number(S.settings.duoTarget) || 4) + Number(el.dataset.d))); save(); render(); },
  shareReport: () => navigator.share({ text: UI.report }).catch(() => {}),
  copyReport: () => (navigator.clipboard ? navigator.clipboard.writeText(UI.report).then(() => toast("Copied: paste it in WhatsApp")) : toast("Copy not supported here")),
  ics: () => { download(`Gritlab-${S.active}-reminders.ics`, L.buildICS(S.active, reminderEvents()), "text/calendar"); toast("Calendar file downloaded: open it to add the reminders"); },
  export: () => download(`gritlab-backup-${TODAY}.json`, JSON.stringify(S, null, 1), "application/json"),
  demoLoad: () => { if (confirm("Replace ALL data on this device with demo data? Export a backup first if you have real data.")) { S = makeDemo(); save(); closeSheet(); render(); toast("Demo data loaded"); } },
  reset: () => { if (confirm(`Delete all of ${S.active}'s logs, spends and settings on this device?`)) { S.profiles[S.active] = blankProfile(); save(); closeSheet(); render(); toast("Reset done"); } },
};

const FUTURE_LOCKED = new Set(["water", "meal", "mealSkip", "mealSkipGo", "mealAte", "maSave", "mtAte", "supp", "doneRem", "pasteSteps", "qWeigh", "checkin", "addFoodOpen", "ateElse", "addFood", "addExtra", "delExtra", "vitd", "addSet", "woDone",
  "sessionStart", "sessionWarm", "sessionSkipWarm", "focusOpen", "fLog", "fFinish", "flowStart", "recSet", "recPain", "recApply", "recipeLog"]);
const HAPTIC = new Set(["meal", "mealSkip", "supp", "water", "tab", "woDone", "doneRem", "addFood", "checkin"]);
document.addEventListener("click", e => {
  ensureAudio();
  if (e.target.closest("[data-stop]") && !e.target.closest("[data-act]")) return;
  const el = e.target.closest("[data-act]");
  if (!el || (el.classList.contains("sheet") && e.target !== el)) return;
  if (el.tagName === "A" && el.getAttribute("href") && el.getAttribute("href") !== "#") return; // real links (WhatsApp, videos)
  e.preventDefault();
  if (navigator.vibrate && HAPTIC.has(el.dataset.act)) navigator.vibrate(8);
  if (FUTURE_LOCKED.has(el.dataset.act) && UI.viewDate > TODAY) return toast("A day ahead: you can log it on the day");
  if (actions[el.dataset.act]) actions[el.dataset.act](el);
});

document.addEventListener("keydown", e => { if (e.key === "Escape" && document.querySelector("#sheet .sheet")) { if (UI.wiz && !(S.active && PLAN[S.active])) return; if (UI.wiz) actions.wClose(); else actions.closeSheet(); } });
document.addEventListener("input", e => {
  if (e.target.id === "food-q") document.getElementById("food-results").innerHTML = foodResults(e.target.value.trim());
  if (e.target.id === "ms-q") document.getElementById("ms-hits").innerHTML = mealHitsHtml(e.target.value);
  if (e.target.id === "bd-q") document.getElementById("bd-hits").innerHTML = bdHits(e.target.value);
  if (e.target.id === "mf-q") document.getElementById("mf-hits").innerHTML = mealFoodHits(e.target.value);
  if (e.target.id === "pc-w") updatePlates();
  if (e.target.classList && e.target.classList.contains("baR")) e.target.parentElement.style.setProperty("--p", e.target.value);
  if (e.target.id === "por-q") document.getElementById("por-list").innerHTML = portionList(e.target.value, UI.porG);
  if (e.target.id === "lib-q") { UI.lib.q = e.target.value; renderLibResults(); }
  if (e.target.dataset && e.target.dataset.w === "name") UI.wiz.d.name = e.target.value;
  if (e.target.id === "recipe-q") { UI.recipeQ = e.target.value; refreshRecipeList(); }
  if (e.target.id === "recipe-q-pick") { UI.recipeQ = e.target.value; refreshRecipeList("prepPick", "recipe-list-pick"); }
  if (e.target.id === "ing-q") { UI.ingQ = e.target.value; const q = UI.ingQ.toLowerCase(); document.getElementById("ing-hits").innerHTML = (q ? Nutrition.ingredients.filter(x => x.name.toLowerCase().includes(q)).slice(0, 8) : []).map(x => `<button class="chip" style="margin:4px 4px 0 0" data-act="ingAdd" data-id="${x.id}">＋ ${esc(x.name)}</button>`).join(""); }
});

document.addEventListener("change", e => {
  const el = e.target;
  if (el.dataset.brandsel) { const o = document.getElementById(el.id + "-o"); if (o) { o.classList.toggle("hide", el.value !== "__o"); if (el.value === "__o") o.focus(); } return; }
  if (el.dataset.w === "gymAt") { if (el.value) { UI.wiz.d.gymAt = el.value; UI.wiz.d.gymTime = Sched.bucketOf(el.value); } renderWizard(); return; }
  if (el.dataset.sched === "at") { if (el.value) schedSetAt(el.value); return; }
  if (el.dataset.w) { const f = el.dataset.w; UI.wiz.d[f] = f === "name" || f === "avoid" ? el.value : num(el.value); if (f !== "name" && f !== "avoid") document.getElementById("wizbody").innerHTML = wizardBody(); return; }
  if (el.dataset.wcheck) { UI.wiz.d[el.dataset.wcheck] = el.checked; return; }
  if (el.dataset.wtest) { UI.wiz.d.tests[el.dataset.wtest] = { value: num(el.value), date: TODAY }; document.getElementById("wizbody").innerHTML = wizardBody(); return; }
  if (el.dataset.test) { const t = D().tests = D().tests || {}; t[el.dataset.test] = Object.assign(t[el.dataset.test] || {}, { value: num(el.value), date: (t[el.dataset.test] || {}).date || TODAY }); save(); render(); return; }
  if (el.dataset.testdate) { const t = D().tests = D().tests || {}; t[el.dataset.testdate] = Object.assign(t[el.dataset.testdate] || {}, { date: el.value }); save(); render(); return; }
  if (el.dataset.rec) { const l = mutLog(UI.viewDate); l.recovery = Object.assign(l.recovery || {}, { [el.dataset.rec]: num(el.value) }); save(); recRefresh(); return; }
  if (el.dataset.ing) { UI.recipe.ing[Number(el.dataset.ing)][1] = num(el.value) || 0; UI.recipe.name = document.getElementById("rb-name").value; renderBuilder(); return; }
  if (el.id === "rb-serv" || el.id === "rb-name") { UI.recipe.name = document.getElementById("rb-name").value; UI.recipe.servings = Math.max(1, num(document.getElementById("rb-serv").value) || 1); UI.recipe.method = document.getElementById("rb-method").value; renderBuilder(); return; }
  if (UI.viewDate > TODAY && ((el.dataset.field && el.dataset.field !== "notes") || el.dataset.set || el.dataset.rec)) { toast("A day ahead: you can log it on the day"); render(); return; }
  if (el.dataset.field) { const l = mutLog(UI.viewDate); l[el.dataset.field] = el.dataset.field === "notes" ? el.value : num(el.value); save(); refreshToday(); return; }
  if (el.dataset.set) {
    const [name, s, f] = el.dataset.set.split("|"), ex = findEx(name), val = num(el.value);
    const chk = f === "w" ? L.setCheck(ex, exHistory(name, UI.viewDate), val, 0) : L.setCheck(ex, [], 0, val);
    if (chk && !confirm(setWarn(ex, chk, val, val))) { render(); return; }
    const sets = mutSets(UI.viewDate, name);
    const cur = sets[s] = Data.stamp(sets[s] || {});
    cur[f] = num(el.value);
    if (f === "r" && cur.w == null) cur.w = num(el.closest(".setrow").querySelector('[data-set$="|w"]').value);
    Data.stamp(cur); save();
    const done = cur.r > 0, hist = exHistory(name, UI.viewDate), pr = done && prLevel(cur, hist), c = el.closest(".setrow").querySelector(".chk");
    c.className = `chk ${done ? "on" : ""} ${pr === "pr" ? "pr" : pr === "soft" ? "soft" : ""}`; c.textContent = prIcon(done, pr);
    const key = `${UI.viewDate}|${name}|${s}`;
    if (pr && !UI.celebrated.has(key)) { UI.celebrated.add(key); prCelebrate(name, cur, hist); }
    if (f === "r" && done) startTimer(L.restSeconds(ex.rest), name);
    return;
  }
  if (el.dataset.price) { D().overrides.prices[el.dataset.price] = num(el.value); save(); render(); return; }
  if (el.dataset.food) { D().overrides.food[el.dataset.food] = num(el.value); save(); render(); return; }
  if (el.dataset.buy) { D().purchases[el.dataset.buy] = el.value || null; save(); render(); return; }
  if (el.dataset.target) {
    const f = el.dataset.target, v = num(el.value);
    if (v == null) return;
    D().adjust.manual[f] = ["kcal", "kcalLo", "kcalHi"].includes(f) ? v - D().adjust.kcalDelta : v;
    save(); toast("Target saved"); return;
  }
  if (el.dataset.setting) {
    const f = el.dataset.setting;
    if (f === "start" && el.value) S.start = el.value;
    if (f === "theme") { S.settings.theme = el.value; applyTheme(); }
    if (f === "sound") S.settings.sound = el.value === "1";
    if (f === "bottomNav") { S.settings.nav = el.checked ? "bottom" : "side"; renderChrome(); }
    if ((f === "bar" || f === "ezBar") && num(el.value) != null) S.settings[f] = num(el.value);
    if (f === "goal") D().goal = Object.assign(D().goal || {}, { mode: el.value });
    if (f === "goalWeight" && num(el.value) != null) D().goal = Object.assign(D().goal || {}, { weight: num(el.value) });
    save(); toast("Saved"); return;
  }
  if (el.id === "pc-bar") { updatePlates(); return; }
  if (el.id === "statEx") { UI.statEx = el.value; render(); return; }
  if (el.id === "photoPose") { UI.photoPose = el.value; loadPhotos(); return; }
  if (el.id === "cmpA" || el.id === "cmpB") { UI[el.id] = el.value; loadPhotos(); return; }
  if (el.id === "photoFile" && el.files[0]) {
    resizeImage(el.files[0], 1600, 0.88).then(blob => PDB.put({ id: `${S.active}-${Date.now()}`, who: S.active, date: UI.viewDate, pose: UI.photoPose, blob }))
      .then(() => { toast("Photo saved on this phone"); loadPhotos(); }).catch(err => toast("Couldn't save photo: " + err.message));
    el.value = ""; return;
  }
  if (el.id === "importFile" && el.files[0]) {
    el.files[0].text().then(txt => {
      const d = JSON.parse(txt); if (!d || d.version !== 1 || !d.profiles) throw new Error("Not a Gritlab backup");
      const photos = d.photos; delete d.photos;
      return (S.active ? Backup.snapshot("before import").catch(() => {}) : Promise.resolve()).then(() => { S = normalize(d); save(); return Backup.importPhotos(photos); })
        .then(n => { Object.keys(S.profiles).forEach(p => { if (S.profiles[p].profile) PLAN[p] = buildPlan(S.profiles[p].profile); }); closeSheet(); render(); toast(`Backup restored${n ? ` with ${n} photos` : ""}`); });
    }).catch(err => toast("Import failed: " + err.message));
    el.value = "";
  }
  if (el.id === "avatarFile" && el.files[0]) {
    resizeImage(el.files[0], 320).then(blob => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); }))
      .then(url => { D().avatar = url; save(); render(); toast("Profile photo updated"); }).catch(err => toast("Couldn't use that photo: " + err.message));
    el.value = "";
  }
  if (el.dataset.capture && el.files && el.files[0]) {
    const pose = el.dataset.capture;
    resizeImage(el.files[0], 1600, 0.88).then(blob => PDB.put({ id: `${S.active}-${Date.now()}`, who: S.active, date: TODAY, pose, blob }))
      .then(() => { Object.keys(posePhotos).forEach(k => delete posePhotos[k]); toast(`📸 ${pose} saved to progress photos`); render(); }).catch(err => toast("Couldn't save photo: " + err.message));
    el.value = ""; return;
  }
  if (el.dataset.wrap) { const c = D().wrap = D().wrap || {}; c[el.dataset.wrap] = el.dataset.wrap === "on" ? el.value === "1" : el.value; save(); render(); toast("Saved"); return; }
  if (el.dataset.wrem) { const c = D().waterRem = D().waterRem || {}; c[el.dataset.wrem] = el.dataset.wrem === "on" ? el.value === "1" : el.dataset.wrem === "every" ? Number(el.value) : el.value; save(); render(); toast("Saved"); return; }
  if (el.dataset.personal) { const p = D().personal = D().personal || {}; p[el.dataset.personal] = el.value.trim(); save(); toast("Saved"); }
});

// Remember which accordions are open (the details element fires "toggle" without bubbling).
document.addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.acc) UI.open[d.dataset.acc] = d.open; }, true);

// Drag a sheet down from its top to dismiss it (not for the workout or mobility flows).
(function () {
  let inn = null, y0 = 0, dy = 0;
  document.addEventListener("touchstart", e => {
    const el = e.target.closest("#sheet .sheet[data-act='closeSheet'] > .in");
    inn = el && !el.querySelector(".focus, .flow") && el.scrollTop <= 0 ? el : null; dy = 0;
    if (inn) y0 = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener("touchmove", e => {
    if (!inn) return;
    dy = e.touches[0].clientY - y0;
    if (dy <= 0) { inn.style.transform = ""; return; }
    inn.style.animation = "none"; inn.style.transition = "none"; inn.style.transform = `translateY(${dy}px)`; inn.parentElement.style.backgroundColor = `rgba(12,13,29,${(.5 * (1 - Math.min(1, dy / 420))).toFixed(3)})`;
  }, { passive: true });
  document.addEventListener("touchend", () => {
    if (!inn) return;
    const el = inn; inn = null;
    if (dy > 110) { el.style.transition = "transform .18s ease-in"; el.style.transform = "translateY(100%)"; setTimeout(() => { if (document.body.contains(el)) actions.closeSheet(); }, 170); }
    else if (dy > 0) { el.style.transition = "transform .3s cubic-bezier(.34,1.56,.64,1)"; el.style.transform = ""; el.parentElement.style.backgroundColor = ""; setTimeout(() => { el.style.transition = ""; el.style.animation = ""; }, 320); }
  });
})();

// Count-up on ring numbers when a tab is entered; swipe the Today page to change day.
function countUp(root) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  root.querySelectorAll("[data-cu]").forEach(el => {
    const txt = el.textContent, m = txt.match(/\d[\d,]*(\.\d+)?/);
    if (!m) return;
    const dec = (m[1] || "").length - (m[1] ? 1 : 0), comma = m[0].includes(","), end = parseFloat(m[0].replace(/,/g, "")), t0 = performance.now(), dur = 700;
    const fmt = v => comma ? v.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec);
    const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = txt.replace(m[0], fmt(end * e)); if (p < 1 && el.isConnected) requestAnimationFrame(step); else el.textContent = txt; };
    requestAnimationFrame(step);
  });
}
(function () {
  let x0 = null, y0 = 0, ok = false;
  document.addEventListener("touchstart", e => {
    const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY;
    ok = UI.tab === "today" && !document.querySelector("#sheet .sheet") && !e.target.closest("input, select, textarea, .chips, .scroll, svg.chart, .qa") && x0 > 24;
  }, { passive: true });
  document.addEventListener("touchend", e => {
    if (x0 == null || !ok) { x0 = null; return; }
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = Math.abs(t.clientY - y0); x0 = null;
    if (Math.abs(dx) < 80 || dy > 40 || (typeof drawerIsOpen === "function" && drawerIsOpen())) return;
    const d = dx < 0 ? 1 : -1; actions.day({ dataset: { d } });
    const m = document.getElementById("main"); m.classList.remove("enter", "fwd", "back"); void m.offsetWidth; m.classList.add("enter", d > 0 ? "fwd" : "back");
  }, { passive: true });
})();

// Long-press a meal row: edit the planned meal or capture the time you ate it.
function mealPressSheet(k, i) {
  const m = dayPlan(k).meals[i], l = getLog(k), wd = L.weekdayKey(k), at = (l.mealAt || {})[i];
  if (!m || !(m.kcal || m.protein)) return;
  openSheet(`<div class="row between"><span class="tiny mut">${esc(wd)} · ${esc(m.time)}${at ? ` · ate at ${esc(at)}` : ""}</span><button class="chip" data-act="closeSheet" aria-label="Close">✕</button></div>
    <h2 style="margin:6px 0">${esc(m.name || m.meal)}</h2><div class="small mut" style="margin-bottom:8px">${esc(m.desc)}</div>
    <div class="stack">
      <button class="item act" data-act="mpTime" data-i="${i}"><div class="body"><b>🕒 ${at ? "Change the time you ate" : "Set the time you ate"}</b><div class="tiny mut">Capture when you actually had it, or move the planned time.</div></div><span class="mut">›</span></button>
      <button class="item act" data-act="mpBuild" data-i="${i}"><div class="body"><b>🍳 Edit this meal</b><div class="tiny mut">Mix recipes and foods, change portions. Applies to every ${esc(wd)}.</div></div><span class="mut">›</span></button>
      <button class="item act" data-act="mpSwap" data-i="${i}"><div class="body"><b>⇄ Swap or see recipe</b><div class="tiny mut">Other meals with the same calories and protein.</div></div><span class="mut">›</span></button>
      <button class="item act" data-act="mpManual" data-i="${i}"><div class="body"><b>✎ Type it in</b><div class="tiny mut">Name and macros by hand.</div></div><span class="mut">›</span></button>
    </div>`);
}
Object.assign(actions, {
  mpTime: el => mealTimeSheet(UI.viewDate, Number(el.dataset.i)),
  mpBuild: el => buildSheet(L.weekdayKey(UI.viewDate), Number(el.dataset.i)),
  mpSwap: el => mealDetailSheet(L.weekdayKey(UI.viewDate), Number(el.dataset.i)),
  mpManual: el => mealSheet(L.weekdayKey(UI.viewDate), Number(el.dataset.i)),
});
(function () {
  let timer = null, x0 = 0, y0 = 0, firedAt = 0;
  const cancel = () => { clearTimeout(timer); timer = null; };
  document.addEventListener("pointerdown", e => {
    const row = e.target.closest(".item.meal[data-i]");
    if (!row || e.target.closest("button, a, input, select, textarea") || (e.pointerType === "mouse" && e.button !== 0)) return;
    x0 = e.clientX; y0 = e.clientY; cancel();
    timer = setTimeout(() => { timer = null; firedAt = Date.now(); if (navigator.vibrate) navigator.vibrate(15); mealPressSheet(UI.viewDate, Number(row.dataset.i)); }, 480);
  });
  document.addEventListener("pointermove", e => { if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > 9) cancel(); });
  ["pointerup", "pointercancel", "pointerleave", "scroll"].forEach(t => document.addEventListener(t, cancel, true));
  document.addEventListener("click", e => { if (Date.now() - firedAt < 700) { e.stopPropagation(); e.preventDefault(); firedAt = 0; } }, true);
  document.addEventListener("contextmenu", e => { if (e.target.closest(".item.meal")) e.preventDefault(); });
})();
