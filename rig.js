/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Animated low-poly figure: a 2D skeleton posed by keyframes (joint angles or hand/foot targets solved with 2-bone IK),
 * drawn as faceted SVG polygons, with the working muscles shaded on the figure. Views: "side" (facing right), "front", "back".
 * © 2026 Aman Pathak. All rights reserved. */
(function (root) {
  const LEN = { torso: 46, neck: 5, head: 10.5, ua: 30, fa: 27, hand: 6, th: 41, sh: 39, foot: 13, heel: 4 };
  const rad = d => (d * Math.PI) / 180, deg = r => (r * 180) / Math.PI;
  // angle convention: 0 = up, 90 = right (the way a side-view figure faces), 180 = down
  const dir = a => [Math.sin(rad(a)), -Math.cos(rad(a))];
  const add = (p, a, l) => { const d = dir(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };
  const angOf = (p, q) => deg(Math.atan2(q[0] - p[0], -(q[1] - p[1])));
  /** Two-bone IK: joint point between root s and target t (bend +1 = clockwise of the s→t line). */
  function ik(s, t, a, b, bend) {
    const d = Math.max(Math.abs(a - b) + 0.01, Math.min(a + b - 0.01, Math.hypot(t[0] - s[0], t[1] - s[1])));
    const A = deg(Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))));
    return add(s, angOf(s, t) + bend * A, a);
  }
  const mirrorX = (p, cx) => [2 * cx - p[0], p[1]];

  // ---------- drawing ----------
  const P = pts => pts.map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
  /** Point in a segment's local frame: u along (0 → 1), v across (+ = clockwise side). */
  const local = (a, b, u, v) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-d[1], d[0]]; return [a[0] + d[0] * L * u + n[0] * v, a[1] + d[1] * L * u + n[1] * v]; };
  const shape = (a, b, pts) => P(pts.map(([u, v]) => local(a, b, u, v)));
  /** Resolves a pose into joint positions. */
  function solve(p, view) {
    const hip = p.hip || [100, 120], trunk = p.trunk || 0, front = view !== "side";
    const tl = LEN.torso * (p.tscale || 1), sh = add(hip, trunk, tl), hd = add(add(sh, trunk + (p.head || 0), LEN.neck), trunk + (p.head || 0), LEN.head);
    const perp = trunk + 90, off = (pt, a, w) => add(pt, a, w);
    const limb = (rootPt, spec, kind, defBend) => {
      const s = spec || {}, A = kind === "arm" ? [LEN.ua, LEN.fa] : [LEN.th, LEN.sh];
      let j, e, segA;
      if (s.tl) s.to = local(hip, sh, s.tl[0], s.tl[1] * (front ? -1 : 1));
      if (s.to) { e = s.to; j = ik(rootPt, e, A[0], A[1], s.bend != null ? s.bend : defBend); }
      else {
        const a1 = kind === "arm" ? trunk + 180 - (s.sh || 0) * (s.side || 1) : trunk + 180 - (s.hip || 0) * (s.side || 1);
        j = add(rootPt, a1, A[0]);
        const a2 = kind === "arm" ? a1 - (s.el || 0) * (s.side || 1) : a1 + (s.knee || 0) * (s.side || 1);
        e = add(j, a2, A[1]);
      }
      segA = angOf(j, e);
      const out = { root: rootPt, j, e, segA };
      if (kind === "arm") out.tip = add(e, segA + (s.wrist || 0), LEN.hand);
      else { const fa = s.toe != null ? s.toe : s.flat ? (front ? 180 : 90) : segA - 90 * (front ? 0 : 1) + (s.ankle || 0); out.toe = add(e, front ? 180 + (s.splay || 0) : fa, front ? 6 : LEN.foot); out.heel = add(e, fa + 180, front ? 0 : LEN.heel); out.fa = fa; }
      return out;
    };
    let arms, legs;
    if (!front) {
      const fz = (o, dx) => o && JSON.parse(JSON.stringify(o, (k, v) => (k === "to" ? [v[0] + dx, v[1] - 1] : v)));
      arms = [limb(sh, p.armF || fz(p.armN, -2.5), "arm", 1), limb(sh, p.armN, "arm", 1)];
      legs = [limb(hip, p.legF || fz(p.legN, -3), "leg", -1), limb(hip, p.legN, "leg", -1)];
    } else {
      const cx = hip[0], sR = off(sh, perp, 15), sL = off(sh, perp, -15), hR = off(hip, perp, 7.5), hL = off(hip, perp, -7.5);
      const mir = (o, c) => o && JSON.parse(JSON.stringify(o, (k, v) => (k === "to" ? mirrorX(v, c) : k === "bend" ? -v : k === "side" ? -v : v)));
      const aR = p.armR || {}, aL = p.armL || mir(aR, cx), lR = p.legR || {}, lL = p.legL || mir(lR, cx);
      arms = [limb(sL, { side: -1, ...aL }, "arm", -1), limb(sR, { side: 1, ...aR }, "arm", 1)];
      legs = [limb(hL, { side: -1, ...lL }, "leg", 1), limb(hR, { side: 1, ...lR }, "leg", -1)];
    }
    return { hip, sh, hd, trunk, tl, arms, legs, view };
  }

  // limb outlines in (u, v): v < 0 = the limb's anatomical front for legs and arms
  const THIGH = [[0, -9.5], [0.3, -10.5], [0.75, -8], [1, -6.2], [1, 6.2], [0.7, 8.5], [0.3, 10.5], [0, 9.5]];
  const SHIN = [[0, -6], [0.5, -5.2], [1, -3.8], [1, 3.8], [0.6, 4.8], [0.25, 7.2], [0, 6]];
  const UA = [[-0.08, -6.4], [0.4, -6.6], [1, -4.6], [1, 4.6], [0.45, 6], [-0.08, 6.4]];
  const FA = [[0, -4.6], [0.35, -5], [1, -3.2], [1, 3.2], [0.4, 4.4], [0, 4.4]];
  const half = (pts, sign) => pts.map(([u, v]) => [u, sign * Math.max(0, sign * v) - sign * 0.2]);
  // torso outline in the torso frame (u from hips to shoulders, v + = front of the body in side view)
  const TORSO_SIDE = [[-0.12, -12], [0.25, -13], [0.6, -12.5], [0.9, -11.5], [1.04, -6], [1.04, 6], [0.92, 12], [0.72, 14.5], [0.5, 11.5], [0.25, 11], [-0.08, 11.5]];
  const TORSO_FRONT = [[-0.06, -13], [0.3, -13.5], [0.62, -15], [0.95, -18.5], [1.04, -10], [1.04, 10], [0.95, 18.5], [0.62, 15], [0.3, 13.5], [-0.06, 13]];
  const OVER = {
    side: { chest: [[0.6, 5], [0.95, 11.5], [0.9, 13.6], [0.72, 14], [0.55, 11]], abs: [[0.05, 10.6], [0.52, 11], [0.55, 7.5], [0.08, 7]], obliques: [[0.05, 7], [0.55, 7.5], [0.5, 2.5], [0.1, 2.5]],
      "upper-back": [[0.42, -12.6], [0.92, -11.4], [0.95, -4], [0.45, -7]], "lower-back": [[0.02, -12.2], [0.42, -12.6], [0.45, -7], [0.05, -7.5]], trapezius: [[0.9, -11.5], [1.04, -6], [1.12, -1], [0.96, -2.5]] },
    front: { chest: [[0.62, -12.5], [0.95, -16], [0.95, 16], [0.62, 12.5]], abs: [[0.05, -6], [0.6, -6.5], [0.6, 6.5], [0.05, 6]], obliques: [[0.05, 6], [0.55, 7], [0.55, 13.4], [0.05, 12.8]],
      trapezius: [[0.95, -12], [1.08, -6], [1.08, 6], [0.95, 12]], "upper-back": [], "lower-back": [] },
    back: { "upper-back": [[0.45, -14.5], [0.88, -17.5], [0.92, 17.5], [0.45, 14.5]], "lower-back": [[0.05, -7], [0.45, -7.5], [0.45, 7.5], [0.05, 7]], trapezius: [[0.8, -9], [1.08, -5], [1.08, 5], [0.8, 9]],
      chest: [], abs: [], obliques: [] },
  };
  const SAME = { "left-soleus": "calves", "right-soleus": "calves" };

  function draw(p, view, hl, eq) {
    const pr = new Set(hl.primary || []), se = new Set(hl.secondary || []), c = m => (pr.has(m) ? "p" : se.has(m) ? "s" : null);
    const side = view === "side", back = view === "back", tf = side ? TORSO_SIDE : TORSO_FRONT, over = OVER[view];
    const tTop = add(p.hip, p.trunk, p.tl * 1.0);
    let g = "";
    const ov = (a, b, pts, m, far) => { const k = c(m); return k && pts.length ? `<polygon class="${k}${far ? " fr" : ""}" points="${shape(a, b, pts)}"/>` : ""; };
    const armSvg = (a, far) => {
      let s = `<polygon class="${far ? "lf" : "ln"}" points="${shape(a.root, a.j, UA)}"/><polygon class="${far ? "lf" : "ln"}" points="${shape(a.j, a.e, FA)}"/><polygon class="${far ? "lf" : "ln"} hd2" points="${shape(a.e, a.tip, [[0, -2.6], [0.7, -2.8], [1.1, 0], [0.7, 2.8], [0, 2.6]])}"/>`;
      if (side || !back) s += ov(a.root, a.j, half(UA, -1).map(([u, v]) => [Math.max(0.15, u), v]), "biceps", far);
      if (side || back) s += ov(a.root, a.j, half(UA, 1).map(([u, v]) => [Math.max(0.15, u), v]), "triceps", far);
      s += ov(a.j, a.e, FA, "forearm", far);
      // shoulder cap = deltoid
      const cap = [[-0.12, -6], [0.25, -5.6], [0.32, 0], [0.25, 5.6], [-0.12, 6]];
      if (side) { s += ov(a.root, a.j, cap.filter(([, v]) => v <= 0).concat([[0.3, 0], [-0.12, 0]]), "front-deltoids", far) + ov(a.root, a.j, cap.filter(([, v]) => v >= 0).concat([[-0.12, 0]]), "back-deltoids", far); }
      else s += ov(a.root, a.j, cap, back ? "back-deltoids" : "front-deltoids", far);
      return s;
    };
    const legSvg = (l, far) => {
      let s = `<polygon class="${far ? "lf" : "ln"}" points="${shape(l.root, l.j, THIGH)}"/><polygon class="${far ? "lf" : "ln"}" points="${shape(l.j, l.e, SHIN)}"/>`;
      s += side ? `<polygon class="${far ? "lf" : "ln"} hd2" points="${P([l.heel, add(l.e, l.fa - 90, 2.5), l.toe, add(l.toe, l.fa + 160, 3.5)])}"/>` : `<polygon class="${far ? "lf" : "ln"} hd2" points="${shape(l.e, l.toe, [[0, -3.5], [1, -4], [1.3, 0], [1, 4], [0, 3.5]])}"/>`;
      if (side) s += ov(l.root, l.j, half(THIGH, -1).map(([u, v]) => [Math.max(0.12, u), v]), "quadriceps", far) + ov(l.root, l.j, half(THIGH, 1).map(([u, v]) => [Math.max(0.12, u), v]), "hamstring", far)
        + ov(l.root, l.j, [[0.15, -1.5], [0.65, -1.2], [0.65, 1.2], [0.15, 1.5]], "adductor", far) + ov(l.j, l.e, half(SHIN, 1).map(([u, v]) => [Math.min(0.62, u), v]), "calves", far);
      else { s += ov(l.root, l.j, THIGH.map(([u, v]) => [Math.max(0.1, u), v * 0.92]), back ? "hamstring" : "quadriceps", far) + ov(l.j, l.e, SHIN.map(([u, v]) => [Math.min(0.6, u), v * 0.9]), back ? "calves" : "", far); }
      return s;
    };
    // equipment behind the body
    if (eq.bench) g += `<polygon class="bn" points="${P(eq.bench)}"/>`;
    if (eq.floor !== false) g += `<line class="fl" x1="-60" x2="260" y1="${eq.floorY || 190}" y2="${eq.floorY || 190}"/>`;
    if (eq.pull) g += `<line class="eqb" x1="${eq.pull[0] - 34}" x2="${eq.pull[0] + 34}" y1="${eq.pull[1]}" y2="${eq.pull[1]}"/>`;
    if (eq.wall != null) g += `<line class="wl" x1="${eq.wall}" x2="${eq.wall}" y1="20" y2="190"/>`;
    if (eq.box) g += `<polygon class="bn" points="${P(eq.box)}"/>`;
    if (eq.cable) g += `<line class="cb" x1="${eq.cable[0]}" y1="${eq.cable[1]}" x2="${p.arms[1].e[0].toFixed(1)}" y2="${p.arms[1].e[1].toFixed(1)}"/><circle class="eq" cx="${eq.cable[0]}" cy="${eq.cable[1]}" r="3"/>`;
    // far side, then torso and head, then near side
    g += legSvg(p.legs[0], side) + armSvg(p.arms[0], side);
    g += `<polygon class="tr" points="${shape(p.hip, tTop, tf)}"/>`;
    Object.entries(over).forEach(([m, pts]) => { g += ov(p.hip, tTop, pts, m); });
    if (side) g += ov(p.hip, tTop, [[-0.12, -10.2], [0.12, -11], [0.18, -6], [-0.02, -4]], "gluteal");
    else if (back) g += ov(p.hip, tTop, [[-0.14, -11], [0.12, -11.5], [0.12, 11.5], [-0.14, 11]], "gluteal");
    else g += ov(p.hip, tTop, [[-0.04, -11.2], [0.14, -12], [0.12, -8.5], [-0.04, -8.5]], "abductors") + ov(p.hip, tTop, [[-0.04, 11.2], [0.14, 12], [0.12, 8.5], [-0.04, 8.5]], "abductors");
    const hc = p.hd, hr = LEN.head;
    g += `<polygon class="hdx" points="${P(Array.from({ length: 8 }, (_, i) => add(hc, p.trunk + (p.headA || 0) + i * 45 + 22.5, hr * (i === 1 || i === 2 ? 1.06 : 1))))}"/>`;
    if (side) g += `<polygon class="hdx" points="${P([add(p.sh, p.trunk + 20, 2), add(p.sh, p.trunk - 10, 7), add(p.sh, p.trunk + 30, 7)])}"/>`;
    g += legSvg(p.legs[1], false) + armSvg(p.arms[1], false);
    if (!side && c("adductor")) g += p.legs.map(l => ov(l.root, l.j, [[0.12, 2], [0.6, 1.5], [0.6, 5.5], [0.12, 7]].map(([u, v]) => [u, l.root[0] < p.hip[0] ? v : -v]), "adductor")).join("");
    // equipment in front
    const hands = p.arms.map(a => a.e), hm = [(hands[0][0] + hands[1][0]) / 2, (hands[0][1] + hands[1][1]) / 2];
    if (eq.bar && eq.bar !== "hip") { const at = eq.bar === "back" ? add(p.sh, p.trunk - 90, 4) : side ? hands[1] : hm;
      g += side ? `<circle class="eq pl" cx="${at[0].toFixed(1)}" cy="${at[1].toFixed(1)}" r="${eq.plate || 15}"/><circle class="eqh" cx="${at[0].toFixed(1)}" cy="${at[1].toFixed(1)}" r="2.2"/>`
        : `<line class="eqb" x1="${(at[0] - 58).toFixed(1)}" x2="${(at[0] + 58).toFixed(1)}" y1="${at[1].toFixed(1)}" y2="${at[1].toFixed(1)}"/>${[-58, 58].map(dx => `<rect class="eq" x="${(at[0] + dx - 4).toFixed(1)}" y="${(at[1] - 15).toFixed(1)}" width="8" height="30" rx="2"/>`).join("")}`; }
    if (eq.db) (side ? [hands[1]] : hands).forEach((h, i) => { const a = p.arms[side ? 1 : i].segA;
      g += side ? `<polygon class="eq" points="${P([add(h, a + 90, 7), add(h, a - 90, 7), add(add(h, a - 90, 7), a, 4), add(add(h, a + 90, 7), a, 4)])}"/><circle class="eq" cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="${eq.db === "big" ? 7 : 5.5}"/>`
        : `<rect class="eq" x="${(h[0] - 9).toFixed(1)}" y="${(h[1] - 3.5).toFixed(1)}" width="18" height="7" rx="2"/>`; });
    if (eq.bar === "hip") { const at = add(p.hip, p.trunk - 90, side ? -14 : 0); g = g.replace(/<circle class="eq pl"[^>]*\/><circle class="eqh"[^>]*\/>$/, ""); g += `<circle class="eq pl" cx="${at[0].toFixed(1)}" cy="${at[1].toFixed(1)}" r="15"/><circle class="eqh" cx="${at[0].toFixed(1)}" cy="${at[1].toFixed(1)}" r="2.2"/>`; }
    if (eq.sled) { const l = p.legs[1], a = l.segA + 90, c0 = add(l.e, eq.sled, 6); g += `<polygon class="eq" points="${P([add(c0, a, 20), add(c0, a + 180, 20), add(add(c0, a + 180, 20), eq.sled, 5), add(add(c0, a, 20), eq.sled, 5)])}"/>`; }
    if (eq.pad) { const l = p.legs[1]; g += `<circle class="eq" cx="${add(l.e, l.segA + (eq.pad === "back" ? 90 : -90), 5)[0].toFixed(1)}" cy="${add(l.e, l.segA + (eq.pad === "back" ? 90 : -90), 5)[1].toFixed(1)}" r="5"/>`; }
    if (eq.towel) { const h = p.arms[1].e, f = p.legs[1].toe; g += `<line class="cb tw" x1="${h[0].toFixed(1)}" y1="${h[1].toFixed(1)}" x2="${f[0].toFixed(1)}" y2="${f[1].toFixed(1)}"/>`; }
    if (eq.stick) { const h = p.arms.map(a => a.e); g += side ? `<circle class="eq" cx="${h[1][0].toFixed(1)}" cy="${h[1][1].toFixed(1)}" r="3.5"/>` : `<line class="eqb" x1="${(h[0][0] - 12).toFixed(1)}" x2="${(h[1][0] + 12).toFixed(1)}" y1="${h[0][1].toFixed(1)}" y2="${h[1][1].toFixed(1)}"/>`; }
    if (eq.handle) g += `<line class="eqb" x1="${(hands[1][0] - 6).toFixed(1)}" x2="${(hands[1][0] + 6).toFixed(1)}" y1="${hands[1][1].toFixed(1)}" y2="${hands[1][1].toFixed(1)}"/>`;
    return g;
  }

  // ---------- timeline ----------
  const ease = t => 0.5 - 0.5 * Math.cos(Math.PI * t);
  const lerp = (a, b, t) => {
    if (typeof a === "number" && typeof b === "number") return a + (b - a) * t;
    if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => lerp(x, b[i], t));
    if (a && b && typeof a === "object") { const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { o[k] = k in a && k in b ? lerp(a[k], b[k], t) : k in b ? b[k] : a[k]; }); return o; }
    return t < 0.5 ? a : b;
  };
  /** Pose at time t (seconds) for a spec { keys: [pose...], dur: [secs per key → next] }, looping. */
  function poseAt(spec, t) {
    const k = spec.keys, d = spec.dur || k.map(() => 1), total = d.reduce((a, b) => a + b, 0);
    let x = ((t % total) + total) % total, i = 0;
    while (x > d[i]) { x -= d[i]; i++; }
    const a = k[i], b = k[(i + 1) % k.length], hold = spec.hold && spec.hold[i] ? spec.hold[i] : 0, u = Math.max(0, Math.min(1, (x - hold) / Math.max(0.001, d[i] - hold)));
    return lerp(a, b, ease(u));
  }
  const BOX = new WeakMap();
  /** Bounding box over the whole cycle (joints plus margins), square, so the figure fills the frame. */
  function fit(spec) {
    if (spec.box) return spec.box;
    if (BOX.has(spec)) return BOX.get(spec);
    const view = spec.view || "side", total = (spec.dur || spec.keys.map(() => 1)).reduce((a, b) => a + b, 0), xs = [], ys = [];
    for (let i = 0; i < 16; i++) {
      const p = solve({ ...(spec.base || {}), ...poseAt(spec, (total * i) / 16) }, view);
      [p.hip, p.sh, p.hd, ...p.arms.flatMap(a => [a.j, a.e, a.tip]), ...p.legs.flatMap(l => [l.j, l.e, l.toe])].forEach(q => { xs.push(q[0]); ys.push(q[1]); });
    }
    const eq = spec.eq || {};
    if (eq.bench) eq.bench.forEach(q => { xs.push(q[0]); ys.push(q[1]); });
    if (eq.box) eq.box.forEach(q => { xs.push(q[0]); ys.push(q[1]); });
    if (eq.wall != null) xs.push(eq.wall);
    if (eq.pull) { xs.push(eq.pull[0] - 34, eq.pull[0] + 34); ys.push(eq.pull[1]); }
    if (eq.cable) { xs.push(eq.cable[0]); ys.push(eq.cable[1]); }
    const m = 16, x0 = Math.min(...xs) - m, x1 = Math.max(...xs) + m, y0 = Math.min(...ys) - m - (eq.bar ? 8 : 0), y1 = Math.max(Math.max(...ys) + 6, eq.floorY || 190) + 4;
    const size = Math.max(x1 - x0, y1 - y0, 110), cx = (x0 + x1) / 2, box = `${(cx - size / 2).toFixed(1)} ${(y1 - size).toFixed(1)} ${size.toFixed(1)} ${size.toFixed(1)}`;
    BOX.set(spec, box);
    return box;
  }
  function svg(spec, t, hl, cls) {
    const view = spec.view || "side", p = solve({ ...(spec.base || {}), ...poseAt(spec, t) }, view);
    return `<svg class="rig ${cls || ""}" viewBox="${fit(spec)}">${draw(p, view, hl || {}, spec.eq || {})}</svg>`;
  }
  const api = { LEN, solve, poseAt, svg, fit, ik, add, dir, angOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Rig = api;
})(typeof window !== "undefined" ? window : globalThis);
