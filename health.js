/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Health engine: baseline blood tests (interpretation) and an advisory supplement guide. No DOM. Not medical advice. */
(function (root) {
  // ---------- baseline tests ----------
  // ranges(p) → [[upper bound (exclusive), level, label], …] checked in order; the last entry catches everything above.
  const TESTS = [
    { id: "vitd", name: "Vitamin D (25-OH)", unit: "ng/mL", why: "Very common deficiency in India; bones, immunity, mood.", months: 3,
      ranges: () => [[20, "bad", "Deficient"], [30, "warn", "Insufficient"], [100, "good", "Normal"], [Infinity, "bad", "Too high: stop vitamin D and see your doctor"]] },
    { id: "b12", name: "Vitamin B12", unit: "pg/mL", why: "Low in many vegetarians; energy and nerves.", months: 6,
      ranges: () => [[200, "bad", "Deficient"], [300, "warn", "Borderline"], [Infinity, "good", "Normal"]] },
    { id: "ferritin", name: "Ferritin (iron stores)", unit: "ng/mL", why: "Iron stores. Low levels cause fatigue and are common in women.", months: 6,
      ranges: () => [[15, "bad", "Low (iron deficiency)"], [30, "warn", "Low-normal"], [300, "good", "Normal"], [Infinity, "warn", "High: discuss with your doctor"]] },
    { id: "hb", name: "Haemoglobin", unit: "g/dL", why: "Screens for anaemia.", months: 6,
      ranges: p => (p.sex === "female" ? [[12, "bad", "Low (anaemia)"], [16, "good", "Normal"], [Infinity, "warn", "High"]] : [[13, "bad", "Low (anaemia)"], [17.5, "good", "Normal"], [Infinity, "warn", "High"]]) },
    { id: "hba1c", name: "HbA1c", unit: "%", why: "3-month average blood sugar.", months: 6,
      ranges: () => [[5.7, "good", "Normal"], [6.5, "warn", "Prediabetes range"], [Infinity, "bad", "Diabetes range: see your doctor"]] },
    { id: "tsh", name: "TSH (thyroid)", unit: "mIU/L", why: "Thyroid function affects energy and weight.", months: 12,
      ranges: () => [[0.4, "warn", "Low: possible overactive thyroid"], [4.5, "good", "Normal"], [Infinity, "warn", "High: possible underactive thyroid"]] },
    { id: "ldl", name: "LDL cholesterol", unit: "mg/dL", why: "Heart risk marker.", months: 12,
      ranges: () => [[100, "good", "Optimal"], [130, "good", "Near optimal"], [160, "warn", "Borderline high"], [Infinity, "bad", "High"]] },
    { id: "tg", name: "Triglycerides", unit: "mg/dL", why: "Rises with sugar, refined carbs and alcohol.", months: 12,
      ranges: () => [[150, "good", "Normal"], [200, "warn", "Borderline"], [Infinity, "bad", "High"]] },
    { id: "creatinine", name: "Creatinine (kidney)", unit: "mg/dL", why: "Kidney screen. Creatine supplements raise it slightly without harm.", months: 12,
      ranges: p => (p.sex === "female" ? [[0.5, "warn", "Low"], [1.1, "good", "Normal"], [Infinity, "warn", "High: tell your doctor if you take creatine"]] : [[0.7, "warn", "Low"], [1.3, "good", "Normal"], [Infinity, "warn", "High: tell your doctor if you take creatine"]]) },
    { id: "alt", name: "ALT / SGPT (liver)", unit: "U/L", why: "Liver screen before herbal supplements.", months: 12,
      ranges: () => [[41, "good", "Normal"], [Infinity, "warn", "High: avoid herbal supplements and ask your doctor"]] },
    { id: "testo", name: "Testosterone (total)", unit: "ng/dL", why: "Take it at 7–10 am, fasting. Low levels sap energy, libido and muscle gain; high levels in women can signal PCOS. If your report is in ng/mL, multiply by 100.", months: 12,
      ranges: p => (p.sex === "female" ? [[15, "warn", "Low"], [70, "good", "Normal"], [Infinity, "warn", "High: often seen with PCOS, so see your doctor"]]
        : [[264, "bad", "Low: repeat a morning test and see a doctor (endocrinologist)"], [916, "good", "Normal"], [Infinity, "warn", "High: discuss with your doctor"]]) },
    // ---------- complete blood count (CBC) and other routine panels ----------
    { id: "rbc", name: "RBC count", unit: "million/µL", why: "Red cells. Low points to anaemia; high can mean dehydration.", months: 12,
      ranges: p => (p.sex === "female" ? [[3.8, "warn", "Low"], [4.8, "good", "Normal"], [Infinity, "warn", "High"]] : [[4.5, "warn", "Low"], [5.5, "good", "Normal"], [Infinity, "warn", "High"]]) },
    { id: "wbc", name: "WBC / TLC (white cells)", unit: "×10³/µL", why: "Infection and immunity. If your report says 7,200 /cumm, enter 7200 or 7.2.", months: 12, norm: v => (v > 300 ? v / 1000 : v),
      ranges: () => [[4, "warn", "Low"], [11, "good", "Normal"], [Infinity, "warn", "High: often an infection, so ask your doctor"]] },
    { id: "plt", name: "Platelets", unit: "×10³/µL", why: "Clotting. Enter 250, 2.5 (lakh) or 250000.", months: 12, norm: v => (v > 5000 ? v / 1000 : v < 20 ? v * 100 : v),
      ranges: () => [[150, "warn", "Low"], [410, "good", "Normal"], [Infinity, "warn", "High"]] },
    { id: "hct", name: "Haematocrit (PCV)", unit: "%", why: "Share of blood made of red cells.", months: 12,
      ranges: p => (p.sex === "female" ? [[36, "warn", "Low"], [46, "good", "Normal"], [Infinity, "warn", "High"]] : [[40, "warn", "Low"], [50, "good", "Normal"], [Infinity, "warn", "High"]]) },
    { id: "mcv", name: "MCV", unit: "fL", why: "Red-cell size: small often means low iron, large can mean low B12 or folate.", months: 12,
      ranges: () => [[83, "warn", "Low (small cells: check iron)"], [101, "good", "Normal"], [Infinity, "warn", "High (large cells: check B12/folate)"]] },
    { id: "mch", name: "MCH", unit: "pg", why: "Haemoglobin per red cell.", months: 12, ranges: () => [[27, "warn", "Low"], [32, "good", "Normal"], [Infinity, "warn", "High"]] },
    { id: "mchc", name: "MCHC", unit: "g/dL", why: "Haemoglobin concentration in red cells.", months: 12, ranges: () => [[31.5, "warn", "Low"], [34.5, "good", "Normal"], [Infinity, "warn", "High"]] },
    { id: "rdw", name: "RDW", unit: "%", why: "Variation in red-cell size; rises early in iron or B12 deficiency.", months: 12, ranges: () => [[11.6, "good", "Normal"], [14.5, "good", "Normal"], [Infinity, "warn", "High"]] },
    { id: "neut", name: "Neutrophils", unit: "%", why: "White-cell type that fights bacteria.", months: 12, ranges: () => [[40, "warn", "Low"], [80, "good", "Normal"], [Infinity, "warn", "High"]] },
    { id: "lymph", name: "Lymphocytes", unit: "%", why: "White-cell type that fights viruses.", months: 12, ranges: () => [[20, "warn", "Low"], [40, "good", "Normal"], [Infinity, "warn", "High"]] },
    { id: "eos", name: "Eosinophils", unit: "%", why: "Raised with allergies or worms.", months: 12, ranges: () => [[1, "good", "Normal"], [6, "good", "Normal"], [Infinity, "warn", "High: allergy or worms, so ask your doctor"]] },
    { id: "esr", name: "ESR", unit: "mm/hr", why: "General inflammation marker.", months: 12,
      ranges: p => (p.sex === "female" ? [[20, "good", "Normal"], [Infinity, "warn", "High"]] : [[15, "good", "Normal"], [Infinity, "warn", "High"]]) },
    { id: "fbs", name: "Fasting blood sugar", unit: "mg/dL", why: "Sugar after an 8–10 hour fast.", months: 6,
      ranges: () => [[70, "warn", "Low"], [100, "good", "Normal"], [126, "warn", "Prediabetes range"], [Infinity, "bad", "Diabetes range: see your doctor"]] },
    { id: "tc", name: "Total cholesterol", unit: "mg/dL", why: "Overall cholesterol.", months: 12, ranges: () => [[200, "good", "Desirable"], [240, "warn", "Borderline high"], [Infinity, "bad", "High"]] },
    { id: "hdl", name: "HDL (good) cholesterol", unit: "mg/dL", why: "Higher is better; exercise raises it.", months: 12,
      ranges: p => (p.sex === "female" ? [[50, "warn", "Low"], [60, "good", "Normal"], [Infinity, "good", "Protective"]] : [[40, "warn", "Low"], [60, "good", "Normal"], [Infinity, "good", "Protective"]]) },
    { id: "ast", name: "AST / SGOT (liver)", unit: "U/L", why: "Liver and muscle enzyme; heavy training can raise it a little.", months: 12,
      ranges: () => [[40, "good", "Normal"], [Infinity, "warn", "High: retest after 3 rest days, and see a doctor if still high"]] },
    { id: "uric", name: "Uric acid", unit: "mg/dL", why: "Check before shilajit; high levels cause gout.", months: 12,
      ranges: p => (p.sex === "female" ? [[6, "good", "Normal"], [Infinity, "warn", "High"]] : [[7, "good", "Normal"], [Infinity, "warn", "High"]]) },
  ];
  function interpret(id, value, p) {
    const t = TESTS.find(x => x.id === id);
    if (!t || value == null || value === "" || isNaN(value)) return null;
    const v = t.norm ? t.norm(Number(value)) : Number(value), [, level, label] = t.ranges(p || {}).find(([max]) => v < max);
    return { level, label, value: Math.round(v * 100) / 100 };
  }

  // ---------- supplements ----------
  // brands: budget → [product, pack, price ₹, units per pack, units per month at the default dose]
  const SUPPS = [
    { id: "whey", name: "Whey protein", tier: 1, slot: "post", dose: "1 scoop (25–30 g) after training",
      brands: { low: ["AS-IT-IS ONE Whey Concentrate", "2 kg", 5496, 57, 30], moderate: ["MuscleBlaze Biozyme Performance Whey", "2 kg", 7599, 56, 30], high: ["Avvatar Whey Protein", "2 kg", 8049, 57, 30] },
      why: "The easiest way to reach your protein target. Choose one that passed independent tests (Trustified)." },
    { id: "plant", name: "Plant protein (pea + rice)", tier: 1, slot: "post", dose: "1 scoop (25–30 g) after training",
      brands: { low: ["Lab-tested pea + rice protein", "1 kg", 2500, 33, 30], moderate: ["Lab-tested pea + rice protein", "1 kg", 2500, 33, 30], high: ["Lab-tested pea + rice protein", "1 kg", 3200, 33, 30] },
      why: "A vegan alternative to whey. Check for a third-party heavy-metal test." },
    { id: "creatine", name: "Creatine monohydrate", tier: 1, slot: "post", dose: "3–5 g daily (any time, every day)",
      brands: { low: ["Wellcore Micronised Creatine", "250 g", 1188, 83, 30], moderate: ["Wellcore Micronised Creatine", "250 g", 1188, 83, 30], high: ["Wellcore Micronised Creatine", "250 g", 1188, 83, 45] },
      why: "The best-proven supplement for strength and muscle. Vegetarians often benefit most." },
    { id: "vitd", name: "Vitamin D3", tier: 1, slot: "weekly", test: "vitd", dose: "Depends on your test: 60,000 IU weekly × 8 if low (doctor), or 1,000–2,000 IU daily",
      brands: { low: ["Uprise-D3 60K (Rx)", "12 softgels", 381, 12, 4.3], moderate: ["Uprise-D3 60K (Rx)", "12 softgels", 381, 12, 4.3], high: ["Uprise-D3 60K (Rx)", "12 softgels", 381, 12, 4.3] },
      why: "Most Indian office workers are low. Test first so you know the right dose." },
    { id: "b12", name: "Vitamin B12 (methylcobalamin)", tier: 2, slot: "breakfast", test: "b12", dose: "500–1,500 mcg daily if low or borderline",
      brands: { low: ["Pure Nutrition B12 1500 mcg", "60 tablets", 343, 60, 30], moderate: ["Pure Nutrition B12 1500 mcg", "60 tablets", 343, 60, 30], high: ["Carbamide Forte B12 1500 mcg", "90 tablets", 860, 90, 30] },
      why: "Plant foods have almost no B12, so vegetarians and vegans are often low." },
    { id: "omega", name: "Omega-3 (fish oil)", tier: 2, slot: "lunch", dose: "~1,000 mg EPA+DHA daily with a meal",
      brands: { low: ["GNC Triple Strength Fish Oil", "60 softgels", 999, 60, 30], moderate: ["TrueBasics Omega-3 Triple Strength", "90 softgels", 1260, 90, 30], high: ["Nordic Naturals Ultimate Omega", "110 softgels", 5999, 110, 60] },
      why: "Heart and joint health, useful if you eat fish less than twice a week." },
    { id: "algae", name: "Omega-3 (algae, vegetarian)", tier: 2, slot: "lunch", dose: "400–600 mg DHA daily with a meal",
      brands: { low: ["Inlife Algal Oil DHA", "60 capsules", 1279, 60, 60], moderate: ["Inlife Algal Oil DHA", "60 capsules", 1279, 60, 60], high: ["Inlife Algal Oil DHA", "60 capsules", 1279, 60, 60] },
      why: "The vegetarian source of the omega-3 that fish provides." },
    { id: "multi", name: "Multivitamin", tier: 2, slot: "breakfast", dose: "As per the label, with breakfast",
      brands: { low: ["Centrum (men / women)", "50 tablets", 540, 50, 30], moderate: ["HK Vitals Multivitamin", "60 tablets", 735, 60, 30], high: ["Life Extension Two-Per-Day", "120 capsules", 3075, 120, 60] },
      why: "Cheap insurance while you're in a calorie deficit. Not a replacement for food." },
    { id: "magnesium", name: "Magnesium glycinate", tier: 2, slot: "bed", dose: "200–350 mg elemental at bedtime",
      brands: { low: ["Inlife Magnesium Glycinate", "60 tablets", 503, 60, 60], moderate: ["Inlife Magnesium Glycinate", "60 tablets", 503, 60, 60], high: ["Inlife Magnesium Glycinate", "60 tablets", 503, 60, 60] },
      why: "Helps sleep quality and cramps, especially with late training." },
    { id: "iron", name: "Iron", tier: 2, slot: "breakfast", test: "ferritin", dose: "Only as your doctor prescribes", rx: true, brands: {},
      why: "Women often have low iron stores. Never take it without a test, because too much iron is harmful." },
    { id: "folate", name: "Folic acid", tier: 2, slot: "breakfast", dose: "400 mcg daily if planning a pregnancy (doctor-advised)", rx: true, brands: {},
      why: "Recommended before and in early pregnancy." },
    { id: "calcium", name: "Calcium", tier: 3, slot: "dinner", dose: "Only if your diet is low in dairy (doctor-advised)", rx: true, brands: {},
      why: "Vegans and people who avoid dairy may fall short." },
    { id: "citrulline", name: "Citrulline malate", tier: 3, slot: "pre", dose: "6–8 g, 45 min before training",
      brands: { low: ["AS-IT-IS ATOM L-Citrulline", "250 g", 699, 125, 78], moderate: ["AS-IT-IS ATOM L-Citrulline", "250 g", 699, 125, 78], high: ["AS-IT-IS ATOM L-Citrulline", "250 g", 699, 125, 78] },
      why: "A stimulant-free pre-workout. Small benefit, safe for late sessions." },
    { id: "shilajit", name: "Shilajit (purified)", tier: 3, slot: "breakfast", dose: "250–500 mg daily, 8–12 weeks",
      brands: { low: ["Kapiva Himalayan Shilajit Resin", "20 g", 999, 80, 30], moderate: ["Kapiva Himalayan Shilajit Resin", "20 g", 999, 80, 30], high: ["Kapiva Himalayan Shilajit Resin", "20 g", 999, 80, 30] },
      why: "Optional, with small studies only. Buy only lab-tested resin with a heavy-metal report." },
    { id: "ashwagandha", name: "Ashwagandha (KSM-66)", tier: 3, slot: "dinner", dose: "300–600 mg daily; 8 weeks on, 3 off",
      brands: { low: ["Inlife Ashwagandha KSM-66", "60 capsules", 755, 60, 30], moderate: ["Inlife Ashwagandha KSM-66", "60 capsules", 755, 60, 30], high: ["Inlife Ashwagandha KSM-66", "60 capsules", 755, 60, 30] },
      why: "Optional. May help stress and sleep." },
    { id: "electrolytes", name: "Electrolytes (ORS)", tier: 3, slot: "pre", dose: "1 sachet on hot, sweaty days",
      brands: { low: ["Electral ORS", "1 sachet", 19, 1, 8], moderate: ["Electral ORS", "1 sachet", 19, 1, 8], high: ["Electral ORS", "1 sachet", 19, 1, 8] },
      why: "Replaces salts lost in sweat during Indian summers." },
  ];
  const CONTRA = {
    creatine: ["kidney"], shilajit: ["heart", "bp", "liver", "kidney"], ashwagandha: ["thyroid", "liver"], citrulline: [], iron: [],
  };

  /**
   * Advisory suggestions: [{ id, status: recommended | consider | test-first | avoid | doctor, reason }].
   * Everything stays advisory; tests improve the advice.
   */
  function suggest(p, t, tests) {
    const has = c => (p.conditions || []).includes(c), out = [], add = (id, status, reason) => out.push({ id, status, reason });
    const pregnant = p.sex === "female" && (p.pregnant || p.breastfeeding), plantOnly = p.diet === "vegan", noFish = p.diet !== "nonveg";
    const val = id => (tests && tests[id] && tests[id].value !== "" ? Number(tests[id].value) : null);
    if (pregnant) {
      add("folate", "doctor", "Pregnancy / breastfeeding: take only what your gynaecologist prescribes (folic acid, iron, calcium, D3).");
      SUPPS.filter(s => !["folate"].includes(s.id)).forEach(s => add(s.id, "avoid", "Not suggested during pregnancy or breastfeeding unless your doctor advises it."));
      return out;
    }
    const proteinHard = (t.protein / p.weight >= 1.6 && p.diet !== "nonveg") || p.cooking === "out" || t.protein >= 150;
    add(plantOnly ? "plant" : "whey", proteinHard ? "recommended" : "consider", proteinHard ? `Hitting ${t.protein} g protein from food alone is hard on your diet. One scoop covers about 25 g.` : "Useful on busy days when meals fall short on protein.");
    if (has("kidney")) add("creatine", "avoid", "Kidney disease: avoid creatine unless your nephrologist approves.");
    else add("creatine", (p.gymDays || []).length >= 2 ? "recommended" : "consider", "Strength and muscle gains with almost no downside at 3–5 g a day. Drink enough water.");
    const d = val("vitd");
    add("vitd", d == null ? "test-first" : d < 30 ? "recommended" : "consider",
      d == null ? "Get a 25-OH vitamin D test first. The dose depends on your result." : d < 20 ? `Your level (${d}) is deficient: 60K weekly for 8 weeks, then monthly, as your doctor advises.` : d < 30 ? `Your level (${d}) is insufficient: 60K weekly for 4–6 weeks or 2,000 IU daily.` : `Your level (${d}) is fine: optional maintenance of 1,000 IU daily or 60K monthly.`);
    const b = val("b12");
    if (p.diet !== "nonveg" || b != null) add("b12", b == null ? "test-first" : b < 300 ? "recommended" : "consider",
      b == null ? "Vegetarians are often low in B12. Test before starting." : b < 200 ? `Deficient (${b}): see your doctor, who may give injections or high-dose tablets.` : b < 300 ? `Borderline (${b}): 500–1,500 mcg daily, then retest in 3 months.` : `Normal (${b}): a multivitamin is usually enough.`);
    add(noFish ? "algae" : "omega", "consider", noFish ? "You don't eat fish, so algae oil is the vegetarian omega-3 source." : "Take it if you eat fish less than twice a week.");
    add("multi", t.goal === "lose" ? "consider" : "consider", "Optional insurance, more useful during a calorie deficit.");
    add("magnesium", p.gymTime === "late" ? "consider" : "consider", p.gymTime === "late" ? "Late training: magnesium at bedtime can help you sleep." : "Optional, for sleep or cramps.");
    if (p.sex === "female") {
      const f = val("ferritin");
      add("iron", f == null ? "test-first" : f < 30 ? "doctor" : "avoid", f == null ? "Women often have low iron stores. Test ferritin and haemoglobin first, and never start iron blind." : f < 30 ? `Ferritin ${f} is low: ask your doctor about iron.` : `Ferritin ${f} is fine, so you don't need iron.`);
      if (p.planningPregnancy) add("folate", "doctor", "Planning a pregnancy: 400 mcg folic acid daily, as your doctor advises.");
    }
    if (plantOnly) add("calcium", "consider", "No dairy: make sure you get calcium from fortified foods, tofu and ragi, or ask your doctor.");
    if ((p.gymDays || []).length) add("citrulline", "consider", "Optional stimulant-free pre-workout.");
    ["shilajit", "ashwagandha"].forEach(id => {
      const bad = (CONTRA[id] || []).filter(has);
      if (bad.length) add(id, "avoid", `Not suggested with your health conditions: ${bad.join(", ")}.`);
      else if (id === "shilajit" && val("uric") != null && interpret("uric", val("uric"), p).level !== "good") add(id, "avoid", "Your uric acid is high, so skip shilajit.");
      else if (id === "shilajit" && val("testo") != null && p.sex !== "female" && val("testo") < 264) add(id, "doctor", `Testosterone ${val("testo")} ng/dL is low. That needs a doctor's check (sleep, weight, thyroid, hormones), not supplements.`);
      else if (id === "shilajit" && val("testo") != null && p.sex !== "female") add(id, "consider", `Your testosterone (${val("testo")} ng/dL) is normal, so shilajit is unlikely to add much. Optional.`);
      else add(id, "consider", id === "shilajit" ? "Optional, with weak evidence. Test uric acid and liver first, and buy only lab-tested." : "Optional, for stress and sleep. Check thyroid (TSH) first.");
    });
    add("electrolytes", "consider", "For hot days and heavy sweating.");
    return out;
  }
  /** Tests worth doing before starting supplements, based on the profile. */
  function baselineTests(p) {
    const ids = ["vitd", "b12", "hb", "hba1c", "ldl", "tg", "tsh", "creatinine", "alt"];
    if (p.sex === "female") ids.splice(2, 0, "ferritin");
    if (p.sex !== "female" || (p.conditions || []).includes("pcos")) ids.push("testo");
    if ((p.supps || []).includes("shilajit")) ids.push("uric");
    return TESTS.filter(t => ids.includes(t.id));
  }

  /** Report panels, in the order labs usually print them. */
  const PANELS = [
    { id: "cbc", name: "Complete blood count (CBC)", tests: ["hb", "rbc", "wbc", "plt", "hct", "mcv", "mch", "mchc", "rdw", "neut", "lymph", "eos", "esr"] },
    { id: "vit", name: "Vitamins & iron", tests: ["vitd", "b12", "ferritin"] },
    { id: "sugar", name: "Blood sugar", tests: ["fbs", "hba1c"] },
    { id: "lipid", name: "Lipid profile", tests: ["tc", "ldl", "hdl", "tg"] },
    { id: "organ", name: "Liver, kidney & thyroid", tests: ["alt", "ast", "creatinine", "uric", "tsh"] },
    { id: "hormone", name: "Hormones", tests: ["testo"] },
  ];
  const api = { TESTS, SUPPS, PANELS, interpret, suggest, baselineTests };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Health = api;
})(typeof window !== "undefined" ? window : globalThis);
