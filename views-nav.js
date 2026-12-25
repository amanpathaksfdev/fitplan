/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Side menu: a hideable drawer on phones (☰ or swipe from the left edge), docked on wide screens. Add new pages to NAV_GROUPS / NAV_TOOLS. */
const ME_VIEWS = [["profile", "Profile", "user"], ["posing", "Posing", "pose"], ["health", "Health", "health"], ["budget", "Budget", "money"], ["data", "Data", "download"]];
const NAV_GROUPS = [
  { id: "today", ic: "today", lb: "Today", views: [["today", "Today", "today"]] },
  { id: "eat", ic: "food", lb: "Meals", views: [["eat", "Meals", "food"], ["week", "Plan", "food"], ["recipes", "Recipes", "food"], ["supps", "Supps", "health"]] },
  { id: "train", ic: "train", lb: "Train", views: [["train", "Workout", "train"], ["mobility", "Mobility", "stretch"]] },
  { id: "perf", ic: "stats", lb: "Performance", views: [["stats", "Stats", "stats"], ["body", "Progress", "body"]] },
  { id: "me", ic: "user", lb: "Me", get views() { return ME_VIEWS.filter(v => v[0] !== "budget" || moneyMode() === "track"); } },
];
const groupOf = tab => NAV_GROUPS.find(g => g.views.some(v => v[0] === tab)) || NAV_GROUPS[0];
/** The view a group's tab opens: the one you were last on in that group. */
const groupTarget = g => (g.views.some(v => v[0] === UI.tab) ? UI.tab : g.views.some(v => v[0] === UI.last[g.id]) ? UI.last[g.id] : g.views[0][0]);
/** Segmented switch at the top of pages that share a tab. */
function segBar() {
  const g = groupOf(UI.tab);
  if (g.views.length < 2) return "";
  const cur = Math.max(0, g.views.findIndex(v => v[0] === UI.tab)), prev = UI.segPrev && UI.segPrev.g === g.id ? UI.segPrev.i : cur;
  UI.segPrev = { g: g.id, i: cur };
  if (prev !== cur) setTimeout(() => document.querySelectorAll(".seg[data-i]").forEach(s => s.style.setProperty("--i", s.dataset.i)), 40);
  return `<div class="seg${g.views.length > 3 ? " many" : ""}" role="tablist" aria-label="${g.lb}" data-i="${cur}" style="--n:${g.views.length};--i:${prev}">${g.views.map(([id, lb]) => `<button class="${id === UI.tab ? "on" : ""}" role="tab" aria-selected="${id === UI.tab}" data-act="tab" data-v="${id}">${lb}</button>`).join("")}</div>`;
}
const TIPS = {
  today: "The big card is your next step. Tap the buttons under the rings to log.",
  eat: "Tap a meal to tick it off. Swap gives other options.",
  train: "Warm-up, activation, lifting, cool-down. One exercise at a time.",
  perf: "Trends in Stats. Photos and measurements are under Progress.",
  me: "Profile and records. Backups live under Data.",
};
function retireTip() { if (UI.tipPending) { (S.settings.tips = S.settings.tips || {})[UI.tipPending] = 1; UI.tipPending = null; save(); } }
function tipBar() {
  const g = groupOf(UI.tab), tips = S.settings.tips || {};
  if (UI.tipPending && UI.tipPending !== g.id) retireTip();
  if (!(TIPS[g.id] && !tips[g.id] && S.active && PLAN[S.active])) return "";
  UI.tipPending = g.id;
  return `<div class="tip"><span>${icon("bulb", 20, 2)}</span><div>${esc(TIPS[g.id])}</div><button class="chip" data-act="tipOff" data-v="${g.id}" aria-label="Dismiss tip">✕</button></div>`;
}
addEventListener("pagehide", retireTip);
const NAV_TOOLS = [["schedOpen", "cal", "Reschedule today"], ["openGrocery", "cart", "Grocery list"], ["openPrep", "food", "Meal prep"], ["libraryOpen", "book", "Exercise library"], ["plates", "calc", "Plate calculator"], ["settings", "settings", "Settings"]];
const isWide = () => window.matchMedia("(min-width: 900px)").matches;
const drawerIsOpen = () => (isWide() ? !document.body.classList.contains("dockoff") : document.body.classList.contains("draweropen"));
function drawer(open) {
  if (isWide()) { document.body.classList.toggle("dockoff", !open); if (S && S.settings) { S.settings.dockoff = !open; save(); } }
  else document.body.classList.toggle("draweropen", !!open);
}
const drawerItem = ([id, lb, ic]) => `<button class="ditem ${id === UI.tab ? "on" : ""}" data-act="tab" data-v="${id}"><span class="dic">${icon(ic, 20, 2.1)}</span>${lb}</button>`;
function renderDrawer() {
  const el = document.getElementById("drawer");
  if (!el) return;
  const has = S.active && PLAN[S.active];
  if (S.settings.dockoff) document.body.classList.add("dockoff");
  Morph.into(el, has ? `<div class="dhead" data-act="tab" data-v="profile">${avatarHtml(46)}<div><b>${esc(S.active)}</b><span>View profile ›</span></div></div>
    <div class="dgroups">${NAV_GROUPS.map(g => g.views.length === 1 ? `<div class="dsec">${drawerItem(g.views[0])}</div>` : `<div class="dlabel">${g.lb}</div><div class="dsec">${g.views.map(drawerItem).join("")}</div>`).join("")}</div>
    <div class="dlabel">Tools</div><div class="dsec">${NAV_TOOLS.map(([act, e, lb]) => `<button class="ditem" data-act="navTool" data-v="${act}"><span class="dic">${icon(e, 20, 2.1)}</span>${lb}</button>`).join("")}</div>
    <div class="dfoot tiny">FitPlan © 2026 Aman Pathak<br>All rights reserved</div>` : "");
}
// Swipe right from the left edge to open, swipe left on the drawer to close (phones only).
(function () {
  let x0 = null, y0 = 0, fromEdge = false;
  document.addEventListener("touchstart", e => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; fromEdge = x0 < 22 && !drawerIsOpen(); }, { passive: true });
  document.addEventListener("touchend", e => {
    if (x0 == null || isWide()) return;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = Math.abs(t.clientY - y0);
    if (fromEdge && dx > 60 && dy < 50 && S.active && PLAN[S.active]) drawer(true);
    else if (drawerIsOpen() && dx < -60 && dy < 50) drawer(false);
    x0 = null;
  }, { passive: true });
})();
