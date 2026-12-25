/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Movement library for the animated figure (shared helpers; movements are added by anims-*.js).
 * 200×200 world, floor at y 190 (ankles at 186), side-view figure faces right.
 * keys = poses, dur = seconds from each pose to the next (looping), hold = pause at a pose before moving.
 * Every limb keeps the same kind of control across keys (joint angles, or a hand/foot target "to").
 * © 2026 Aman Pathak. All rights reserved. */
(function (root) {
  const R = root.Rig || require("./rig.js");
  const FL = 186, TORSO = 46;
  const shoulder = (hip, trunk) => R.add(hip, trunk, TORSO);
  /** Hand hanging straight down from the shoulder (arm ~49 long to the wrist). */
  const hang = (hip, trunk, drop = 55, dx = 1) => { const s = shoulder(hip, trunk); return [s[0] + dx, s[1] + drop]; };
  /** Point at distance d from a toward b. */
  const along = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * d) / L, a[1] + ((b[1] - a[1]) * d) / L]; };
  /** Straight body from ankle to shoulder (planks, push-ups, inverted rows): returns hip and trunk. */
  const line = (ankle, sh) => { const hip = along(ankle, sh, 80); return { hip, trunk: R.angOf(hip, sh) }; };
  const STAND = { hip: [96, 107], trunk: 3, legN: { to: [100, FL], flat: true }, armN: { sh: 4, el: 6 } };
  const stand = (o = {}) => ({ ...STAND, ...o });
  const FSTAND = { hip: [100, 107], legR: { to: [108, FL] }, armR: { sh: 8, el: 6 } };
  const fstand = (o = {}) => ({ ...FSTAND, ...o });
  const A = {};
  const api = { A, R, FL, shoulder, hang, along, line, stand, fstand, STAND, FSTAND };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Anims = api;
})(typeof window !== "undefined" ? window : globalThis);
