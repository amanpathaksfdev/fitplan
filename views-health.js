/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Me › Health (numbers, reports, tests), the Meals › Supplements card, and the recipe builder. */

function profileCard() {
  const pr = P().profile || {}, c = P().calc || Profile.targets(pr), t = targets();
  return `<div class="card"><h2>👤 ${esc(S.active)} <button class="chip" data-act="editProfile">✎ Edit profile & plan</button></h2>
    <div class="small mut">${pr.sex === "female" ? "Female" : "Male"} · ${pr.age} yrs · ${pr.height} cm · ${pr.weight} kg at setup · ${esc((DIETS.find(x => x[0] === pr.diet) || [, ""])[1])} · ${esc(P().split || "")}</div>
    <div class="grid3" style="margin-top:8px">${kpi("BMI", c.bmi, c.bmiCat.label)}${kpi("BMR", c.bmr.toLocaleString("en-IN"), "kcal at rest")}${kpi("Maintenance", c.tdee.toLocaleString("en-IN"), "kcal/day")}</div>
    <div class="grid3" style="margin-top:8px">${kpi("Calories", t.kcal.toLocaleString("en-IN"), `range ${t.kcalLo}–${t.kcalHi}`)}${kpi("Protein", t.protein + " g", `${(t.protein / pr.weight).toFixed(1)} g/kg`)}${kpi("Carbs", (t.carbs || c.carbs) + " g", "")}
      ${kpi("Fat", (t.fat || c.fat) + " g", "")}${kpi("Fiber", (t.fiber || c.fiber) + " g", "")}${kpi("Water", t.water + " L", `${Number(t.steps).toLocaleString("en-IN")} steps`)}</div>
    ${(c.notes || []).map(n => `<div class="note ${n.level === "bad" ? "warn" : n.level === "warn" ? "" : "info"}" style="margin-top:8px">${esc(n.text)}</div>`).join("")}</div>`;
}

const BR_PROT = ["Avvatar", "Dymatize", "Optimum Nutrition (ON)", "MuscleBlaze", "MyProtein", "AS-IT-IS", "HealthKart", "Wellcore", "GNC", "Fit Spark"];
const BR_VIT = ["HealthKart (HK Vitals)", "Carbamide Forte", "Pure Nutrition", "Himalaya", "Centrum", "Inlife", "TrueBasics", "GNC", "Nordic Naturals", "Cipla", "Sun Pharma", "Mankind", "Abbott"];
const SUPP_BRANDS = { whey: BR_PROT, plant: BR_PROT, creatine: BR_PROT, vitd: BR_VIT, b12: BR_VIT, omega: BR_VIT, algae: BR_VIT, multi: BR_VIT, magnesium: BR_VIT };
const GROC_BRANDS = { Protein: ["Licious", "FreshToHome", "Suguna", "Local butcher / shop", "Amul", "Epigamia", "Sundrop"], Dairy: ["Amul", "Mother Dairy", "Nandini", "Milky Mist", "Epigamia", "Heritage", "Local dairy"],
  "Grains & dals": ["Aashirvaad", "Tata Sampann", "Fortune", "24 Mantra Organic", "India Gate", "Daawat", "Patanjali", "Local shop"], Pantry: ["Fortune", "Saffola", "Dhara", "Amul", "Tata", "Patanjali", "Nestlé", "Local shop"],
  Vegetables: ["Local vendor", "BigBasket", "Blinkit", "Zepto", "Reliance Fresh"], Fruit: ["Local vendor", "BigBasket", "Blinkit", "Zepto", "Reliance Fresh"], "Snacks & nuts": ["Happilo", "Tata Soulfull", "Nutraj", "Yoga Bar", "RiteBite", "Local shop"] };
const brandOf = (c, list) => (c && c.brand && !list.includes(c.brand) ? { sel: "__o", other: c.brand } : { sel: (c && c.brand) || "", other: "" });
/** Brand dropdown with an "Other…" choice that reveals a text box. Read it back with brandVal(id). */
function brandPick(id, cur, list) {
  const b = brandOf({ brand: cur }, list);
  return `<select id="${id}" data-brandsel="${id}"><option value="">Choose a brand</option>${list.map(x => `<option ${b.sel === x ? "selected" : ""}>${esc(x)}</option>`).join("")}<option value="__o" ${b.sel === "__o" ? "selected" : ""}>Other…</option></select>
    <input id="${id}-o" class="${b.sel === "__o" ? "" : "hide"}" style="margin-top:6px" value="${esc(b.other)}" placeholder="Type the brand name">`;
}
function brandVal(id) { const s = document.getElementById(id); if (!s) return ""; if (s.value !== "__o") return s.value; const o = document.getElementById(id + "-o"); return o ? o.value.trim() : ""; }

/** Supplements the person takes that have no price yet: [{ id, name, i }] (i = index for custom ones, else -1). */
function suppsNeedPrice(pr) {
  const info = (pr.suppInfo || {}), has = c => Number(c && c.price) > 0;
  return [...(pr.supps || []).map(id => { const d = Health.SUPPS.find(x => x.id === id); return d && !has(info[id]) ? { id, name: d.name, i: -1 } : null; }),
    ...(pr.customSupps || []).map((c, i) => (has(c) ? null : { id: c.id, name: c.name, i }))].filter(Boolean);
}
const needTag = '<span class="needp">● price needed</span>';
const suppSnoozed = () => !!D().suppSnooze && D().suppSnooze > TODAY;
const suppNudgeOn = () => { const pr = P() && P().profile; return !!pr && suppsNeedPrice(pr).length > 0 && !suppSnoozed(); };
/** Red card listing supplements without a price. skippable adds a "Not now" button that hides the Me-tab dot and this card. */
function suppNeedCard(skippable) {
  const pr = P().profile, list = suppsNeedPrice(pr);
  if (!list.length || (skippable && suppSnoozed())) return "";
  return `<div class="card needcard"><h2>💊 Add prices for your supplements ${skippable ? '<button class="chip" data-act="suppNudgeOff">Not now</button>' : ""}</h2><div class="tiny mut" style="margin:-4px 0 8px">You picked these in setup. Add the brand and price so your budget is accurate.</div>
    <div class="chips">${list.map(u => `<button class="chip needchip" data-act="suppEdit" ${u.i >= 0 ? `data-i="${u.i}"` : `data-id="${esc(u.id)}"`}>● ${esc(u.name)}</button>`).join("")}</div></div>`;
}
const SUPP_DISCLAIMER = '<div class="tiny mut suppdisc">⚠️ FitPlan is not medical advice. Supplement suggestions, doses and the vitamin D course are general information only. Check with your doctor before starting, changing or stopping any supplement, especially with a health condition, medicines, pregnancy or a planned blood test.</div>';
const SUPP_UNIT_OF = { whey: "scoops", plant: "scoops", creatine: "scoops", citrulline: "scoops", bcaa: "scoops", preworkout: "scoops", multi: "tablets", b12: "tablets", magnesium: "tablets", ashwagandha: "capsules", algae: "capsules", omega: "softgels", vitd: "softgels", shilajit: "g", electrolytes: "sachets", iron: "tablets", folate: "tablets", calcium: "tablets" };
const SUPP_UNITS = ["tablets", "capsules", "softgels", "scoops", "ml", "g", "sachets"], SUPP_SLOTS = ["breakfast", "lunch", "dinner", "pre", "post", "bed"];
function suppCard() {
  const pr = P().profile || {}, using = pr.supps || [], mine = pr.customSupps || [], info = pr.suppInfo || {};
  const meta = c => [c.brand, c.qty ? `${c.qty} ${c.unit || ""}`.trim() : "", c.price !== "" && c.price != null ? "₹" + Number(c.price).toLocaleString("en-IN") : ""].filter(Boolean).map(esc).join(" · ");
  const ess = Health.SUPPS.filter(x => !x.rx);
  return `<div class="card"><h2>💊 My supplements <button class="chip" data-act="suppEdit" data-i="-1">＋ Add other</button></h2>
    <div class="tiny mut" style="margin:-4px 0 6px">Tick what you take. Tap a row to add the brand, price and quantity.</div>${SUPP_DISCLAIMER}
    ${ess.map(d => { const on = using.includes(d.id), m = meta(info[d.id] || {});
      return `<div class="item ${on ? "" : "dim"}"><button class="suppchk" data-act="suppToggle" data-id="${d.id}" aria-label="${on ? "Stop" : "Take"} ${esc(d.name)}">${chk(on)}</button>
        <div class="body" data-act="suppEdit" data-id="${d.id}"><b>${esc(d.name)}</b><div class="tiny mut">${m || (on ? "Tap to add brand, price & quantity" : "Not taking")}${on && !((info[d.id] || {}).price > 0) ? " " + needTag : ""}</div></div><span class="mut" data-act="suppEdit" data-id="${d.id}">›</span></div>`; }).join("")}
    ${mine.length ? "<h3>Other</h3>" + mine.map((c, i) => `<div class="item" data-act="suppEdit" data-i="${i}"><div class="body"><b>${esc(c.name)}</b><div class="tiny mut">${esc(c.slot)}${meta(c) ? " · " + meta(c) : ""}${Number(c.price) > 0 ? "" : " " + needTag}</div></div><span class="mut">›</span></div>`).join("") : ""}</div>`;
}
/** Add or edit a supplement: a custom one by index i, or an essential by id. */
function suppSheet(i, id) {
  const pr = P().profile, std = id ? Health.SUPPS.find(x => x.id === id) : null, c = std ? ((pr.suppInfo || {})[id] || {}) : i >= 0 ? (pr.customSupps || [])[i] : null;
  const v = (f, d = "") => esc(c && c[f] != null ? c[f] : d), isNew = !std && !c, taking = std && (pr.supps || []).includes(id);
  const brands = std ? (SUPP_BRANDS[id] || BR_VIT) : [...new Set([...BR_PROT, ...BR_VIT])].sort();
  UI.suppIdx = i; UI.suppId = id || null; UI.suppWarned = false;
  openSheet(`<div class="row between"><h2 style="margin:0">💊 ${isNew ? "Add supplement" : esc(std ? std.name : "Supplement details")}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    ${std ? "" : `<label class="f" style="margin-top:8px">Name</label><input id="sp-name" value="${v("name")}" placeholder="e.g. Ashwagandha">`}
    <label class="f" style="margin-top:8px">Brand</label>${brandPick("sp-brand", c && c.brand, brands)}
    ${std ? "" : `<label class="f" style="margin-top:8px">When do you take it</label><select id="sp-slot">${SUPP_SLOTS.map(s => `<option ${c && c.slot === s ? "selected" : ""}>${s}</option>`).join("")}</select>`}
    <div class="grid2" style="margin-top:8px"><div><label class="f">How many in the pack</label><input id="sp-qty" type="number" inputmode="decimal" min="0" value="${v("qty")}" placeholder="e.g. 60"></div>
      <div><label class="f">Unit</label><select id="sp-unit">${SUPP_UNITS.map(u => `<option ${(c && c.unit ? c.unit : (SUPP_UNIT_OF[id] || "")) === u ? "selected" : ""}>${u}</option>`).join("")}</select></div></div>
    <div class="grid2" style="margin-top:8px"><div><label class="f">Price paid (₹)</label><input id="sp-price" type="number" inputmode="decimal" min="0" value="${v("price")}" placeholder="e.g. 1499"></div>
      <div><label class="f">How often</label><div class="row" style="gap:6px"><input id="sp-perday" type="number" inputmode="decimal" min="0" value="${v("perDay")}" placeholder="1" style="min-width:0"><select id="sp-per">${[["day", "/ day"], ["week", "/ wk"]].map(([k, l]) => `<option value="${k}" ${(c && c.per ? c.per : id === "vitd" ? "week" : "day") === k ? "selected" : ""}>${l}</option>`).join("")}</select></div></div></div>
    ${["whey", "plant"].includes(id) ? `<div class="grid2" style="margin-top:8px"><div><label class="f">Protein per scoop (g)</label><input id="sp-prot" type="number" inputmode="decimal" min="0" value="${v("protein")}" placeholder="from the label"></div>
      <div><label class="f">Scoop size (g)</label><input id="sp-serve" type="number" inputmode="decimal" min="0" value="${v("serve")}" placeholder="from the label"></div></div>` : ""}
    <div style="margin-top:8px"><label class="f">Pack opened on</label><input id="sp-opened" type="date" max="${TODAY}" value="${esc(((D().purchases || {})[id || (c && c.id)]) || (isNew || !c || !c.price ? TODAY : ""))}"></div>
    <div class="tiny mut" style="margin-top:6px">Pick the unit that matches the pack: scoops for powders, tablets, capsules or softgels for pills, sachets for ORS. The date starts your restock countdown. With a price, the Budget tab works out the monthly cost. Without a quantity, the price counts as one month.${id === "vitd" ? " Vitamin D3 60K is usually 1 per week." : ""}</div>
    ${std && Gym.suppCaution(id) ? `<div class="note warn" style="margin-top:8px"><b>Before you ${id === "vitd" ? "start" : "take this"}</b><div class="small" style="margin-top:2px">${esc(Gym.suppCaution(id))}</div></div>` : ""}
    ${SUPP_DISCLAIMER}
    ${isNew || (std && !taking) ? `<label class="row" style="gap:8px;margin-top:8px;align-items:flex-start"><input type="checkbox" id="sp-ack" style="width:auto;margin-top:3px"><span class="small">I understand this is general information, not medical advice, and I will check with my doctor${id === "vitd" ? " and get my vitamin D tested" : ""} before starting.</span></label>` : ""}
    <button class="btn full okb" style="margin-top:12px" data-act="suppSave">${isNew ? "Add supplement" : std && !taking ? "Save & mark as taking" : "Save"}</button>${isNew ? "" : `<button class="btn full danger" style="margin-top:6px" data-act="suppRemove">${std ? "Stop taking" : "Remove"}</button>`}`);
}

function testsCard() {
  const pr = P().profile || {}, tests = D().tests || {}, list = Health.baselineTests({ ...pr, supps: pr.supps });
  return `<div class="card"><h2>🧪 Baseline tests</h2><div class="tiny mut" style="margin-bottom:6px">Do these before starting supplements, then retest as shown. Values stay on this phone.</div>
    ${list.map(x => { const r = tests[x.id] || {}, it = r.value !== "" && r.value != null ? Health.interpret(x.id, Number(r.value), pr) : null;
      const due = r.date ? Logic.addDays(r.date, x.months * 30) : null;
      return `<div class="item"><div class="body"><b>${esc(x.name)}</b> <span class="tiny mut">${esc(x.unit)}</span>${it ? ` <span class="badge ${it.level}">${esc(it.label)}</span>` : ""}
        <div class="tiny mut">${esc(x.why)}${due ? ` · retest ${due <= TODAY ? "<b>due now</b>" : "by " + shortDate(due)}` : ""}</div></div>
        <div style="display:grid;gap:4px;width:120px"><input type="number" inputmode="decimal" step="0.1" data-test="${x.id}" value="${r.value == null ? "" : r.value}" placeholder="${esc(x.unit)}"><input type="date" data-testdate="${x.id}" value="${r.date || ""}"></div></div>`; }).join("")}
    <p class="tiny mut">Ranges are typical Indian lab references; your lab's own range wins.</p></div>`;
}

const posingLink = () => `<button class="card item act" data-act="tab" data-v="posing"><span class="lic">🧍</span><div class="body"><b>Posing practice</b><div class="tiny mut">Pose photos and progress</div></div><span class="mut">›</span></button>`;
function viewHealth() { return profileCard() + reportsCard() + testsCard() + posingLink(); }
function viewBudget() { return viewMoney(); }

// ---------- recipes ----------
function allRecipes() {
  const builtIn = Object.values(Nutrition.DISHES).filter(d => d.method && d.method.length).map(d => ({ id: d.id, name: d.name, builtIn: true, servings: 1, ing: d.ing, method: d.method, time: d.time, macros: d.macros }));
  const mine = (D().recipes || []).map(r => ({ ...r, macros: Nutrition.recipeMacros(r, r.servings || 1) }));
  return mine.concat(builtIn);
}
function recipeBuilder(r) {
  UI.recipe = r ? JSON.parse(JSON.stringify(r)) : { id: "my-" + Date.now(), name: "", servings: 1, ing: [], method: "" };
  renderBuilder();
}
function renderBuilder() {
  const r = UI.recipe, m = Nutrition.recipeMacros(r, r.servings || 1), q = (UI.ingQ || "").toLowerCase();
  const hits = q ? Nutrition.ingredients.filter(x => x.name.toLowerCase().includes(q)).slice(0, 8) : [];
  openSheet(`<div class="row between"><h2 style="margin:0">🧑‍🍳 ${r.name ? esc(r.name) : "New recipe"}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="grid2" style="margin-top:8px"><div><label class="f">Name</label><input id="rb-name" value="${esc(r.name)}" placeholder="e.g. Mom's rajma"></div><div><label class="f">Servings</label><input id="rb-serv" type="number" inputmode="numeric" min="1" value="${r.servings}"></div></div>
    <div class="note info" style="margin-top:8px"><b>Per serving:</b> ${Math.round(m.kcal)} kcal · ${Math.round(m.protein)} g protein · ${Math.round(m.carbs)} g carbs · ${Math.round(m.fat)} g fat · ${Math.round(m.fiber)} g fiber</div>
    <h3>Ingredients (raw weight)</h3>${r.ing.map(([id, g], i) => `<div class="row" style="margin-bottom:4px"><span class="small" style="flex:1">${esc((Nutrition.INGREDIENTS[id] || [id])[0])}</span><input type="number" inputmode="numeric" data-ing="${i}" value="${g}" style="width:80px"><span class="tiny mut">g</span><button class="chip" data-act="ingDel" data-i="${i}">✕</button></div>`).join("") || '<div class="small mut">Add ingredients below.</div>'}
    <input id="ing-q" placeholder="🔍 Add ingredient: paneer, atta, chicken, oil…" value="${esc(UI.ingQ || "")}" autocomplete="off" style="margin-top:6px">
    <div id="ing-hits">${hits.map(x => `<button class="chip" style="margin:4px 4px 0 0" data-act="ingAdd" data-id="${x.id}">＋ ${esc(x.name)}</button>`).join("")}</div>
    <label class="f" style="margin-top:8px">Method (one step per line)</label><textarea id="rb-method" rows="3">${esc(Array.isArray(r.method) ? r.method.join("\n") : r.method || "")}</textarea>
    <button class="btn full okb" style="margin-top:8px" data-act="recipeSave">Save recipe</button>`);
}
/** Saved recipes become searchable foods (per serving) in "Add food". */
function recipeFoods() { return (D().recipes || []).map(r => { const m = Nutrition.recipeMacros(r, r.servings || 1); return { name: r.name, serving: "1 serving (my recipe)", kcal: Math.round(m.kcal), protein: Math.round(m.protein * 10) / 10, carbs: Math.round(m.carbs), fat: Math.round(m.fat), fiber: Math.round(m.fiber), tags: "my recipe" }; }); }

// ---------- meal detail: scaled recipes + swaps ----------
function mealAlternatives(wd, i) {
  const m = dayPlanFor(wd).meals[i], pr = P().profile;
  if (!m || !m.slotKind || !pr) return [];
  return Nutrition.alternatives({ ...pr, protein: proteinPowder(pr) }, P().calc, m, FOODS);
}
/** Search every meal and food for this slot; results are auto-portioned to the meal's calories and protein (fasting days: vrat food only). */
function mealSearch(wd, i, q) {
  const m = dayPlanFor(wd).meals[i], pr = P().profile;
  if (!m || !m.slotKind || !pr) return [];
  return Nutrition.searchMeals({ ...pr, protein: proteinPowder(pr) }, P().calc, m, FOODS, q);
}
/** One swap option: name, price change, macros and recipe, with a "Use this" button for the given action. */
function swapRow(a, act, k, cost) {
  const c = mealCostOf(a.parts || []), tag = c > 0 ? `<span class="gest" style="display:inline">≈ ${inr(c)}</span>` : "", d = Math.round(c - cost),
    save = cost > 0 && c > 0 && Math.abs(c - cost) >= 2 ? ` <span class="${d < 0 ? "gdn" : "gup"}" style="font-size:11px">${d < 0 ? "saves" : "costs"} ${inr(Math.abs(d))}</span>` : "";
  return `<div class="swap"><div class="row between"><b>${esc(a.name)} ${tag}${save}</b><button class="btn sm okb" data-act="${act}" data-k="${k}">Use this</button></div>
      <div class="small">${esc(a.desc)}</div><div class="tiny mut">${Math.round(a.kcal)} kcal · P ${Math.round(a.protein)} · C ${Math.round(a.carbs)} · F ${Math.round(a.fat)} · fiber ${Math.round(a.fiber)} g</div>
      ${(a.recipes || []).length ? `<details><summary>Recipe</summary>${recipeCards(a.parts)}</details>` : ""}</div>`;
}
function mealHitsHtml(q) {
  const { wd, i } = UI.mealCtx, m = dayPlanFor(wd).meals[i], cost = mealCostOf(m.parts || []);
  UI.mealHits = q.trim() ? mealSearch(wd, i, q) : [];
  if (!q.trim()) return "";
  return UI.mealHits.length ? UI.mealHits.map((a, k) => swapRow(a, "mealSwapHit", k, cost)).join("") : `<div class="small mut" style="padding:6px 0">No match${m.fast ? " among fasting foods" : ""}. Try another word, or edit it by hand below.</div>`;
}
/** The plan entry saved when a swap option is chosen. */
const altEdit = a => ({ name: a.name, desc: a.desc, kcal: Math.round(a.kcal), protein: Math.round(a.protein), carbs: Math.round(a.carbs), fat: Math.round(a.fat), fiber: Math.round(a.fiber), parts: a.parts, recipes: a.recipes });
function recipeCards(parts) {
  return Nutrition.mealRecipes(parts).map(r => `<div class="rcard"><div class="row between"><b>📖 ${esc(r.name)}</b><span class="tiny mut">${esc(r.portion)}${r.time ? ` · ${r.time} min` : ""}</span></div>
    <div class="tiny"><b>Ingredients:</b> ${r.ing.map(x => `${x.grams} g ${esc(x.name.toLowerCase())}`).join(" · ")}</div>
    <ol class="small howto">${r.method.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>`).join("");
}
function mealDetailSheet(wd, i) {
  const m = dayPlanFor(wd).meals[i], alts = mealAlternatives(wd, i), out = m.where === "out" && (m.parts || []).some(([id]) => String(id).startsWith("f:"));
  UI.mealCtx = { wd, i }; UI.mealHits = [];
  const cost = mealCostOf(m.parts || []);
  openSheet(`<div class="row between"><span class="tiny mut">${esc(wd)} · ${esc(m.time)} · ${esc(m.meal)}</span><button class="chip" data-act="closeSheet">✕</button></div>
    <h2 style="margin:6px 0">${esc(m.name || m.meal)}${m.edited ? ` <span class="badge">${m.custom ? "your own" : "swapped"}</span>` : ""}</h2>
    <div class="grid3">${kpi("Calories", m.kcal, "kcal")}${kpi("Protein", m.protein + " g", "")}${kpi("Carbs", (m.carbs || 0) + " g", "")}${kpi("Fat", (m.fat || 0) + " g", "")}${kpi("Fiber", (m.fiber || 0) + " g", "")}${kpi("Goal", m.goalKcal || "–", m.goalProtein ? `${m.goalProtein} g protein` : "")}</div>
    <h3>On the plate</h3><div class="small">${esc(m.desc)}${cost > 0 ? ` <span class="gest" style="display:inline">· ≈ ${inr(cost)} to make</span>` : ""}</div>${m.supp ? `<div class="supp" style="margin-top:4px">💊 ${esc(m.supp)}</div>` : ""}
    ${recipeCards(m.parts) || (out ? `<div class="note info" style="margin-top:8px">🍽️ <b>Ordering tip:</b> ask for less oil, no butter or cream, tandoori roti instead of naan, and extra salad. Eat the protein first.</div>` : "")}
    <h3>⇄ Swap options (same calories & protein)</h3>
    ${m.fast ? '<div class="tiny mut" style="margin-bottom:4px">🪔 Fasting day: only vrat-friendly meals and foods are offered.</div>' : ""}
    ${alts.length ? alts.map((a, k) => swapRow(a, "mealSwap", k, cost)).join("") : '<div class="small mut">No close swaps for this slot. Search below.</div>'}
    <input id="ms-q" placeholder="${m.fast ? "🔍 Search fasting food: makhana, paneer, fruit…" : "🔍 Search any meal or food: paneer, dosa, chicken…"}" autocomplete="off" style="margin-top:8px">
    <div class="tiny mut" style="margin:2px 0 4px">Results are portioned automatically to this meal's calories and protein.</div><div id="ms-hits"></div>
    <div class="row wrap" style="margin-top:10px"><button class="btn" data-act="buildMeal" data-day="${wd}" data-i="${i}">🍳 Build your own</button><button class="btn ghost" data-act="editMeal" data-day="${wd}" data-i="${i}">✎ Edit manually</button>${m.edited ? '<button class="btn sec" data-act="mealReset">↺ Back to plan</button>' : ""}</div>`);
}
