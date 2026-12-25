/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Protein value: what 25 g of protein costs from the things you actually bought. Pure logic, no DOM. */
(function (root) {
  const EGG_G = 50, DOZEN = 12;
  /** Grams of the purchase, or null when the unit can't be turned into weight (a "pack" of unknown size). */
  function grams(qty, unit, id) {
    const q = Number(qty);
    if (!(q > 0)) return null;
    if (unit === "kg" || unit === "L") return q * 1000;
    if (unit === "g" || unit === "ml") return q;
    if (id === "egg" || id === "eggw") { if (unit === "dozen") return q * DOZEN * EGG_G; if (unit === "pcs") return q * EGG_G; }
    return null;
  }
  /** rows: [{ key, name, brand, price, qty, unit, per100 }] (per100 = protein g per 100 g). Cheapest protein first. */
  function foods(rows) {
    return rows.map(r => {
      const g = grams(r.qty, r.unit, r.key), price = Number(r.price);
      if (g == null || !(price > 0) || !(r.per100 >= 8)) return null;
      const protein = g / 100 * r.per100;
      return { kind: "food", key: r.key, name: r.name, brand: r.brand || "", price, protein: Math.round(protein), per25: Math.round(price / protein * 25 * 10) / 10 };
    }).filter(Boolean).sort((a, b) => a.per25 - b.per25);
  }
  /** Protein powders: servings in the tub × protein per serving. */
  function powders(rows) {
    return rows.map(r => {
      const q = Number(r.qty), price = Number(r.price);
      if (!(q > 0) || !(price > 0) || r.unit !== "scoops" || !(r.perServing > 0)) return null;
      const protein = q * r.perServing;
      return { kind: "supp", key: r.key, name: r.name, brand: r.brand || "", price, protein: Math.round(protein), per25: Math.round(price / protein * 25 * 10) / 10 };
    }).filter(Boolean);
  }
  const rank = (...lists) => [].concat(...lists).sort((a, b) => a.per25 - b.per25);
  const api = { grams, foods, powders, rank };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Protein = api;
})(typeof window !== "undefined" ? window : globalThis);
