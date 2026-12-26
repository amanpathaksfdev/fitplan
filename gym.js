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
  const scoopText = e => { const it = item(e.id), n = num(e.n), g = num(e.g) || it.g; return `${n === 1 ? "1 scoop" : n + " scoops"} (${Math.round(n * g * 10) / 10} g)`; };
  const label = e => (isMeal(e) ? e.name : `${item(e.id).name.replace(/ \(.*\)$/, "")} ${scoopText(e)}`);
  /** What one entry adds: macros for the row, and the caffeine in it. */
  function macrosOf(e) {
    if (isMeal(e)) { const o = {}; MACROS.forEach(k => { o[k] = num(e[k]); }); o.caffeine = 0; return o; }
    const it = item(e.id), grams = num(e.n) * (num(e.g) || it.g), out = {};
    MACROS.forEach(k => { out[k] = (it.per[k] || 0) * grams; });
    out.caffeine = Math.round((it.caf || 0) * grams);
    return out;
  }
  /** The meal row with a slot's scoops added: food-like items join the macros and description, the rest go to the supplement checklist. */
  function applyStack(m, list) {
    const es = (list || []).filter(known);
    if (!es.length) return m;
    const add = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }, food = [], supp = [];
    es.forEach(e => { const x = macrosOf(e); MACROS.forEach(k => { add[k] += x[k]; }); (isMeal(e) || item(e.id).food ? food : supp).push(label(e)); });
    const ids = es.map(e => e.id);
    const old = String(m.supp || "").split(" · ").filter(s => s && !(ids.includes("creatine") && /creatine/i.test(s)));
    const out = { ...m, supp: old.concat(supp).join(" · "), gymStack: true };
    MACROS.forEach(k => { out[k] = k === "kcal" ? Math.round((m[k] || 0) + add[k]) : r1((m[k] || 0) + add[k]); });
    if (food.length) out.desc = `${m.desc && !/^500 ml water$/.test(m.desc) ? m.desc + " + " : ""}${food.join(" + ")}`;
    return out;
  }
  const caffeineMg = list => (list || []).reduce((a, e) => a + (known(e) ? macrosOf(e).caffeine : 0), 0);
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

  const api = { ITEMS, item, isMeal, rows, forSlot, macrosOf, applyStack, label, scoopText, caffeineMg, caffeineNote, sessionLoad, preTarget, rankPre };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Gym = api;
})(typeof window !== "undefined" ? window : globalThis);
