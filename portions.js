/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Indian portion guide: everyday servings (katori, roti, glass) with grams and macros, plus the hand method. Pure data and logic. */
(function (root) {
  // [name, portion, grams, kcal, protein, carbs, fat, fibre, visual cue, group]
  const R = [
    ["Roti / phulka", "1 medium (6 in)", 35, 105, 3.2, 20, 1.2, 2.5, "palm-sized, thin", "Grains"],
    ["Paratha, plain", "1 medium", 60, 190, 4.2, 28, 7, 2.5, "about 2 rotis in calories", "Grains"],
    ["Rice, cooked", "1 katori", 150, 195, 4, 43, 0.4, 0.5, "one cupped hand, loosely heaped", "Grains"],
    ["Brown rice, cooked", "1 katori", 150, 170, 4, 36, 1.3, 2.5, "one cupped hand", "Grains"],
    ["Poha, cooked", "1 katori", 150, 190, 4, 33, 5, 2.5, "one cupped hand", "Grains"],
    ["Upma", "1 katori", 150, 210, 4.5, 31, 7.5, 2.5, "one cupped hand", "Grains"],
    ["Oats, cooked", "1 katori", 200, 150, 5.5, 26, 3, 4, "a small bowl", "Grains"],
    ["Idli", "2 medium", 100, 130, 4, 26, 0.4, 1.5, "two palm-sized discs", "Grains"],
    ["Dosa, plain", "1 medium", 90, 135, 3, 22, 4, 1, "plate-sized, thin", "Grains"],
    ["Masala dosa", "1 medium", 200, 310, 6.5, 44, 12, 3, "dosa plus a fist of potato", "Grains"],
    ["Dal, cooked", "1 katori", 150, 140, 8, 20, 3, 4, "one cupped hand, thin curry", "Protein"],
    ["Rajma / chole", "1 katori", 150, 190, 9, 27, 5, 7, "one cupped hand", "Protein"],
    ["Sprouts, moong", "1 katori", 100, 100, 7, 17, 0.5, 4, "one cupped hand", "Protein"],
    ["Paneer", "50 g (about 5 cubes)", 50, 145, 9, 1.5, 11, 0, "half a palm, thick", "Protein"],
    ["Tofu / soya chunks, dry", "30 g", 30, 105, 15.5, 10, 0.5, 4, "a small handful dry", "Protein"],
    ["Egg, boiled", "1 large", 50, 78, 6.3, 0.6, 5.3, 0, "one egg", "Protein"],
    ["Chicken curry", "1 katori (2 pieces)", 150, 230, 20, 5, 14, 1, "two palm-sized pieces", "Protein"],
    ["Grilled chicken breast", "100 g cooked", 100, 165, 31, 0, 3.6, 0, "one palm, thick", "Protein"],
    ["Fish curry", "1 katori", 150, 190, 19, 4, 11, 1, "one palm of fish plus gravy", "Protein"],
    ["Curd / dahi", "1 katori", 150, 90, 5, 7, 4.5, 0, "one cupped hand", "Dairy"],
    ["Milk, toned", "1 glass", 250, 150, 8, 12, 7.5, 0, "a regular tumbler", "Dairy"],
    ["Chaas / buttermilk", "1 glass", 250, 40, 2, 3.5, 1.5, 0, "a regular tumbler", "Dairy"],
    ["Whey protein", "1 scoop", 30, 120, 24, 3, 1.5, 0, "one level scoop in water", "Dairy"],
    ["Sabzi, dry", "1 katori", 100, 95, 2.5, 10, 5, 3, "one cupped hand", "Veg"],
    ["Mixed veg curry", "1 katori", 150, 120, 3, 12, 7, 3.5, "one cupped hand", "Veg"],
    ["Salad", "1 large bowl", 150, 35, 1.5, 7, 0.3, 3, "two cupped hands", "Veg"],
    ["Aloo sabzi", "1 katori", 120, 160, 2.5, 22, 7, 2.5, "one cupped hand", "Veg"],
    ["Ghee / oil", "1 tsp", 5, 45, 0, 0, 5, 0, "a thumb tip", "Fats"],
    ["Butter", "1 tsp", 5, 36, 0, 0, 4, 0, "a thumb tip", "Fats"],
    ["Almonds", "10 pieces", 12, 70, 2.5, 2.5, 6, 1.5, "a small pinch-handful", "Fats"],
    ["Peanuts, roasted", "1 small handful", 25, 145, 6.5, 4, 12, 2, "half a cupped hand", "Fats"],
    ["Peanut butter", "1 tbsp", 16, 95, 4, 3, 8, 1, "a thumb", "Fats"],
    ["Banana", "1 medium", 100, 90, 1.1, 23, 0.3, 2, "one banana", "Fruit"],
    ["Apple", "1 medium", 150, 78, 0.4, 20, 0.3, 3.5, "tennis-ball size", "Fruit"],
    ["Mango", "1 cup sliced", 165, 100, 1.4, 25, 0.6, 2.7, "one cupped hand", "Fruit"],
    ["Chai with sugar", "1 cup", 150, 80, 2, 11, 3, 0, "one small cup", "Drinks"],
    ["Lassi, sweet", "1 glass", 250, 220, 7, 34, 6, 0, "a regular tumbler", "Drinks"],
    ["Samosa", "1 piece", 80, 260, 4, 26, 16, 2, "fist-sized", "Snacks"],
    ["Biryani, chicken", "1 plate (300 g)", 300, 480, 24, 62, 15, 2.5, "two to three cupped hands", "Snacks"],
    ["Gulab jamun", "1 piece", 45, 150, 2, 22, 6, 0, "a golf ball in syrup", "Sweets"],
  ].map(([name, portion, g, kcal, p, c, f, fib, cue, group]) => ({ name, portion, grams: g, kcal, protein: p, carbs: c, fat: f, fiber: fib, cue, group }));
  const GROUPS = ["Grains", "Protein", "Dairy", "Veg", "Fats", "Fruit", "Drinks", "Snacks", "Sweets"];
  const HAND = [
    ["palm", "Palm", "Protein: paneer, chicken, fish, tofu", "20–30 g protein, about 120–170 kcal"],
    ["fist", "Fist / cupped hand", "Carbs: rice, dal, poha, fruit", "about 150 g cooked, 150–200 kcal"],
    ["fingers", "Two cupped hands", "Veg and salad", "eat as much as you like, low kcal"],
    ["thumb", "Thumb", "Fats: ghee, oil, nut butter", "about 1 tbsp, 45–90 kcal"],
  ];
  const search = (q, grp) => {
    const t = String(q || "").trim().toLowerCase();
    return R.filter(r => (!grp || r.group === grp) && (!t || (r.name + " " + r.portion).toLowerCase().includes(t)));
  };
  const api = { ALL: R, GROUPS, HAND, search };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Portions = api;
})(typeof window !== "undefined" ? window : globalThis);
