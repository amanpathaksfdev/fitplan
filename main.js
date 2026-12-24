/* App start-up: runs after every other script has loaded. */
// Keep reminders fresh while the app stays open on Today.
setInterval(() => { if (UI.tab === "today" && UI.viewDate === TODAY) { const rb = document.getElementById("remindbox"); if (rb) rb.innerHTML = reminderBox(); } }, 60000);
if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => S.settings.theme === "auto" && applyTheme());

S = demoMode ? makeDemo() : load();
if (params.get("who") && PLAN[params.get("who")]) S.active = params.get("who");
// Step sync link: …/index.html?steps=8423 saves today's steps, then cleans the address bar.
const linkSteps = parseSteps(params.get("steps"));
if (linkSteps != null) {
  setSteps(TODAY, linkSteps);
  setTimeout(() => toast(`👟 ${linkSteps.toLocaleString("en-IN")} steps saved for today`), 300);
  params.delete("steps"); window.history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params : ""));
}
if (params.get("theme")) S.settings.theme = params.get("theme");
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
if (S.settings.me && PLAN[S.settings.me]) S.active = S.settings.me;
render();
if (!demoMode && !params.get("who") && !S.settings.me) welcomeSheet();
window.__fitplan = { state: () => S, render };
