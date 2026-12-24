/* Health tab (profile, supplements, tests, budget) and recipes (library + custom builder). */
const STATUS = { recommended: ["good", "Recommended"], consider: ["", "Optional"], "test-first": ["warn", "Test first"], avoid: ["bad", "Not for you"], doctor: ["warn", "Doctor only"] };

function profileCard() {
  const pr = P().profile || {}, c = P().calc || Profile.targets(pr), t = targets();
  return `<div class="card"><h2>👤 ${esc(S.active)} <button class="chip" data-act="editProfile">✎ Edit profile & plan</button></h2>
    <div class="small mut">${pr.sex === "female" ? "Female" : "Male"} · ${pr.age} yrs · ${pr.height} cm · ${pr.weight} kg at setup · ${esc((DIETS.find(x => x[0] === pr.diet) || [, ""])[1])} · ${esc(P().split || "")}</div>
    <div class="grid3" style="margin-top:8px">${kpi("BMI", c.bmi, c.bmiCat.label)}${kpi("BMR", c.bmr.toLocaleString("en-IN"), "kcal at rest")}${kpi("Maintenance", c.tdee.toLocaleString("en-IN"), "kcal/day")}</div>
    <div class="grid3" style="margin-top:8px">${kpi("Calories", t.kcal.toLocaleString("en-IN"), `range ${t.kcalLo}–${t.kcalHi}`)}${kpi("Protein", t.protein + " g", `${(t.protein / pr.weight).toFixed(1)} g/kg`)}${kpi("Carbs", (t.carbs || c.carbs) + " g", "")}
      ${kpi("Fat", (t.fat || c.fat) + " g", "")}${kpi("Fiber", (t.fiber || c.fiber) + " g", "")}${kpi("Water", t.water + " L", `${Number(t.steps).toLocaleString("en-IN")} steps`)}</div>
    ${(c.notes || []).map(n => `<div class="note ${n.level === "bad" ? "warn" : n.level === "warn" ? "" : "info"}" style="margin-top:8px">${esc(n.text)}</div>`).join("")}</div>`;
}

function suppCard() {
  const pr = P().profile || {}, using = pr.supps || [], tests = D().tests || {}, sug = Health.suggest(pr, P().calc || targets(), tests);
  const noTests = !Object.values(tests).some(x => x && x.value !== "" && x.value != null);
  const row = s => { const def = Health.SUPPS.find(x => x.id === s.id) || {}, [cls, lab] = STATUS[s.status] || ["", s.status], inUse = using.includes(s.id);
    return `<div class="item"><div class="body"><b>${esc(def.name || s.id)}</b> <span class="badge ${cls}">${lab}</span>${inUse ? ' <span class="badge good">using</span>' : ""}
      <div class="tiny mut">${esc(s.reason)}</div><div class="tiny">${esc(def.dose || "")}</div></div>
      ${def.rx || s.status === "avoid" ? "" : `<button class="chip" data-act="suppToggle" data-id="${s.id}">${inUse ? "Remove" : "＋ Use"}</button>`}</div>`; };
  return `<div class="card"><h2>💊 Supplements</h2>
    ${noTests ? `<div class="note">🧪 <b>Get baseline tests before adding vitamins, minerals or herbals</b>, so doses match your results. Advice below is general until you add results.</div>` : ""}
    <h3>You're using (${using.length + (pr.customSupps || []).length})</h3>${using.length || (pr.customSupps || []).length ? using.map(id => { const d = Health.SUPPS.find(x => x.id === id) || {};
      return `<div class="row between small" style="padding:4px 0"><span>✅ <b>${esc(d.name || id)}</b> · <span class="mut">${esc(d.dose || "")}</span></span><button class="chip" data-act="suppToggle" data-id="${id}">✕</button></div>`; }).join("")
      + (pr.customSupps || []).map((c, i) => `<div class="row between small" style="padding:4px 0"><span>✅ <b>${esc(c.name)}</b> · <span class="mut">${esc(c.slot)}</span></span><button class="chip" data-act="customSuppDel" data-i="${i}">✕</button></div>`).join("") : `<div class="small mut">Nothing yet.</div>`}
    <details style="margin-top:6px"><summary>＋ Add your own (e.g. a health drink or medicine)</summary><div class="row" style="margin-top:6px"><input id="cs-name" placeholder="Name"><select id="cs-slot" style="flex:0 0 130px">${["breakfast", "lunch", "dinner", "pre", "post", "bed"].map(s => `<option>${s}</option>`).join("")}</select><button class="btn" style="flex:none" data-act="customSuppAdd">Add</button></div></details>
    <h3>Suggested for you (advisory)</h3>${sug.map(row).join("")}
    <p class="tiny mut">Advisory only, not medical advice. If you take medication, are pregnant, or have a condition, check every supplement with your doctor.</p></div>`;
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

function viewHealth() { return profileCard() + suppCard() + testsCard() + `<button class="btn sec full" style="margin:-4px 0 12px" data-act="tab" data-v="profile">🧪 Full blood reports (CBC, lipids, sugar…) with trends in Profile ›</button>` + `<h2 class="sect">₹ Budget</h2>` + viewMoney(); }

// ---------- recipes ----------
function allRecipes() {
  const builtIn = Object.values(Nutrition.DISHES).filter(d => d.method && d.method.length).map(d => ({ id: d.id, name: d.name, builtIn: true, servings: 1, ing: d.ing, method: d.method, time: d.time, macros: d.macros }));
  const mine = (D().recipes || []).map(r => ({ ...r, macros: Nutrition.recipeMacros(r, r.servings || 1) }));
  return mine.concat(builtIn);
}
function recipesCard() {
  const q = (UI.recipeQ || "").toLowerCase(), list = allRecipes().filter(r => !q || r.name.toLowerCase().includes(q));
  return `<div class="card"><h2>📖 Recipes <button class="chip" data-act="recipeNew">＋ New recipe</button></h2>
    <input id="recipe-q" placeholder="🔍 Search recipes" value="${esc(UI.recipeQ || "")}" autocomplete="off">
    <div id="recipe-list">${recipeList(list)}</div></div>`;
}
function recipeList(list) {
  return list.slice(0, 40).map(r => `<div class="item" data-act="recipeOpen" data-id="${esc(r.id)}"><div class="body"><b>${esc(r.name)}</b>${r.builtIn ? "" : ' <span class="badge">mine</span>'}
    <div class="tiny mut">${Math.round(r.macros.kcal)} kcal · ${Math.round(r.macros.protein)} g P · ${Math.round(r.macros.carbs)} g C · ${Math.round(r.macros.fat)} g F${r.time ? ` · ${r.time} min` : ""}${r.servings > 1 ? " · per serving" : ""}</div></div><span class="mut">›</span></div>`).join("");
}
function recipeSheet(id) {
  const r = allRecipes().find(x => x.id === id);
  if (!r) return;
  const m = r.macros;
  openSheet(`<div class="row between"><h2 style="margin:0">${esc(r.name)}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="grid3" style="margin:8px 0">${kpi("Calories", Math.round(m.kcal), r.servings > 1 ? "per serving" : "")}${kpi("Protein", Math.round(m.protein) + " g", "")}${kpi("Carbs", Math.round(m.carbs) + " g", "")}${kpi("Fat", Math.round(m.fat) + " g", "")}${kpi("Fiber", Math.round(m.fiber) + " g", "")}${kpi("Serves", r.servings || 1, "")}</div>
    <h3>Ingredients</h3><ul class="small">${r.ing.map(([iid, g]) => `<li>${g} g ${esc((Nutrition.INGREDIENTS[iid] || [iid])[0])}</li>`).join("")}</ul>
    ${(r.method || []).length ? `<h3>Method</h3><ol class="small howto">${(Array.isArray(r.method) ? r.method : String(r.method).split("\n")).filter(Boolean).map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
    <div class="row wrap"><button class="btn" data-act="recipeLog" data-id="${esc(r.id)}">＋ Log 1 serving today</button>${r.builtIn ? `<button class="btn ghost" data-act="recipeCopy" data-id="${esc(r.id)}">Copy & edit</button>` : `<button class="btn ghost" data-act="recipeEdit" data-id="${esc(r.id)}">✎ Edit</button><button class="btn danger" data-act="recipeDel" data-id="${esc(r.id)}">Delete</button>`}</div>`);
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
function recipeCards(parts) {
  return Nutrition.mealRecipes(parts).map(r => `<div class="rcard"><div class="row between"><b>📖 ${esc(r.name)}</b><span class="tiny mut">${esc(r.portion)}${r.time ? ` · ${r.time} min` : ""}</span></div>
    <div class="tiny"><b>Ingredients:</b> ${r.ing.map(x => `${x.grams} g ${esc(x.name.toLowerCase())}`).join(" · ")}</div>
    <ol class="small howto">${r.method.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>`).join("");
}
function mealDetailSheet(wd, i) {
  const m = dayPlanFor(wd).meals[i], alts = mealAlternatives(wd, i), out = (m.parts || []).some(([id]) => String(id).startsWith("f:"));
  UI.mealCtx = { wd, i };
  openSheet(`<div class="row between"><span class="tiny mut">${esc(wd)} · ${esc(m.time)} · ${esc(m.meal)}</span><button class="chip" data-act="closeSheet">✕</button></div>
    <h2 style="margin:6px 0">${esc(m.name || m.meal)}${m.edited ? ' <span class="badge">swapped</span>' : ""}</h2>
    <div class="grid3">${kpi("Calories", m.kcal, "kcal")}${kpi("Protein", m.protein + " g", "")}${kpi("Carbs", (m.carbs || 0) + " g", "")}${kpi("Fat", (m.fat || 0) + " g", "")}${kpi("Fiber", (m.fiber || 0) + " g", "")}${kpi("Goal", m.goalKcal || "–", m.goalProtein ? `${m.goalProtein} g protein` : "")}</div>
    <h3>On the plate</h3><div class="small">${esc(m.desc)}</div>${m.supp ? `<div class="supp" style="margin-top:4px">💊 ${esc(m.supp)}</div>` : ""}
    ${recipeCards(m.parts) || (out ? `<div class="note info" style="margin-top:8px">🍽️ <b>Ordering tip:</b> ask for less oil, no butter or cream, tandoori roti instead of naan, and extra salad. Eat the protein first.</div>` : "")}
    <h3>⇄ Swap options (same calories & protein)</h3>
    ${alts.length ? alts.map((a, k) => `<div class="swap"><div class="row between"><b>${esc(a.name)}</b><button class="btn sm okb" data-act="mealSwap" data-k="${k}">Use this</button></div>
      <div class="small">${esc(a.desc)}</div><div class="tiny mut">${Math.round(a.kcal)} kcal · P ${Math.round(a.protein)} · C ${Math.round(a.carbs)} · F ${Math.round(a.fat)} · fiber ${Math.round(a.fiber)} g</div>
      <details><summary>Recipe</summary>${recipeCards(a.parts) || '<div class="tiny mut">Ready-made or eaten out, so nothing to cook.</div>'}</details></div>`).join("") : '<div class="small mut">No close swaps for this slot.</div>'}
    <div class="row wrap" style="margin-top:10px"><button class="btn ghost" data-act="editMeal" data-day="${wd}" data-i="${i}">✎ Edit manually</button>${m.edited ? '<button class="btn sec" data-act="mealReset">↺ Back to plan</button>' : ""}</div>`);
}
