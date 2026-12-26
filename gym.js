/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Gym supplements on the pre- and post-gym rows (scoops → macros) and what to eat before a session. No DOM.
 * Evidence: ISSN position stands on nutrient timing (2017), protein (2017), creatine (2017), caffeine (2021); ACSM/AND/DC sports nutrition (2016). */
(function (root) {
  const r1 = x => Math.round(x * 10) / 10;
  /** per = macros per gram of powder. food = counts as part of the meal (macros added to the row); otherwise it is a checklist item. */
  const ITEMS = [
    { id: "creatine", name: "Creatine monohydrate", slots: ["post", "pre"], g: 5, per: {}, food: false, ev: "3–5 g every day, any time. Consistency matters, timing does not (ISSN 2017)." },
    { id: "whey", name: "Whey protein", slots: ["post", "pre"], g: 30, per: { kcal: 4, protein: 0.8, carbs: 0.1, fat: 0.05 }, food: true, ev: "20–40 g protein after training helps muscle repair; total daily protein matters most (ISSN 2017)." },
    { id: "plant", name: "Plant protein (pea + rice)", slots: ["post", "pre"], g: 30, per: { kcal: 3.8, protein: 0.73, carbs: 0.1, fat: 0.07 }, food: true, ev: "Matches whey for muscle gain at about 25–30 g a serving, if total protein is enough." },
    { id: "bcaa", name: "BCAA", slots: ["pre", "post"], g: 7, per: { kcal: 3 }, food: true, ev: "Adds little if your protein is on target. A whey scoop or a protein meal does more (ISSN 2017)." },
    { id: "preworkout", name: "Pre-workout (caffeine)", slots: ["pre"], g: 10, per: { kcal: 1.5, carbs: 0.3 }, food: false, caf: 18, ev: "Caffeine 3–6 mg/kg about 60 min before can lift strength and endurance (ISSN 2021). Skip it within about 8 h of sleep." },
    { id: "citrulline", name: "Citrulline malate", slots: ["pre"], g: 6, per: { kcal: 0 }, food: false, ev: "6–8 g about an hour before. Evidence for lifting is mixed, so treat it as optional." },
  ];
  const item = id => ITEMS.find(x => x.id === id);
  /** A food picked for the slot (e.g. a pre-gym banana): { id: "meal", name, desc, kcal, protein, carbs, fat, fiber }. */
  const isMeal = e => !!e && e.id === "meal" && !!e.name;
  const known = e => !!e && (isMeal(e) || (!!item(e.id) && num(e.n) > 0));
  const forSlot = slot => ITEMS.filter(x => x.slots.includes(slot));
  const MACROS = ["kcal", "protein", "carbs", "fat", "fiber"];
  const num = v => (Number(v) > 0 ? Number(v) : 0);
  /** info = the person's saved product for this powder ({ protein: g per serving, serve: g per scoop }), from the label. */
  const scoopG = (it, e, info) => num(e.g) || num(info && info.serve) || it.g;
  const scoopText = (e, info) => { const it = item(e.id), n = num(e.n), g = scoopG(it, e, info); return `${n === 1 ? "1 scoop" : n + " scoops"} (${Math.round(n * g * 10) / 10} g)`; };
  const label = (e, info) => (isMeal(e) ? e.name : `${item(e.id).name.replace(/ \(.*\)$/, "")} ${scoopText(e, info)}`);
  /** Protein in one scoop of the saved product, or 0 when the label values are not saved. Only protein powders carry this. */
  const labelProtein = (it, info) => (it.per.protein && num(info && info.protein) > 0 ? num(info.protein) : 0);
  /** What one entry adds: macros for the row, and the caffeine in it. A saved label protein rescales the powder's other macros with it. */
  function macrosOf(e, info) {
    if (isMeal(e)) { const o = {}; MACROS.forEach(k => { o[k] = num(e[k]); }); o.caffeine = 0; return o; }
    const it = item(e.id), grams = num(e.n) * scoopG(it, e, info), out = {}, lp = labelProtein(it, info);
    const scale = lp ? lp / (num(info.serve) || it.g) / it.per.protein : 1;
    MACROS.forEach(k => { out[k] = (it.per[k] || 0) * grams * (k === "fiber" ? 1 : scale); });
    out.caffeine = Math.round((it.caf || 0) * grams);
    return out;
  }
  /** The meal row with a slot's scoops added: food-like items join the macros and description, the rest go to the supplement checklist. */
  function applyStack(m, list, infos) {
    const es = (list || []).filter(known);
    if (!es.length) return m;
    const add = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }, food = [], supp = [];
    es.forEach(e => { const inf = infos && infos[e.id], x = macrosOf(e, inf); MACROS.forEach(k => { add[k] += x[k]; }); (isMeal(e) || item(e.id).food ? food : supp).push(label(e, inf)); });
    const ids = es.map(e => e.id);
    const old = String(m.supp || "").split(" · ").filter(s => s && !(ids.includes("creatine") && /creatine/i.test(s)));
    const out = { ...m, supp: old.concat(supp).join(" · "), gymStack: true };
    MACROS.forEach(k => { out[k] = k === "kcal" ? Math.round((m[k] || 0) + add[k]) : r1((m[k] || 0) + add[k]); });
    if (food.length) out.desc = `${m.desc && !/^500 ml water$/.test(m.desc) ? m.desc + " + " : ""}${food.join(" + ")}`;
    return out;
  }
  const caffeineMg = list => (list || []).reduce((a, e) => a + (known(e) ? macrosOf(e).caffeine : 0), 0);
  const POWDERS = ["whey", "plant"];

  /** Timing and evidence for the supplements people pick in setup (the ones the gym catalogue above does not cover). */
  const SUPP_NOTES = {
    multi: "With a meal that has some fat, so vitamins A, D, E and K absorb. Mostly insurance in a calorie deficit; little extra benefit if your diet is varied (NIH ODS).",
    vitd: "Fat-soluble, so take it with your biggest meal. A weekly 60,000 IU dose is taken on one day, not daily. Dose by blood test (NIH ODS; Endocrine Society 2011).",
    b12: "Time of day does not matter, so tie it to breakfast. 500–1,000 mcg by mouth corrects low B12, even when absorption is a little reduced (NIH ODS; Cochrane 2018).",
    omega: "Take with a meal that has some fat, which raises absorption versus an empty stomach. About 1 g EPA+DHA a day is the usual dose (NIH ODS).",
    algae: "Take with a meal that has some fat. 400–600 mg DHA from algae matches the omega-3 you would get from fish (NIH ODS).",
    magnesium: "200–350 mg at bedtime. Benefit for sleep is modest and mostly seen where intake is low. Above 350 mg a day from supplements can loosen the stomach (NIH ODS).",
    iron: "Only on a doctor's advice. Keep it 2 h away from tea, coffee and calcium, and take it with a vitamin C food. Too much iron is harmful (NIH ODS).",
    folate: "400 mcg daily, started at least a month before trying for a baby. Time of day does not matter (CDC).",
    calcium: "No more than about 500 mg at a time, and not with iron. Calcium carbonate needs a meal to absorb (NIH ODS).",
    shilajit: "Optional, small studies only. Check uric acid first and buy only lab-tested, purified resin.",
    ashwagandha: "300–600 mg a day. Small trials show less stress and better sleep in 8 weeks, so take it with dinner. Stop and see a doctor if you have thyroid or liver problems or are pregnant.",
    electrolytes: "Only worth it in long or very sweaty sessions. Sip during training; ordinary sessions need just water (ACSM 2016).",
  };
  /** Safety notes shown before a supplement is added. Not medical advice; each points to a test or a doctor where that matters. */
  const SUPP_CAUTION = {
    vitd: "Vitamin D3 60,000 IU is a prescription-strength dose. Get a 25-OH vitamin D blood test first and follow your doctor's dose and course. Too much can raise blood calcium and harm the kidneys (NIH ODS).",
    iron: "Take iron only if a blood test (ferritin) shows you are low. Extra iron you do not need is harmful.",
    ashwagandha: "Skip it if you are pregnant or breastfeeding, or have thyroid, liver or autoimmune conditions, unless your doctor agrees. Limit courses to about 8 weeks.",
    shilajit: "Check uric acid first, since it can raise it. Use only purified, lab-tested resin. Avoid with gout, iron overload or pregnancy.",
    omega: "Check with your doctor first if you take blood thinners or have a surgery coming up.",
    algae: "Check with your doctor first if you take blood thinners or have a surgery coming up.",
    magnesium: "Check with your doctor first if you have kidney disease or take antibiotics, bisphosphonates or diuretics.",
    calcium: "Take only if your doctor advises it. Too much calcium from pills can cause kidney stones (NIH ODS).",
    b12: "If your level is low, confirm it with a test and recheck after about 3 months.",
  };
  /** Supplements worth considering for this person, strongest evidence first, at most 3. prof = wizard profile; skip = ids they dismissed. Nothing is suggested in pregnancy or breastfeeding. */
  function suggestSupps(prof, skip, ctx) {
    const p = prof || {}, has = new Set((p.supps || []).concat((p.customSupps || []).map(c => c.id)).concat(skip || [])), out = [];
    const fishOil = (p.supps || []).includes("omega"), algae = (p.supps || []).includes("algae");
    if (fishOil || algae) { has.add("omega"); has.add("algae"); }
    if (p.pregnant || p.breastfeeding || p.planningPregnancy) return out;
    const cond = p.conditions || [], kidney = cond.includes("kidney") || cond.includes("liver"), veg = ["veg", "egg", "eggOutside", "vegan"].includes(p.diet), vegan = p.diet === "vegan";
    const add = (id, pri, why) => { if (!has.has(id)) out.push({ id, pri, why }); };
    if (veg) add("b12", vegan ? 0 : 1, vegan ? "Plant foods have almost no B12, so most vegans run low. Low B12 causes tiredness and nerve problems (NIH ODS)." : "Vegetarians are often low in B12 even with dairy and eggs. Worth a test, and a small daily dose if borderline (NIH ODS).");
    if (fishOil && !algae && ctx && ctx.fastDay && !(skip || []).includes("algae")) out.push({ id: "algae", pri: 1, why: "Fish oil is not vegetarian, so on a fasting day algae omega-3 is the swap. It gives the same DHA (NIH ODS)." });
    if (veg) add("algae", vegan ? 1 : 2, "Without fish you get almost no EPA/DHA omega-3. Algae oil gives the same DHA (NIH ODS).");
    if (!kidney) add("creatine", 2, `The best-proven supplement for strength and lean mass, 3–5 g a day${veg ? "; vegetarians tend to gain more because food gives them little creatine" : ""} (ISSN 2017).`);
    add("vitd", 2, "Low vitamin D is common in Indian adults who work indoors. Test first, then dose by the result (NIH ODS).");
    if (p.goal === "lose" || p.goal === "recomp") add("multi", 3, "In a calorie deficit it is harder to cover every vitamin. A multivitamin is cheap insurance, not a fix for poor food (NIH ODS).");
    if (p.gymTime === "late" && !kidney) add("magnesium", 3, "Late training can push sleep later. 200–350 mg at bedtime may help sleep quality, mainly if your intake is low (NIH ODS).");
    return out.sort((a, b) => a.pri - b.pri).slice(0, 3);
  }
  const suppCaution = id => SUPP_CAUTION[id] || "";
  const suppNote = id => SUPP_NOTES[id] || "Take at the time you chose. Check the label and ask your doctor if you are unsure.";
  /** Supplements that fight each other when taken in the same slot. items = [{ id, slot }]; returns warning texts. */
  function suppClash(items) {
    const at = {}; (items || []).forEach(x => { (at[x.slot] = at[x.slot] || []).push(x.id); });
    const out = [];
    Object.keys(at).forEach(s => {
      const ids = at[s];
      if (ids.includes("iron") && ids.includes("calcium")) out.push("Iron and calcium compete for absorption. Move one to a different meal.");
      if (ids.includes("iron") && ids.includes("multi")) out.push("A multivitamin's calcium and zinc can block iron. Take them at different meals.");
    });
    return out;
  }
  /** Row indexes in a gym day's meals: the row just before training, the pre-gym snack (food), and the post-gym row. -1 when absent. */
  function rows(meals) {
    const ok = (m, re) => m && !m.hidden && re.test(m.meal), find = re => meals.findIndex(m => ok(m, re));
    let pre = meals.findIndex(m => ok(m, /^Pre-gym$/)); if (pre < 0) pre = meals.findIndex(m => ok(m, /^Pre-gym/) && !/snack/i.test(m.meal));
    let post = find(/^Post-gym/); if (post < 0) post = find(/post-gym/i);
    return { pre, snack: find(/^Pre-gym snack/), post };
  }
  /** Warning for caffeine: late sessions (sleep), and a daily ceiling. */
  function caffeineNote(list, startMin) {
    const mg = caffeineMg(list);
    if (!mg) return "";
    if (startMin != null && (startMin >= 17 * 60 || startMin < 5 * 60)) return `About ${mg} mg caffeine this late can cost you sleep. Caffeine lingers about 5–6 hours, so keep it to 8 h before bed or choose a stim-free option like citrulline.`;
    return mg > 400 ? `${mg} mg is above the 400 mg a day that research treats as the safe ceiling.` : "";
  }

  const restSec = s => { const m = String(s || "").match(/(\d+(?:\.\d+)?)/); return m ? Number(m[1]) * (/min/.test(s) ? 60 : 1) : 90; };
  const LOWER = /squat|lunge|deadlift|leg|hip thrust|rdl|glute|calf|step-up/i;
  /** Rough length and leg share of a session from its exercises. */
  function sessionLoad(exercises) {
    const ex = (exercises || []).filter(e => e && e.name);
    const sets = ex.reduce((a, e) => a + (Number(e.n) || 3), 0), secs = ex.reduce((a, e) => a + (Number(e.n) || 3) * (40 + restSec(e.rest)), 0);
    return { sets, minutes: Math.max(30, Math.round(8 + secs / 60)), lowerShare: ex.length ? ex.filter(e => LOWER.test(e.name)).length / ex.length : 0 };
  }
  const QUICK = /^(banana|dates|apple|orange|papaya|mango|watermelon|pineapple|orange juice|idli|poha|white bread|whole-wheat|oats in water|raisins|honey)/i;
  /** What to eat before training. gapMin = minutes between the meal and the first set. */
  function preTarget({ weight, minutes, lowerShare, gapMin }) {
    const near = gapMin <= 45, mid = gapMin <= 100;
    let c = near ? [15, 30] : mid ? [30, 50] : [40, 60];
    if ((minutes || 0) >= 75 || (lowerShare || 0) >= 0.5) c = c.map(x => Math.round(x * 1.25 / 5) * 5);
    if (weight) c = [Math.min(c[0], Math.round(weight * 0.6)), Math.min(c[1], Math.round(weight * 1))];
    const heavy = (minutes || 0) >= 75 || (lowerShare || 0) >= 0.5;
    const why = [`Carbs top up glycogen and keep blood sugar steady${heavy ? " in a long or leg-heavy session" : " through the session"}.`,
      near ? "With under an hour to go, keep it small, simple and low in fat and fibre so it does not sit heavy." : "Fat and fibre slow digestion, so keep them low in the hour or two before training.",
      "Protein before lifting is optional if you eat within 2 h after (ISSN nutrient timing 2017; ACSM 2016)."];
    return { carbs: c, protein: near ? [0, 15] : [10, 25], fatMax: near ? 5 : 10, fiberMax: near ? 4 : 6, prefer: gapMin <= 75 ? QUICK : null, why };
  }
  /** Rank candidates (each { carbs, protein, fat, fiber, kcal }) by fit to a pre-gym target; lower score is better. */
  function rankPre(cands, t, goalKcal, kcalCap) {
    const out = cands.filter(c => !kcalCap || c.kcal <= kcalCap).map(c => {
      const carbs = c.carbs || 0, p = c.protein || 0, fat = c.fat || 0, fib = c.fiber || 0;
      const miss = carbs < t.carbs[0] ? t.carbs[0] - carbs : carbs > t.carbs[1] ? carbs - t.carbs[1] : 0;
      const score = miss / 8 + Math.max(0, p - t.protein[1]) / 10 + Math.max(0, t.protein[0] - p) / 25 + Math.max(0, fat - t.fatMax) / 4 + Math.max(0, fib - t.fiberMax) / 3 + (goalKcal ? Math.abs(c.kcal - goalKcal) / goalKcal * 0.6 : 0) - (t.prefer && t.prefer.test(c.name || "") ? 0.7 : 0);
      const tags = [`${Math.round(carbs)} g carbs`, fat <= t.fatMax ? "low fat" : null, fib <= t.fiberMax ? "easy on the gut" : null, p >= 10 ? `${Math.round(p)} g protein` : null].filter(Boolean);
      return { c, score: Math.round(score * 100) / 100, tags, fits: miss <= 4 && fat <= t.fatMax + 4 };
    });
    return out.sort((a, b) => a.score - b.score);
  }

  const api = { suggestSupps, SUPP_CAUTION, suppCaution, POWDERS, SUPP_NOTES, suppNote, suppClash, labelProtein, ITEMS, item, isMeal, rows, forSlot, macrosOf, applyStack, label, scoopText, caffeineMg, caffeineNote, sessionLoad, preTarget, rankPre };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Gym = api;
})(typeof window !== "undefined" ? window : globalThis);
