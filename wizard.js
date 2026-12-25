/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Setup wizard: builds (or edits) a person's profile, then their plan. */
/** For now every new install is a tester: the first screen asks for the tester token. Set to false to open setup to everyone. */
const TESTER_GATE = true;
const WIZ_STEPS = ["Access", "You", "Body", "Goal", "Training", "Food", "Health", "Supplements", "Tests", "Summary"];
const DIETS = [["veg", "Vegetarian"], ["egg", "Veg + eggs"], ["eggOutside", "Veg at home, eggs outside"], ["nonveg", "Non-veg (eggs, chicken, fish)"], ["vegan", "Vegan"]];
const COOKING = [["cook", "I cook"], ["family", "Family cooks"], ["mixed", "Home + lunch outside"], ["out", "Mostly eat out"]];

const gateNeeded = () => TESTER_GATE && !demoMode && !syncCfg().verified;
function openWizard(name, fresh) {
  const existing = name && S.profiles[name] && S.profiles[name].profile;
  const d = JSON.parse(JSON.stringify(existing || { ...DEFAULT_PROFILE, name: name || "" }));
  d.tests = JSON.parse(JSON.stringify((name && S.profiles[name] && S.profiles[name].tests) || {}));
  UI.wiz = { step: name && !fresh ? 2 : gateNeeded() ? 0 : 1, d, editing: existing ? name : null };
  renderWizard();
}
const wChip = (f, v, label, multi) => {
  const d = UI.wiz.d, on = multi ? (d[f] || []).includes(v) : d[f] === v;
  return `<button class="chip ${on ? "sel" : ""}" data-act="${multi ? "wToggle" : "wSet"}" data-f="${f}" data-v="${esc(v)}">${esc(label)}</button>`;
};
const wNum = (f, label, step = 1, suffix = "") => `<div><label class="f">${label}</label><input type="number" inputmode="decimal" step="${step}" data-w="${f}" value="${UI.wiz.d[f] == null ? "" : UI.wiz.d[f]}" placeholder="${suffix}"></div>`;

function wizardBody() {
  const d = UI.wiz.d, st = UI.wiz.step, t = d.height && d.weight && d.age ? Profile.targets(d) : null;
  const healthy = d.height ? [18.5, 22.9].map(b => Math.round(b * Math.pow(d.height / 100, 2))) : null;
  switch (WIZ_STEPS[st]) {
    case "Access": { const c = syncCfg();
      return `<div class="welcome"><img src="icon.svg" alt="" width="76" height="76"><h2>Welcome to FitPlan</h2>
      <p class="small mut">FitPlan is in testing. Paste the tester token you were sent to continue.</p></div>
      <label class="f" style="margin-top:10px">Tester token</label><input type="password" data-wsync="token" value="${esc(c.token || "")}" placeholder="github_pat_…" autocomplete="off">
      <div class="tiny mut" style="margin-top:6px">Your app shares debug data with the developer, used only to test and improve FitPlan.</div>
      <div class="tiny" id="wsync-msg" style="margin-top:6px">${c.error ? "⚠️ " + esc(c.error) : ""}</div>`; }
    case "You": return `<div class="welcome"><img src="icon.svg" alt="" width="76" height="76"><h2>Welcome to FitPlan</h2>
      <p class="small mut">Your own diet, training and health plan, built from a few answers (about 2 minutes). Everything stays on this phone.</p>
      <div class="wfeat">${[["🍽️", "7-day Indian meal plan", "with recipes, swaps and a grocery list"], ["🏋️", "Workouts for your days and kit", "with starting weights and muscle maps"], ["🧘", "Warm-ups and stretches", "matched to the muscles you train"], ["🔋", "Recovery and progress", "readiness, strength levels and streaks"]]
        .map(([e, t, s]) => `<div><span>${e}</span><b>${t}</b><i>${s}</i></div>`).join("")}</div></div>
      <label class="f" style="margin-top:12px">What should we call you?</label><input data-w="name" value="${esc(d.name || "")}" placeholder="Your name" autocomplete="off">
      ${UI.wiz.editing || TESTER_GATE ? "" : testerBlock()}`;
    case "Body": return `<h2>📏 About you</h2><div class="chips" style="margin-bottom:8px">${wChip("sex", "male", "Male")}${wChip("sex", "female", "Female")}</div>
      <div class="grid3">${wNum("age", "Age", 1, "years")}${wNum("height", "Height (cm)", 1, "cm")}${wNum("weight", "Weight (kg)", 0.1, "kg")}</div>
      <div class="tiny mut" style="margin-top:4px">Height in feet? 5′7″ ≈ 170 cm · 5′11″ ≈ 180 cm (1 inch = 2.54 cm)</div>
      ${t ? `<div class="note ${t.bmiCat.level === "good" ? "good" : t.bmiCat.level === "bad" ? "warn" : ""}" style="margin-top:10px"><b>BMI ${t.bmi}: ${t.bmiCat.label}</b><br><span class="small">Healthy range for your height (Asian cut-offs): <b>${healthy[0]}–${healthy[1]} kg</b>. BMI doesn't know about muscle, so waist size matters too.</span></div>` : ""}`;
    case "Goal": return `<h2>🎯 Your goal</h2><div class="chips">${[["lose", "Lose fat"], ["recomp", "Lose fat + build muscle"], ["maintain", "Maintain"], ["gain", "Build muscle (lean bulk)"]].map(([v, n]) => wChip("goal", v, n)).join("")}</div>
      <div class="grid2" style="margin-top:10px">${wNum("targetWeight", "Target weight (kg)", 0.5, "kg")}<div><label class="f">Pace</label><div class="chips">${[["slow", "Slow"], ["normal", "Normal"], ["fast", "Fast"]].map(([v, n]) => wChip("pace", v, n)).join("")}</div></div></div>
      ${t ? `<div class="note info" style="margin-top:10px">Maintenance ≈ <b>${t.tdee.toLocaleString("en-IN")} kcal</b> → target <b>${t.kcal.toLocaleString("en-IN")} kcal</b> (${t.weeklyChange > 0 ? "+" : ""}${t.weeklyChange} kg/week)${t.etaWeeks ? ` · about <b>${t.etaWeeks} weeks</b> to ${d.targetWeight} kg` : ""}.</div>` : ""}`;
    case "Training": return `<h2>🏋️ Training & lifestyle</h2><label class="f">Your job</label><div class="chips">${[["desk", "Desk job"], ["standing", "On my feet"], ["active", "Physical work"]].map(([v, n]) => wChip("job", v, n)).join("")}${wChip("wfh", true, "Work from home")}</div>
      <label class="f" style="margin-top:10px">Training days</label><div class="chips">${WEEKDAYS.map(w => wChip("gymDays", w, w, true)).join("")}</div>
      <label class="f" style="margin-top:10px">When do you train?</label><div class="chips">${[["morning", "Morning"], ["evening", "Evening"], ["late", "Late night (9 pm+)"]].map(([v, n]) => wChip("gymTime", v, n)).join("")}</div>
      <div class="row" style="margin-top:6px"><label class="small" style="flex:1">Usual start time</label><input type="time" data-w="gymAt" value="${esc(d.gymAt || Sched.DEFAULT_AT[d.gymTime || "evening"])}" style="width:130px"></div>
      <div class="tiny mut">Meals, pre/post-gym snacks and supplements are timed around this. You can change it for a single day later.</div>
      <label class="f" style="margin-top:10px">Experience</label><div class="chips">${[["new", "New (0–3 months)"], ["some", "Some (3–12 months)"], ["regular", "Regular (1–3 years)"], ["experienced", "Experienced (3+ years)"]].map(([v, n]) => wChip("experience", v, n)).join("")}</div>
      <label class="f" style="margin-top:10px">Equipment</label><div class="chips">${[["gym", "Full gym"], ["db", "Dumbbells at home"], ["bw", "Bodyweight only"]].map(([v, n]) => wChip("equipment", v, n)).join("")}</div>`;
    case "Food": return `<h2>🍽️ Food</h2><label class="f">Diet</label><div class="chips">${DIETS.map(([v, n]) => wChip("diet", v, n)).join("")}</div>
      <label class="f" style="margin-top:10px">Who cooks?</label><div class="chips">${COOKING.map(([v, n]) => wChip("cooking", v, n)).join("")}</div>
      <label class="f" style="margin-top:10px">Budget</label><div class="chips">${[["low", "Low"], ["moderate", "Moderate"], ["high", "No limit"]].map(([v, n]) => wChip("budget", v, n)).join("")}</div>
      <label class="f" style="margin-top:10px">Food costs</label><div class="chips">${MONEY_MODES.map(([v, n]) => `<button class="chip ${(d.money || "est") === v ? "sel" : ""}" data-act="wSet" data-f="money" data-v="${v}">${n}</button>`).join("")}</div>
      <div class="tiny mut">${MONEY_HINT[d.money || "est"]} You can change this any time in Settings.</div>
      <label class="f" style="margin-top:10px">Foods you don't eat (comma-separated)</label><input data-w="avoid" value="${esc(d.avoid || "")}" placeholder="e.g. mushroom, paneer">
      <label class="f" style="margin-top:10px">Fasting days (optional)</label><div class="chips">${WEEKDAYS.map(w => wChip("fastDays", w, w, true)).join("")}</div>
      <div class="tiny mut">Vrat menu on those days: sabudana, kuttu, samak rice, makhana, milk and paneer, cooked with sendha namak (no regular salt, onion or garlic). The grocery list follows.</div>`;
    case "Health": return `<h2>🩺 Health</h2><p class="small mut">This keeps suggestions safe. Tick anything that applies.</p>
      <div class="chips">${Object.entries(Profile.CONDITIONS).filter(([k]) => k !== "pcos" || d.sex === "female").map(([k, n]) => wChip("conditions", k, n, true)).join("")}</div>
      ${d.sex === "female" ? `<label class="f" style="margin-top:10px">For women</label><div class="chips">${wChip("pregnant", true, "Pregnant")}${wChip("breastfeeding", true, "Breastfeeding")}${wChip("planningPregnancy", true, "Planning a pregnancy")}</div>
        <div class="tiny mut" style="margin-top:6px">Women's plans use female strength standards, a 1,200 kcal floor, and an iron/ferritin check before any iron.</div>` : ""}
      <label class="small" style="display:block;margin-top:10px"><input type="checkbox" data-wcheck="meds" ${d.meds ? "checked" : ""}> I take regular medication (I'll check supplements with my doctor)</label>`;
    case "Supplements": return `<h2>💊 Supplements you already take</h2><p class="small mut">Tick what you use now, or skip this. You can add brand, quantity and price later in Meals › Supplements.</p>
      <div class="chips">${Health.SUPPS.filter(s => !s.rx).map(s => wChip("supps", s.id, s.name, true)).join("")}</div>`;
    case "Tests": return `<h2>🧪 Baseline tests (optional)</h2><p class="small mut">Enter any recent results. You can add them later under Me › Health.</p>
      ${Health.baselineTests(d).map(x => { const v = (d.tests[x.id] || {}).value, it = v != null && v !== "" ? Health.interpret(x.id, Number(v), d) : null;
        return `<div class="item"><div class="body"><b>${esc(x.name)}</b><div class="tiny mut">${esc(x.why)}</div>${it ? `<span class="badge ${it.level}">${esc(it.label)}</span>` : ""}</div>
          <input type="number" inputmode="decimal" step="0.1" data-wtest="${x.id}" value="${v == null ? "" : v}" placeholder="${x.unit}" style="width:96px"></div>`; }).join("")}`;
    case "Summary": {
      const plan = buildPlan({ ...d, name: d.name || "You" });
      return `<h2>✅ Your plan</h2><div class="grid3">${kpi("BMI", t.bmi, t.bmiCat.label)}${kpi("Maintenance", t.tdee.toLocaleString("en-IN"), "kcal/day")}${kpi("Target", t.kcal.toLocaleString("en-IN"), "kcal/day")}</div>
        <div class="grid3" style="margin-top:8px">${kpi("Protein", t.protein + " g", `min ${t.proteinMin} g`)}${kpi("Carbs", t.carbs + " g", "")}${kpi("Fat", t.fat + " g", "")}${kpi("Fiber", t.fiber + " g", "")}${kpi("Water", t.water + " L", "")}${kpi("Steps", t.steps.toLocaleString("en-IN"), "")}</div>
        <div class="small" style="margin-top:8px">🏋️ <b>${esc(plan.split)}</b> · 🍽️ 7-day ${esc((DIETS.find(x => x[0] === d.diet) || [, ""])[1])} meal plan${t.etaWeeks ? ` · ⏱ about ${t.etaWeeks} weeks to ${d.targetWeight} kg` : ""}</div>
        ${t.notes.map(n => `<div class="note ${n.level === "bad" ? "warn" : n.level === "warn" ? "" : "info"}" style="margin-top:8px">${esc(n.text)}</div>`).join("")}
        ${UI.wiz.editing ? `<div class="note" style="margin-top:8px">Updating your plan regenerates meals and workouts. Your logged history stays; meal edits and exercise swaps reset.</div>` : ""}
        <p class="tiny mut">Estimates only, not medical advice. Check with a doctor if you have a condition.</p>`;
    }
  }
  return "";
}
/** First-run "I'm a tester" block: consent + token for daily snapshot sharing (optional). */
function testerBlock() {
  const c = syncCfg(), open = UI.wiz.tester || c.token;
  return `<div class="tester ${open ? "open" : ""}"><button class="chip" data-act="wTester">🧪 ${open ? "Debug data" : "I'm a tester (I have a token)"}</button>
    ${open ? `<label class="small" style="margin-top:8px"><input type="checkbox" data-wsync="on" ${c.on ? "checked" : ""}> Share debug data with the developer</label>
      <div class="tiny mut">Used only to test and improve FitPlan.</div>
      <input type="password" data-wsync="token" value="${esc(c.token || "")}" placeholder="Paste token: github_pat_…" autocomplete="off" style="margin-top:6px">
      <div class="row" style="margin-top:6px"><button class="btn sec sm" data-act="syncTest">Test connection</button><span class="tiny mut" id="wsync-msg">${c.error ? "⚠️ " + esc(c.error) : ""}</span></div>` : ""}</div>`;
}
function renderWizard() {
  const st = UI.wiz.step, last = st === WIZ_STEPS.length - 1;
  const html = `<div class="sheet wizsheet"><div class="in wiz" data-stop>
    <div class="row between"><span class="tiny mut">${WIZ_STEPS[st] === "Access" ? "Tester access" : `Step ${st} of ${WIZ_STEPS.length - 1} · ${WIZ_STEPS[st]}`}</span>${S.active && PLAN[S.active] ? '<button class="chip" data-act="wClose">✕</button>' : ""}</div>
    <div class="bar" style="margin:6px 0 12px"><i style="width:${(st / (WIZ_STEPS.length - 1)) * 100}%"></i></div>
    <div id="wizbody">${wizardBody()}</div>
    <div class="row" style="margin-top:14px">${st > 1 || (st === 1 && gateNeeded()) ? '<button class="btn ghost" data-act="wBack">‹ Back</button>' : ""}<button class="btn ${last ? "okb" : ""}" style="flex:1" data-act="${last ? "wFinish" : "wNext"}">${last ? "Create my plan 🚀" : "Next ›"}</button></div></div></div>`;
  const host = document.getElementById("sheet");
  if (host.querySelector(".sheet.wizsheet")) Morph.into(host, html); else host.innerHTML = html; // animate in once, then update in place
}
function wizardError() {
  const d = UI.wiz.d, s = WIZ_STEPS[UI.wiz.step];
  if (s === "You" && !String(d.name || "").trim()) return "Enter your name";
  if (s === "You" && !UI.wiz.editing && S.profiles[d.name.trim()] && S.profiles[d.name.trim()].profile) return "That name is already on this phone. Use Settings → Edit my plan";
  if (s === "Body" && !(d.age >= 14 && d.age <= 90)) return "Age should be between 14 and 90";
  if (s === "Body" && !(d.height >= 120 && d.height <= 220)) return "Height should be in cm (120–220)";
  if (s === "Body" && !(d.weight >= 30 && d.weight <= 250)) return "Weight should be in kg (30–250)";
  if (s === "Goal" && !(d.targetWeight >= 30 && d.targetWeight <= 250)) return "Enter a target weight in kg";
  return "";
}
function finishWizard() {
  const d = UI.wiz.d, name = d.name.trim(), tests = d.tests;
  delete d.tests; d.name = name;
  const prev = UI.wiz.editing && UI.wiz.editing !== name ? UI.wiz.editing : null;
  S.profiles[name] = Object.assign(blankProfile(), prev ? S.profiles[prev] : S.profiles[name] || {});
  if (prev) delete S.profiles[prev];
  const p = S.profiles[name];
  p.profile = d; p.tests = tests; p.mealEdits = {}; p.exSwaps = {}; p.exExtra = p.exExtra || {};
  p.goal = { mode: { lose: "cut", recomp: "cut", maintain: "maintain", gain: "bulk" }[d.goal] || "cut", weight: d.targetWeight };
  S.active = S.settings.me = name;
  PLAN[name] = buildPlan(d);
  normalize(S); save(); UI.wiz = null; closeSheet(); UI.tab = "today"; render();
  confetti(); toast(`Your plan is ready, ${name}! 🎉`);
  const sc = syncCfg();
  if (sc.on && sc.token && !sc.last) { sc.name = sc.name || name; save(); setTimeout(() => Sync.upload("first").then(r => toast(`☁️ Shared with the app owner${r.photos ? ` (+${r.photos} photos)` : ""}`)).catch(e => { sc.error = e.message; save(); toast("Sharing: " + e.message); }), 1500); }
}
