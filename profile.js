/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Profile engine: BMI, BMR/TDEE and daily targets from the setup answers. No DOM: unit-tested with Node. */
(function (root) {
  const PAL_JOB = { desk: 1.2, standing: 1.375, active: 1.55 };
  const CONDITIONS = {
    diabetes: "Diabetes / prediabetes", thyroid: "Thyroid condition", bp: "High blood pressure", heart: "Heart condition", kidney: "Kidney disease",
    liver: "Liver condition", pcos: "PCOS", knee: "Knee injury / pain", back: "Lower-back injury / pain", shoulder: "Shoulder injury / pain",
  };

  const bmi = (heightCm, weightKg) => weightKg / Math.pow(heightCm / 100, 2);
  /** Asia-Pacific (WHO 2004) cut-offs: South Asians carry more risk at a lower BMI. */
  function bmiCategory(b) {
    if (b < 18.5) return { label: "Underweight", level: "warn" };
    if (b < 23) return { label: "Healthy", level: "good" };
    if (b < 25) return { label: "Overweight (Asian cut-off)", level: "warn" };
    if (b < 30) return { label: "Obese class I (Asian cut-off)", level: "bad" };
    return { label: "Obese class II", level: "bad" };
  }
  /** Mifflin-St Jeor. */
  const bmr = p => 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === "female" ? -161 : 5);
  /** Activity factor: job + 0.05 per weekly gym day (up to 6). */
  const pal = p => Math.min(1.9, (PAL_JOB[p.job] || 1.2) + 0.05 * Math.min(6, (p.gymDays || []).length));
  const has = (p, c) => (p.conditions || []).includes(c);
  const r10 = v => Math.round(v / 10) * 10;

  /** Daily targets + plain-English notes for the setup answers. */
  function targets(p) {
    const notes = [], b = bmi(p.height, p.weight), cat = bmiCategory(b), B = bmr(p), PAL = pal(p), T = B * PAL;
    const pregnant = p.sex === "female" && (p.pregnant || p.breastfeeding);
    let goal = p.goal || "maintain";
    if (pregnant) { goal = "maintain"; notes.push({ level: "warn", text: "Pregnant or breastfeeding: no calorie deficit. Targets add 300–400 kcal and extra protein. Follow your doctor's plan first." }); }
    if (p.age < 18) notes.push({ level: "warn", text: "Under 18: build habits and technique, avoid aggressive diets, and involve a parent or doctor." });
    const OFF = { lose: { slow: -300, normal: -500, fast: -750 }, gain: { slow: 200, normal: 300, fast: 450 }, recomp: { slow: -200, normal: -250, fast: -300 }, maintain: { slow: 0, normal: 0, fast: 0 } };
    let kcal = T + (OFF[goal] || OFF.maintain)[p.pace || "normal"];
    if (pregnant) kcal = T + (p.breastfeeding ? 400 : 300);
    const floor = Math.max(p.sex === "female" ? 1200 : 1500, Math.round(B));
    if (kcal < floor) { kcal = floor; notes.push({ level: "info", text: `Calories set to a safe minimum (${r10(floor)} kcal). Go slower rather than eating less.` }); }
    kcal = r10(kcal);
    // Protein: g per kg of a sensible reference weight (at high BMI use the weight at BMI 25).
    const refW = b >= 27 ? 25 * Math.pow(p.height / 100, 2) : p.weight;
    const gpk = { lose: 2.0, recomp: 2.0, gain: 1.8, maintain: 1.6 }[goal] || 1.6;
    let protein = Math.round((refW * gpk) / 5) * 5;
    if (has(p, "kidney")) { protein = Math.round(0.8 * p.weight); notes.push({ level: "bad", text: "Kidney disease: protein is limited to 0.8 g/kg and creatine is not suggested. Your nephrologist's advice comes first." }); }
    if (pregnant) protein += 25;
    const proteinMin = Math.round(protein * 0.9);
    let fat = Math.max(0.6 * p.weight, (kcal * 0.27) / 9), carbs = (kcal - protein * 4 - fat * 9) / 4;
    if (has(p, "diabetes")) {
      const maxC = (kcal * 0.4) / 4;
      if (carbs > maxC) { fat += ((carbs - maxC) * 4) / 9; carbs = maxC; }
      notes.push({ level: "warn", text: "Diabetes / prediabetes: carbs capped at 40% of calories. Prefer roti, dal and millets over white rice and sweets, and check sugars with your doctor." });
    }
    if (has(p, "thyroid")) notes.push({ level: "info", text: "Thyroid: take thyroid medicine on an empty stomach, 30–60 min before food or supplements, and avoid ashwagandha unless your doctor agrees." });
    if (has(p, "bp")) notes.push({ level: "info", text: "High BP: keep salt, pickles, papad and packaged snacks low. Skip pre-workout stimulants." });
    if (has(p, "heart")) notes.push({ level: "bad", text: "Heart condition: get your doctor's clearance before hard training. Skip stimulants and shilajit." });
    if (has(p, "pcos")) notes.push({ level: "info", text: "PCOS: strength training plus high protein and fiber help insulin sensitivity. The plan already does this." });
    if (has(p, "liver")) notes.push({ level: "warn", text: "Liver condition: avoid herbal supplements (ashwagandha, shilajit) and alcohol. Ask your doctor about every supplement." });
    if (cat.level !== "good" && goal === "maintain" && b >= 25) notes.push({ level: "info", text: "Your BMI is above the healthy range for South Asians. A slow fat-loss goal may suit you better." });
    const fiber = Math.max(p.sex === "female" ? 25 : 30, Math.round((kcal / 1000) * 14));
    const water = Math.round((0.035 * p.weight + ((p.gymDays || []).length ? 0.5 : 0)) * 4) / 4;
    const steps = goal === "lose" ? (p.job === "desk" ? 9000 : 10000) : goal === "gain" ? 7000 : 8000;
    const weeklyChange = ((kcal - T) * 7) / 7700;
    const etaWeeks = p.targetWeight && weeklyChange && Math.sign(p.targetWeight - p.weight) === Math.sign(weeklyChange) ? Math.ceil((p.targetWeight - p.weight) / weeklyChange) : null;
    return { bmi: Math.round(b * 10) / 10, bmiCat: cat, bmr: Math.round(B), pal: Math.round(PAL * 100) / 100, tdee: r10(T), goal, kcal, kcalLo: kcal - 50, kcalHi: kcal + 100,
             protein, proteinMin, carbs: Math.round(carbs), fat: Math.round(fat), fiber, water, steps, sleep: 7.5, weeklyChange: Math.round(weeklyChange * 100) / 100, etaWeeks, notes };
  }
  /** Plain-English check-in advice used when the weekly trend stalls or goes too fast. */
  const advice = p => ({ stall: "Cut about 150 kcal (e.g. 1 roti less at dinner or a smaller rice portion)", fast: "Add about 150 kcal of carbs (1 roti or a banana), mostly around training" });

  const api = { CONDITIONS, bmi, bmiCategory, bmr, pal, targets, advice };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Profile = api;
})(typeof window !== "undefined" ? window : globalThis);
