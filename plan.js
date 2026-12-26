/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Builds a person's full plan (targets, 7-day meals, workouts, supplement timing, budget) from their setup answers. */
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Two made-up sample people, used only by the demo (?demo=1). Real users always start from the setup wizard. */
const DEMO_PROFILES = {
  Riya: { name: "Riya", sex: "female", age: 27, height: 160, weight: 64, goal: "lose", pace: "normal", targetWeight: 57, job: "desk", wfh: true,
    gymDays: ["Mon", "Tue", "Thu", "Fri"], gymTime: "morning", gymAt: "07:00", experience: "some", equipment: "db", diet: "veg", cooking: "cook",
    budget: "moderate", avoid: "", conditions: [], supps: ["whey", "creatine", "vitd", "b12"] },
  Arjun: { name: "Arjun", sex: "male", age: 31, height: 176, weight: 82, goal: "lose", pace: "normal", targetWeight: 75, job: "desk", wfh: false,
    gymDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sun"], gymTime: "late", gymAt: "21:30", experience: "regular", equipment: "gym", diet: "nonveg", cooking: "family",
    budget: "high", avoid: "", conditions: [], supps: ["whey", "creatine", "vitd", "multi", "omega", "magnesium"] },
};
const DEFAULT_PROFILE = { sex: "male", age: 30, height: 170, weight: 70, goal: "lose", pace: "normal", targetWeight: 65, job: "desk", wfh: false,
  gymDays: ["Mon", "Tue", "Thu", "Fri"], gymTime: "evening", experience: "some", equipment: "gym", diet: "veg", cooking: "cook", budget: "moderate", avoid: "", conditions: [], supps: [] };

const SUPP_LABEL = { whey: "1 scoop whey", plant: "1 scoop plant protein", creatine: "Creatine 3–5 g", vitd: "Vitamin D3 60K (weekly)", b12: "B12 tablet",
  omega: "Fish-oil softgels", algae: "Algae omega-3", multi: "Multivitamin", magnesium: "Magnesium", iron: "Iron (as prescribed)", folate: "Folic acid",
  calcium: "Calcium (as advised)", citrulline: "Citrulline (opt.)", shilajit: "Shilajit (opt.)", ashwagandha: "Ashwagandha (opt.)", electrolytes: "ORS if sweaty (opt.)" };
const proteinPowder = prof => ((prof.supps || []).includes("whey") ? "whey" : (prof.supps || []).includes("plant") ? "plant" : "none");

/** Weekly food-spend estimates (₹) by budget, diet and how often you eat out. Editable in the app. */
function foodBudget(prof) {
  const base = { low: 1500, moderate: 2200, high: 3000 }[prof.budget] || 2200, nonveg = prof.diet === "nonveg" ? 400 : prof.diet === "egg" || prof.diet === "eggOutside" ? 150 : 0;
  const lines = [{ id: "groceries", name: "Home groceries (protein, dairy, dal, grains, veg, fruit)", weekly: prof.cooking === "out" ? Math.round(base * 0.35) : base + nonveg }];
  if (prof.cooking === "out") lines.push({ id: "out", name: "Eating out (lunch + dinner)", weekly: { low: 2500, moderate: 3500, high: 5000 }[prof.budget] || 3500 });
  else if (prof.cooking === "mixed") lines.push({ id: "out", name: "Lunch outside (weekdays)", weekly: { low: 900, moderate: 1300, high: 1800 }[prof.budget] || 1300 });
  lines.push({ id: "treat", name: "Weekly treat meal", weekly: { low: 200, moderate: 350, high: 500 }[prof.budget] || 350 });
  return lines;
}

/** Budget rows for the supplements the person takes: only those where they entered a price. Nothing is pre-filled. */
function suppBudget(prof) {
  const info = id => (prof.customSupps || []).find(c => c.id === id) || (prof.suppInfo || {})[id] || {};
  const gymIds = typeof Gym !== "undefined" ? Gym.ITEMS.map(x => x.id).filter(id => !(prof.supps || []).includes(id) && Number(info(id).price) > 0) : [];
  const all = (prof.supps || []).concat(gymIds).map(id => { const s = Health.SUPPS.find(x => x.id === id) || (typeof Gym !== "undefined" && Gym.item(id)); return s && { id, name: s.name, take: s.dose || "" }; }).filter(Boolean)
    .concat((prof.customSupps || []).map(c => ({ id: c.id, name: c.name, take: c.slot })));
  return all.map(s => {
    const i = info(s.id), price = Number(i.price), qty = Number(i.qty) > 0 ? Number(i.qty) : 0, doses = Number(i.perDay) > 0 ? Number(i.perDay) : 1, per = i.per || (s.id === "vitd" ? "week" : "day"), perDay = per === "week" ? doses / 7 : doses;
    if (!(price > 0)) return null;
    return { id: s.id, name: s.name, product: i.brand || "", take: s.take || "", max: "", pack: "₹" + price, price, perPack: qty || 1, perMonth: qty ? perDay * 30 : 1, qty, perDay: doses, per, unit: i.unit || "", proof: "", optional: false, prescriptionOnly: false };
  }).filter(Boolean);
}

/** Puts each supplement on the right meal row (adding pre-gym / bedtime rows when needed). */
function placeSupplements(meals, prof, gymDay, wd) {
  const supps = (prof.supps || []).concat((prof.customSupps || []).map(c => c.id)), label = id => SUPP_LABEL[id] || ((prof.customSupps || []).find(c => c.id === id) || {}).name || id;
  const mine = id => ((prof.suppInfo || {})[id] || {}).slot;
  const slotOf = id => (Health.SUPPS.find(s => s.id === id) || {}).slot === "weekly" ? "weekly" : mine(id) || (Health.SUPPS.find(s => s.id === id) || (prof.customSupps || []).find(c => c.id === id) || {}).slot || "breakfast";
  const find = re => meals.find(m => re.test(m.meal));
  const late = prof.gymTime === "late";
  supps.forEach(id => {
    let slot = slotOf(id), row;
    if (slot === "weekly") { if (wd !== "Sun") return; slot = "dinner"; }
    if ((slot === "post" || slot === "pre") && !gymDay) { if (slot === "pre") return; slot = "dinner"; }
    if (slot === "breakfast") row = find(/Breakfast/);
    else if (slot === "lunch") row = find(/Lunch/);
    else if (slot === "dinner") row = find(/Dinner/);
    else if (slot === "post") row = find(/Post-gym|post-gym/);
    else if (slot === "pre") row = find(/Pre-gym/) || (() => { const r = { time: late ? "21:00" : prof.gymTime === "morning" ? "06:15" : "17:45", meal: "Pre-gym", desc: "500 ml water", kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, supp: "" }; meals.push(r); return r; })();
    else if (slot === "bed") row = find(/Bedtime/) || (() => { const r = { time: late ? "00:30" : "22:45", meal: "Bedtime", desc: "Lights out, screens off", kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, supp: "" }; meals.push(r); return r; })();
    row = row || meals[0];
    if (id === "whey" || id === "plant") return; // already part of the meal itself
    row.supp = row.supp ? `${row.supp} · ${label(id)}` : label(id);
  });
  meals.sort((a, b) => Logic.minutesOf(a.time) - Logic.minutesOf(b.time));
}

/** The plan object the rest of the app reads as PLAN[name]. */
function buildPlan(prof) {
  const t = Profile.targets(prof), mealProf = { ...prof, protein: proteinPowder(prof) };
  const meals = Nutrition.generateMealPlan(mealProf, t, FOODS), wk = Workouts.generateWorkouts(prof, window.EXDB || {});
  const days = {};
  WEEKDAYS.forEach(wd => {
    const gym = !!wk.workouts[wd], list = meals[wd].meals.map(m => ({ time: m.time, meal: m.meal, name: m.name, desc: m.desc, kcal: Math.round(m.kcal),
      protein: Math.round(m.protein), carbs: Math.round(m.carbs), fat: Math.round(m.fat), fiber: Math.round(m.fiber), supp: "", parts: m.parts, recipes: m.recipes,
      slotKind: m.slotKind, where: m.where, goalKcal: m.goalKcal, goalProtein: m.goalProtein, ...(m.fast ? { fast: true } : {}) }));
    placeSupplements(list, prof, gym, wd);
    days[wd] = { title: { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" }[wd], tag: gym ? wk.workouts[wd].title : "Rest", gym, meals: list };
  });
  return { name: prof.name, profile: prof, calc: t, bwStart: prof.weight, height: prof.height, goal: prof.targetWeight || prof.weight,
    targets: { kcal: t.kcal, kcalLo: t.kcalLo, kcalHi: t.kcalHi, protein: t.protein, proteinMin: t.proteinMin, carbs: t.carbs, fat: t.fat, fiber: t.fiber, steps: t.steps, water: t.water, sleep: t.sleep },
    advice: Profile.advice(prof), days, workouts: wk.workouts, split: wk.split, supplements: suppBudget(prof), food: foodBudget(prof) };
}
