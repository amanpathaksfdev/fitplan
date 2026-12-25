/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Plays the animated figures: only those on screen are redrawn (~30 fps). Respects "reduce motion". */
const Fig = (() => {
  const live = new Set(), state = new WeakMap();
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => (e.isIntersecting ? live.add(e.target) : live.delete(e.target))), { rootMargin: "60px" }) : null;
  const specOf = (set, id) => (set === "mob" ? Anims.MOB : Anims.A)[id];
  let last = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    if (now - last < 33 || document.hidden || window.__figPause) return;
    last = now;
    live.forEach(el => {
      if (!el.isConnected) { live.delete(el); return; }
      const st = state.get(el); if (!st) return;
      el.innerHTML = Rig.svg(st.spec, (now - st.t0) / 1000 * st.speed, st.hl, st.cls);
    });
  }
  if (!reduce) requestAnimationFrame(tick);
  /** Markup for a figure; call Fig.mount(root) after it is in the page. */
  function html(set, id, hl, cls = "") {
    const spec = specOf(set, id);
    if (!spec) return "";
    return `<div class="fig ${cls}" data-fig="${set}:${id}" data-p="${(hl.primary || []).join(",")}" data-s="${(hl.secondary || []).join(",")}">${Rig.svg(spec, 0.001, hl)}</div>`;
  }
  function mount(root) {
    (root || document).querySelectorAll("[data-fig]").forEach(el => {
      if (state.has(el)) return;
      const [set, id] = el.dataset.fig.split(":"), spec = specOf(set, id);
      if (!spec) return;
      state.set(el, { spec, hl: { primary: el.dataset.p ? el.dataset.p.split(",") : [], secondary: el.dataset.s ? el.dataset.s.split(",") : [] }, t0: performance.now() - Math.random() * 400, speed: 1 });
      if (reduce) return;
      if (io) io.observe(el); else live.add(el);
    });
  }
  return { html, mount, has: (set, id) => !!specOf(set, id) };
})();
