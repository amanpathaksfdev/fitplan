/* Side menu: a hideable drawer on phones (☰ or swipe from the left edge), docked on wide screens. Add new pages to NAV_TABS / NAV_TOOLS. */
const NAV_TABS = [["today", "today", "Today"], ["train", "train", "Train"], ["mobility", "stretch", "Mobility"], ["eat", "food", "Food"], ["body", "body", "Body"], ["health", "health", "Health"], ["stats", "stats", "Stats"], ["posing", "pose", "Posing"], ["profile", "user", "Profile"]];
const NAV_TOOLS = [["schedOpen", "📅", "Reschedule today"], ["openGrocery", "🛒", "Grocery list"], ["openPrep", "🔪", "Meal prep"], ["libraryOpen", "📚", "Exercise library"], ["plates", "🧮", "Plate calculator"], ["settings", "⚙️", "Settings"]];
const isWide = () => window.matchMedia("(min-width: 900px)").matches;
const drawerIsOpen = () => (isWide() ? !document.body.classList.contains("dockoff") : document.body.classList.contains("draweropen"));
function drawer(open) {
  if (isWide()) { document.body.classList.toggle("dockoff", !open); if (S && S.settings) { S.settings.dockoff = !open; save(); } }
  else document.body.classList.toggle("draweropen", !!open);
}
function renderDrawer() {
  const el = document.getElementById("drawer");
  if (!el) return;
  const has = S.active && PLAN[S.active];
  if (S.settings.dockoff) document.body.classList.add("dockoff");
  Morph.into(el, has ? `<div class="dhead" data-act="tab" data-v="profile">${avatarHtml(46)}<div><b>${esc(S.active)}</b><span>View profile ›</span></div></div>
    <div class="dsec">${NAV_TABS.map(([id, ic, lb]) => `<button class="ditem ${id === UI.tab ? "on" : ""}" data-act="tab" data-v="${id}"><span class="dic">${icon(ic, 20, 2.1)}</span>${lb}</button>`).join("")}</div>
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
