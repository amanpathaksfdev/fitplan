/* Gritlab (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* App start-up: runs after every other script has loaded. */
// Keep reminders fresh while the app stays open on Today.
setInterval(() => { if (autoSkipMeals()) { save(); if (!document.querySelector("#sheet .sheet") && (UI.tab === "today" || UI.tab === "eat")) render(); } }, 60000);
setInterval(() => { if (UI.tab === "today" && UI.viewDate === TODAY) { const rb = document.getElementById("remindbox"); if (rb) { const t = document.createElement("div"); t.innerHTML = reminderBox(); decorate(t); Morph.into(rb, t.innerHTML); const sm = document.getElementById("attn-sum"); if (sm) Morph.into(sm, attnSummary(TODAY)); } } }, 60000);
if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => S.settings.theme === "auto" && applyTheme());

S = demoMode ? makeDemo() : load();
if (params.get("who") && PLAN[params.get("who")]) S.active = params.get("who");
// Step sync link: …/index.html?steps=8423 saves today's steps, then cleans the address bar.
const linkSteps = parseSteps(params.get("steps"));
if (linkSteps != null) {
  setSteps(TODAY, linkSteps);
  setTimeout(() => toast(`👟 ${linkSteps.toLocaleString("en-IN")} steps saved for today`), 300);
  params.delete("steps"); window.history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params : "") + location.hash);
}
if (params.get("theme")) S.settings.theme = params.get("theme");
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
// Every person's plan is generated from their setup answers on start-up.
if (!demoMode) Object.keys(S.profiles).forEach(n => { if (S.profiles[n].profile) PLAN[n] = buildPlan(S.profiles[n].profile); });
if (S.settings.me && PLAN[S.settings.me]) S.active = S.settings.me;
if (!PLAN[S.active]) S.active = Object.keys(PLAN)[0] || S.active;
document.addEventListener("visibilitychange", () => { if (!document.hidden && UI.tab === "today" && S.active && PLAN[S.active] && !document.querySelector("#sheet .sheet")) render(); });
Router.init();
render();
// First launch (or a profile without answers): the setup wizard is the first screen.
if (!demoMode && !PLAN[S.active]) openWizard(S.settings.me || Object.keys(S.profiles).find(n => !S.profiles[n].profile) || null);
Backup.auto();
if (!demoMode && PRE_UPGRADE) Backup.keepRaw(PRE_UPGRADE, "before upgrade to data format " + Data.SCHEMA).catch(() => {}).then(() => { PRE_UPGRADE = null; save(); });
window.__fitplan = { state: () => S, render };
