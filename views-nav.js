/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Side menu: a hideable drawer on phones (☰ or swipe from the left edge), docked on wide screens. Add new pages to NAV_GROUPS / NAV_TOOLS. */
const NAV_GROUPS = [
  { id: "today", ic: "today", lb: "Today", views: [["today", "Today", "today"]] },
  { id: "eat", ic: "food", lb: "Meals", views: [["eat", "Meals", "food"], ["week", "Plan", "food"], ["recipes", "Recipes", "food"], ["supps", "Supplements", "health"]] },
  { id: "train", ic: "train", lb: "Train", views: [["train", "Workout", "train"], ["mobility", "Mobility", "stretch"]] },
  { id: "perf", ic: "stats", lb: "Performance", views: [["stats", "Stats", "stats"], ["body", "Progress", "body"]] },
  { id: "me", ic: "user", lb: "Me", views: [["profile", "Profile", "user"], ["posing", "Posing", "pose"], ["health", "Health", "health"], ["budget", "Budget", "₹"], ["data", "Data", "💾"]] },
];
const groupOf = tab => NAV_GROUPS.find(g => g.views.some(v => v[0] === tab)) || NAV_GROUPS[0];
/** The view a group's tab opens: the one you were last on in that group. */
const groupTarget = g => (g.views.some(v => v[0] === UI.tab) ? UI.tab : g.views.some(v => v[0] === UI.last[g.id]) ? UI.last[g.id] : g.views[0][0]);
/** Segmented switch at the top of pages that share a tab. */
function segBar() {
  const g = groupOf(UI.tab);
  if (g.views.length < 2) return "";
  return `<div class="seg${g.views.length > 3 ? " many" : ""}" role="tablist" aria-label="${g.lb}">${g.views.map(([id, lb]) => `<button class="${id === UI.tab ? "on" : ""}" role="tab" aria-selected="${id === UI.tab}" data-act="tab" data-v="${id}">${lb}</button>`).join("")}</div>`;
}
const TIPS = {
  today: "Your day at a glance. The big card is the one thing to do next. Tap the ring buttons to log water, steps or weight.",
  eat: "Tap a meal to tick it off. ⇄ Swap gives other options. Plan shows the week, Supplements your daily list.",
  train: "Today's plan, one exercise at a time: warm-up, muscle activation, lifting, cool-down. Customize swaps exercises. Skip or move reschedules.",
  perf: "Your trends. Open a section to see its charts, or tap Progress for body photos and measurements.",
  me: "Your profile and records. Posing is for photos, Data holds your backups.",
};
function tipBar() {
  const g = groupOf(UI.tab), tips = S.settings.tips || {};
  return TIPS[g.id] && !tips[g.id] && S.active && PLAN[S.active] ? `<div class="tip"><span>💡</span><div>${esc(TIPS[g.id])}</div><button class="chip" data-act="tipOff" data-v="${g.id}">Got it</button></div>` : "";
}
const NAV_TOOLS = [["schedOpen", "📅", "Reschedule today"], ["openGrocery", "🛒", "Grocery list"], ["openPrep", "🧑‍🍳", "Meal prep"], ["libraryOpen", "📚", "Exercise library"], ["plates", "🧮", "Plate calculator"], ["settings", "⚙️", "Settings"]];
const isWide = () => window.matchMedia("(min-width: 900px)").matches;
const drawerIsOpen = () => (isWide() ? !document.body.classList.contains("dockoff") : document.body.classList.contains("draweropen"));
function drawer(open) {
  if (isWide()) { document.body.classList.toggle("dockoff", !open); if (S && S.settings) { S.settings.dockoff = !open; save(); } }
  else document.body.classList.toggle("draweropen", !!open);
}
const drawerItem = ([id, lb, ic]) => `<button class="ditem ${id === UI.tab ? "on" : ""}" data-act="tab" data-v="${id}"><span class="dic${ic.length < 3 ? " emo" : ""}">${ic.length < 3 ? ic : icon(ic, 20, 2.1)}</span>${lb}</button>`;
function renderDrawer() {
  const el = document.getElementById("drawer");
  if (!el) return;
  const has = S.active && PLAN[S.active];
  if (S.settings.dockoff) document.body.classList.add("dockoff");
  Morph.into(el, has ? `<div class="dhead" data-act="tab" data-v="profile">${avatarHtml(46)}<div><b>${esc(S.active)}</b><span>View profile ›</span></div></div>
    <div class="dgroups">${NAV_GROUPS.map(g => g.views.length === 1 ? `<div class="dsec">${drawerItem(g.views[0])}</div>` : `<div class="dlabel">${g.lb}</div><div class="dsec">${g.views.map(drawerItem).join("")}</div>`).join("")}</div>
    <div class="dlabel">Tools</div><div class="dsec">${NAV_TOOLS.map(([act, e, lb]) => `<button class="ditem" data-act="navTool" data-v="${act}"><span class="dic emo">${e}</span>${lb}</button>`).join("")}</div>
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
