/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* First-run tour: a spotlight on one part of the screen at a time, with a short card. Replay from Settings. */
const TOUR = [
  { ic: "👋", t: "Welcome to FitPlan", x: "A 30-second tour. Everything you log stays on this phone." },
  { sel: "#scorebox", ic: "🎯", t: "Your day in four rings", x: "Calories, protein, water and steps fill up as you log. The buttons under the rings add water, steps, weight and a check-in." },
  { sel: ".hero1", ic: "👆", t: "Up Next", x: "One card shows the next thing to do: a meal, water or your workout. A late workout stays here until you do it, skip it or move it." },
  { sel: "#nav", ic: "🧭", t: "Four tabs", x: "Meals for food, recipes and supplements. Train for your workout and stretches. Performance for trends. Me for profile, health, budget and backups." },
  { ic: "🏋️", t: "How a gym session flows", x: "Warm-up, muscle activation, lifting one exercise at a time, then a cool-down stretch. Gym time can change and a session can run long. Nothing expires." },
  { sel: ".datebar button[data-d='1']", ic: "📅", t: "Look ahead", x: "Tomorrow is a plan you can shape: swap meals, change times, move or swap the workout. You log it on the day, so the rings stay honest." },
  { ic: "✅", t: "You're set", x: "Replay this any time from Settings › Replay the tour." },
];
function tourShow() {
  const T = UI.tour; document.getElementById("tour")?.remove();
  if (!T) return;
  const s = TOUR[T.i], last = T.i === TOUR.length - 1, root = document.createElement("div"); root.id = "tour";
  root.innerHTML = `<div class="thole"></div><div class="tcard"><div class="tdots">${TOUR.map((_, j) => `<i class="${j === T.i ? "on" : ""}"></i>`).join("")}</div>
    <div class="tic">${s.ic}</div><h3>${esc(s.t)}</h3><p>${esc(s.x)}</p>
    <div class="row between"><button class="btn ghost sm" data-act="tourEnd">${last ? "" : "Skip"}</button><div class="row" style="gap:8px">${T.i ? `<button class="btn sec sm" data-act="tourBack">Back</button>` : ""}<button class="btn sm" data-act="${last ? "tourEnd" : "tourNext"}">${last ? "Done" : T.i ? "Next" : "Start"}</button></div></div></div>`;
  document.body.appendChild(root);
  const el = s.sel && document.querySelector(s.sel), hole = root.querySelector(".thole"), card = root.querySelector(".tcard");
  if (!el) { hole.style.cssText = "left:50%;top:50%;width:0;height:0"; card.classList.add("mid"); return; }
  el.scrollIntoView({ block: s.sel === "#nav" ? "nearest" : "center" });
  setTimeout(() => {
    if (!UI.tour || UI.tour !== T) return;
    const r = el.getBoundingClientRect(), pad = 6;
    hole.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`;
    const below = r.top + r.height / 2 < innerHeight * 0.5;
    card.style.cssText = below ? `top:${Math.min(r.bottom + 16, innerHeight - 260)}px` : `bottom:${Math.max(innerHeight - r.top + 16, 16)}px`;
  }, 280);
}
function tourStart() { closeSheet(); UI.tour = { i: 0 }; if (UI.tab !== "today") { UI.tab = "today"; render(); } tourShow(); }
function tourEnd() { UI.tour = null; document.getElementById("tour")?.remove(); S.settings.tourDone = 1; (S.settings.tips = S.settings.tips || {}).today = 1; save(); render(); }
function tourMaybe() {
  if (UI.tour || S.settings.tourDone || !S.active || !PLAN[S.active] || UI.tab !== "today") return;
  if (demoMode && params.get("tour") !== "1") return;
  if (document.querySelector("#sheet .sheet")) return;
  UI.tour = { i: 0 }; tourShow();
}
