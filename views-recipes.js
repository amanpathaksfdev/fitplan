/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Recipes: compact searchable cards (lazy-loaded), detailed recipe sheet with servings and household measures,
 * recipe ingredients into the grocery list, and swapping meal-prep tasks for a recipe or your own item. */
// grams per household unit: [grams, unit, plural]
const MEASURE = { atta: [120, "cup"], rice: [190, "cup"], brice: [190, "cup"], oats: [80, "cup"], poha: [70, "cup"], rava: [170, "cup"], besan: [90, "cup"], moong: [200, "cup"], toor: [200, "cup"],
  masoor: [200, "cup"], chanadal: [200, "cup"], rajma: [185, "cup"], chickpea: [185, "cup"], soya: [50, "cup"], paneerlf: [120, "cup cubed"], paneer: [120, "cup cubed"], tofu: [200, "block (200 g)"],
  spinach: [30, "cup"], onion: [120, "medium onion", "medium onions"], tomato: [100, "medium tomato", "medium tomatoes"], capsicum: [150, "capsicum", "capsicums"], peas: [145, "cup"], potato: [150, "potato", "potatoes"],
  veg: [100, "cup chopped"], cucumber: [200, "cucumber", "cucumbers"], carrot: [70, "carrot", "carrots"], broccoli: [90, "cup florets"], oil: [4.5, "tsp"], ghee: [5, "tsp"], curd: [245, "cup"], greek: [245, "cup"],
  milk: [240, "cup"], soymilk: [240, "cup"], egg: [50, "egg", "eggs"], eggw: [33, "egg white", "egg whites"], whey: [30, "scoop", "scoops"], plantp: [30, "scoop", "scoops"], chia: [12, "tbsp"],
  banana: [120, "banana", "bananas"], apple: [180, "apple", "apples"], muesli: [90, "cup"], bread: [30, "slice", "slices"], pb: [16, "tbsp"], peanut: [145, "cup"], almond: [1.2, "almond", "almonds"],
  makhana: [10, "cup"], roastchana: [150, "cup"], dates: [8, "date", "dates"], sprouts: [100, "cup"], sugar: [4, "tsp"], honey: [7, "tsp"], idli: [40, "idli's worth of batter", "idlis' worth of batter"] };
const FRAC = [[0, ""], [0.125, "⅛"], [0.25, "¼"], [0.333, "⅓"], [0.5, "½"], [0.667, "⅔"], [0.75, "¾"], [1, ""]];
function niceNum(x) {
  const w = Math.floor(x), f = x - w, [fv, fs] = FRAC.reduce((b, c) => (Math.abs(c[0] - f) < Math.abs(b[0] - f) ? c : b));
  return fv === 1 ? String(w + 1) : `${w || ""}${fs}` || "0";
}
/** "~½ cup", "~2 tsp", "~1 medium onion" for g grams of an ingredient. */
function measure(id, g) {
  const m = MEASURE[id]; if (!m) return "";
  let [per, unit, plural] = m, n = g / per;
  if (unit === "cup" && n < 0.2) { n = (g / per) * 16; unit = "tbsp"; if (n < 1) { n *= 3; unit = "tsp"; } }
  if (unit === "tsp" && n >= 3) { n /= 3; unit = "tbsp"; }
  if (n >= 1 && (unit === "tsp" || unit === "tbsp")) n = Math.round(n * 2) / 2;
  const txt = niceNum(n >= 1 && n % 1 < 0.2 ? Math.floor(n) : n);
  if (txt === "0") return "";
  return `~${txt} ${n > 1.01 && plural ? plural : n > 1.01 && /^(cup|scoop)/.test(unit) ? unit.replace(/^(cup|scoop)/, "$1s") : unit}`;
}
const ingName = id => ((Nutrition.INGREDIENTS[id] || [id])[0]);

// ---------- list ----------
const BREAKFAST = new Set(["poha", "upmasoya", "oats", "proteinoats", "veganoats", "omelette", "eggbhurji", "moongchilla", "besanchilla", "idli", "yogurtbowl", "paneersandwich", "pbtoast", "eggmuffins", "eggwhiteomelette", "eggtoast", "bananapancakes", "chickensandwich", "masalaoats", "quinoaupma", "ravaupma", "paneerparatha", "paneerchilla", "bananasmoothie", "soyasmoothie", "eggspinach"]);
const SNACKS = new Set(["sproutschaat", "soyachaat", "paneersproutssalad", "tofuchaat", "trailmix", "greekparfait", "sproutstikki", "wheylassi", "bananasmoothie", "soyasmoothie", "eggsalad", "chickensoup"]);
const R_FILTERS = [["", "For you"], ["protein", "💪 High protein"], ["quick", "⚡ ≤ 15 min"], ["breakfast", "🍳 Breakfast"], ["snack", "🥜 Snacks & shakes"], ["veg", "🥬 Veg"], ["vegan", "🌱 Vegan"], ["egg", "🥚 Egg"], ["nonveg", "🍗 Non-veg"], ["fast", "🪔 Fasting"], ["mine", "⭐ Mine"]];
const recipeTime = r => { const d = RECIPE_DETAIL[r.id]; return d ? (d.prep < 60 ? d.prep : 0) + d.cook : r.time || 0; };
const recipeEmoji = r => { const ids = (r.ing || []).map(x => x[0]).join(" "); return /chicken|thigh|mince/.test(ids) ? "🍗" : /fish/.test(ids) ? "🐟" : /egg/.test(ids) ? "🥚" : /paneer/.test(ids) ? "🧀" : /tofu|soya/.test(ids) ? "🌱" : /rajma|chickpea|moong|toor|masoor|sprouts/.test(ids) ? "🫘" : /oats|muesli|poha|rava|besan/.test(ids) ? "🥣" : /atta|rice|bread|idli/.test(ids) ? "🍚" : /whey|plantp|milk|greek|curd/.test(ids) ? "🥛" : "🍽️"; };
/** Built-in recipes must suit the person's diet; fasting dishes appear only for people who fast. */
function recipeFits(r) {
  if (!r.builtIn) return true;
  const pr = (P() && P().profile) || {}, diet = (r.macros && r.macros.diet) || r.diet || "veg";
  if (pr.diet && !Nutrition.dietOk(diet, pr.diet, "home")) return false;
  if (Nutrition.FAST_DISHES.has(r.id) || /_v$/.test(r.id)) {
    if (!(pr.fastDays || []).length) return false;
    if (/_v$/.test(r.id) && pr.diet !== "vegan") return false;
  }
  return true;
}
const recipeFilters = () => { const pr = (P() && P().profile) || {}, ok = d => !pr.diet || Nutrition.dietOk(d, pr.diet, "home");
  return R_FILTERS.filter(([v]) => (v === "egg" ? ok("egg") : v === "nonveg" ? ok("nonveg") : v === "fast" ? (pr.fastDays || []).length > 0 : true)); };
function recipeMatches(r) {
  const q = (UI.recipeQ || "").toLowerCase().trim(), f = UI.recipeF || "", diet = (r.macros && r.macros.diet) || r.diet || "veg";
  if (!recipeFits(r)) return false;
  if (q && !(r.name.toLowerCase().includes(q) || (r.ing || []).some(([i]) => ingName(i).toLowerCase().includes(q)))) return false;
  if (f === "protein") return r.macros.protein >= 20;
  if (f === "quick") return recipeTime(r) <= 15;
  if (f === "breakfast") return BREAKFAST.has(r.id);
  if (f === "veg") return diet === "veg" || diet === "vegan";
  if (f === "snack") return SNACKS.has(r.id);
  if (f === "vegan") return diet === "vegan";
  if (f === "egg") return diet === "egg";
  if (f === "nonveg") return diet === "nonveg";
  if (f === "mine") return !r.builtIn;
  if (f === "fast") return Nutrition.FAST_DISHES.has(r.id) || /_v$/.test(r.id);
  return true;
}
const filteredRecipes = () => allRecipes().filter(r => r.ing && r.ing.length && recipeMatches(r)).sort((a, b) => (a.builtIn === b.builtIn ? b.macros.protein / Math.max(1, b.macros.kcal) - a.macros.protein / Math.max(1, a.macros.kcal) : a.builtIn ? 1 : -1));
const PAGE = 12;
function recipeCardsHtml(list, act, from = 0) {
  return list.slice(from, from + PAGE).map(r => { const t = recipeTime(r);
    return `<div class="rc2" data-act="${act}" data-id="${esc(r.id)}"><span class="rcico">${recipeEmoji(r)}</span><div class="body"><b>${esc(r.name)}</b>${r.builtIn ? "" : ' <span class="badge">mine</span>'}
      <div class="tiny mut">${Math.round(r.macros.kcal)} kcal · <b>${Math.round(r.macros.protein)} g P</b> · ${Math.round(r.macros.carbs)}C · ${Math.round(r.macros.fat)}F${r.macros.fiber ? ` · ${Math.round(r.macros.fiber)} fibre` : ""}${t ? ` · ⏱ ${t} min` : ""}${r.servings > 1 ? " · per serving" : ""}</div></div><span class="mut">›</span></div>`; }).join("")
    + (list.length > from + PAGE ? `<div class="rmore" data-more="${from + PAGE}" data-list-act="${act}">Loading more…</div>` : "");
}
/** Loads the next page when the "more" marker scrolls into view. */
function hookLazy(root) {
  const el = (root || document).querySelector(".rmore");
  if (!el || el.dataset.hooked) return;
  el.dataset.hooked = "1";
  const load = () => { const from = Number(el.dataset.more), act = el.dataset.listAct; el.insertAdjacentHTML("afterend", recipeCardsHtml(filteredRecipes(), act, from)); el.remove(); hookLazy(root); };
  if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: "120px" }); io.observe(el); }
  else el.addEventListener("click", load);
}
function recipesCard() {
  const list = filteredRecipes();
  return `<div class="card"><h2>📖 Recipes <button class="chip" data-act="recipeNew">＋ New</button></h2>
    <input id="recipe-q" placeholder="🔍 Search by dish or ingredient: paneer, oats, chicken…" value="${esc(UI.recipeQ || "")}" autocomplete="off">
    <div class="chips scroller" style="margin:8px 0">${recipeFilters().map(([v, n]) => `<button class="chip ${(UI.recipeF || "") === v ? "sel" : ""}" data-act="recipeFilter" data-v="${v}">${n}</button>`).join("")}</div>
    <div class="tiny mut" id="recipe-count">${list.length} recipe${list.length === 1 ? "" : "s"}</div>
    <div id="recipe-list" class="rlist">${recipeCardsHtml(list, "recipeOpen") || '<div class="small mut">No recipes match.</div>'}</div></div>`;
}
function refreshRecipeList(act = "recipeOpen", target = "recipe-list") {
  const el = document.getElementById(target), list = filteredRecipes(), c = document.getElementById("recipe-count");
  if (c) c.textContent = `${list.length} recipe${list.length === 1 ? "" : "s"}`;
  if (el) { Morph.into(el, recipeCardsHtml(list, act) || '<div class="small mut">No recipes match.</div>'); hookLazy(el); }
}

// ---------- detail ----------
function recipeSheet(id) {
  const r = allRecipes().find(x => x.id === id);
  if (!r) return;
  const det = RECIPE_DETAIL[id] || {}, serv = UI.recipeServ || 1, per = r.servings || 1, k = serv / per, m = r.macros;
  const steps = det.steps || (Array.isArray(r.method) ? r.method : String(r.method || "").split("\n")).filter(Boolean);
  const shop = Nutrition.groceryList([{ meals: [{ abs: true, parts: r.ing.map(([i, g]) => ["i:" + i, g * k]) }] }], FOODS).flatMap(c => c.items);
  const time = det.prep != null ? `${det.prep >= 60 ? `soak ${Math.round(det.prep / 60)} h + ` : `${det.prep} min prep + `}${det.cook} min cook` : r.time ? `${r.time} min` : "";
  openSheet(`<div class="row between"><h2 style="margin:0">${recipeEmoji(r)} ${esc(r.name)}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="chips" style="margin:6px 0">${time ? `<span class="chip">⏱ ${esc(time)}</span>` : ""}${det.kit ? `<span class="chip">🍳 ${esc(det.kit)}</span>` : ""}</div>
    <div class="grid3" style="margin:6px 0">${kpi("Calories", Math.round(m.kcal), "per serving")}${kpi("Protein", Math.round(m.protein) + " g", "")}${kpi("Carbs", Math.round(m.carbs) + " g", "")}${kpi("Fat", Math.round(m.fat) + " g", "")}${kpi("Fiber", Math.round(m.fiber) + " g", "")}${kpi("Total", Math.round(m.kcal * serv), `kcal for ${serv}`)}</div>
    <div class="row wrap" style="gap:6px;margin:8px 0"><span class="small">Servings</span>${[1, 2, 3, 4, 6].map(n => `<button class="chip ${serv === n ? "sel" : ""}" data-act="recipeServ" data-id="${esc(id)}" data-v="${n}">${n}</button>`).join("")}</div>
    <h3>Ingredients${serv > 1 ? ` · ${serv} servings` : ""}</h3><ul class="ingl">${r.ing.map(([iid, g]) => { const gg = Math.round(g * k); return `<li><b>${gg} ${iid === "milk" || iid === "soymilk" ? "ml" : "g"}</b> ${esc(ingName(iid).toLowerCase())} <span class="mut">${measure(iid, gg)}</span></li>`; }).join("")}</ul>
    ${(det.spices || []).length ? `<div class="small"><b>Spices & pantry:</b> <span class="mut">${det.spices.map(esc).join(" · ")}${serv > 1 ? ` (amounts are for 1 serving; scale to taste)` : ""}</span></div>` : ""}
    ${steps.length ? `<h3>Method</h3><ol class="howto steps">${steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
    ${(det.tips || []).length ? `<div class="note info">💡 ${det.tips.map(esc).join("<br>💡 ")}</div>` : ""}${det.store ? `<div class="tiny mut">🧊 Storage: ${esc(det.store)}</div>` : ""}
    <details style="margin-top:8px"><summary>🛒 What to buy for ${serv} serving${serv > 1 ? "s" : ""}</summary><div class="small" style="margin-top:6px">${shop.map(x => `<div class="row between" style="padding:3px 0"><span>${esc(x.name)}</span><b>${esc(x.text)}</b></div>`).join("") || "Nothing to buy."}</div>
      <div class="tiny mut">Rounded up to pack sizes. Spices not included.</div></details>
    <div class="row wrap" style="margin-top:10px"><button class="btn okb" data-act="recipeToGrocery" data-id="${esc(id)}">🛒 Add to grocery list</button><button class="btn sec" data-act="recipeLog" data-id="${esc(r.id)}">＋ Log 1 serving</button>
      ${r.builtIn ? `<button class="btn ghost" data-act="recipeCopy" data-id="${esc(r.id)}">Copy & edit</button>` : `<button class="btn ghost" data-act="recipeEdit" data-id="${esc(r.id)}">✎ Edit</button><button class="btn danger" data-act="recipeDel" data-id="${esc(r.id)}">Delete</button>`}</div>`);
}
/** Recipe lines added to this week's grocery list: { id, name, serv, ing }. */
const groceryExtras = () => (groceryState().extra = groceryState().extra || []);
function addRecipeToGrocery(id, serv) {
  const r = allRecipes().find(x => x.id === id); if (!r) return;
  const k = serv / (r.servings || 1), ex = groceryExtras(), cur = ex.find(x => x.id === id);
  if (cur) cur.serv += serv; else ex.push({ id, name: r.name, serv, ing: r.ing.map(([i, g]) => [i, g / (r.servings || 1)]) });
  groceryState().at = groceryState().at || TODAY; save();
  return k;
}

// ---------- meal-prep swaps ----------
const prepSwaps = () => (prepState().swaps = prepState().swaps || {});
function prepSwapSheet(key, label) {
  UI.prepSwap = { key, label, serv: 4, grocery: true };
  UI.recipeQ = ""; UI.recipeF = "";
  openSheet(`<div class="row between"><h2 style="margin:0">⇄ Swap prep task</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="small mut" style="margin:4px 0 8px">${label ? `Instead of: <b>${esc(label)}</b>` : "Add something to this prep session."}</div>
    <div class="row wrap" style="gap:6px;margin-bottom:6px"><span class="small">Batch size</span>${[2, 3, 4, 6, 8].map(n => `<button class="chip ${n === 4 ? "sel" : ""}" data-act="prepSwapServ" data-v="${n}">${n} servings</button>`).join("")}</div>
    <label class="small"><input type="checkbox" id="ps-groc" checked> Add its ingredients to my grocery list</label>
    <h3>Pick a recipe</h3><input id="recipe-q-pick" placeholder="🔍 Search recipes" autocomplete="off">
    <div class="chips scroller" style="margin:8px 0">${recipeFilters().filter(([v]) => v !== "breakfast").map(([v, n]) => `<button class="chip ${!v ? "sel" : ""}" data-act="recipeFilterPick" data-v="${v}">${n}</button>`).join("")}</div>
    <div id="recipe-list-pick" class="rlist" style="max-height:38vh;overflow:auto">${recipeCardsHtml(filteredRecipes(), "prepPick")}</div>
    <h3>…or your own</h3><div class="row"><input id="ps-text" placeholder="e.g. Make 1 kg chicken biryani" style="flex:1"><input id="ps-min" type="number" inputmode="numeric" placeholder="min" style="width:70px"></div>
    <div class="row wrap" style="margin-top:8px"><button class="btn" data-act="prepCustom">Save my task</button>${label ? '<button class="btn ghost" data-act="prepSkipTask">Skip this task</button>' : ""}${prepSwaps()[key] ? '<button class="btn sec" data-act="prepUnswap">↺ Back to the plan</button>' : ""}</div>`);
  hookLazy(document.getElementById("recipe-list-pick"));
}
/** A prep task after the person's swap (or the original). */
function swappedTask(day, t) {
  const sw = prepSwaps()[`${day}:${t.key}`];
  if (!sw) return t;
  if (sw.type === "skip") return { ...t, text: `Skipped: ${t.text}`, min: 0, skipped: true };
  if (sw.type === "custom") return { ...t, text: sw.text, min: sw.min || 15, swapped: true };
  const r = allRecipes().find(x => x.id === sw.id), d = RECIPE_DETAIL[sw.id] || {};
  return r ? { ...t, text: `Batch-cook ${r.name} × ${sw.serv} servings. ${(d.steps || [])[0] || ""}`, min: (d.cook || r.time || 20) + 10, swapped: true, recipe: sw.id } : t;
}
const prepExtras = day => Object.entries(prepSwaps()).filter(([k]) => k.startsWith(day + ":extra")).map(([k]) => ({ key: k.slice(day.length + 1), text: "", min: 0 }));
