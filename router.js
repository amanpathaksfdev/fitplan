/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Hash routes (#/train/mobility) over the existing UI.tab views. Back closes sheets, a refresh keeps your place, and ?tab= links still work. */
const Router = (() => {
  const PATH = { today: "today", eat: "meals", week: "meals/week", recipes: "meals/recipes", supps: "meals/supplements", train: "train", mobility: "train/mobility", stats: "performance", trends: "performance/trends", body: "performance/progress", profile: "me", posing: "me/posing", health: "me/health", budget: "me/budget", data: "me/data" };
  const BY_PATH = Object.fromEntries(Object.entries(PATH).map(([k, v]) => [v, k]));
  const LEGACY = { money: "budget", progress: "body", "progress/stats": "stats", "train/posing": "posing", me: "profile", workout: "train", food: "eat" };
  let cur = null; // path currently in the address bar
  const tabOf = s => {
    s = String(s || "").replace(/^#?\/?/, "").replace(/\/+$/, "").toLowerCase();
    return BY_PATH[s] || (PATH[s] && s) || LEGACY[s] || BY_PATH[s.split("/")[0]] || null;
  };
  const urlFor = tab => { const q = new URLSearchParams(location.search); q.delete("tab"); return location.pathname + (q.toString() ? "?" + q : "") + "#/" + (PATH[tab] || "today"); };
  const hist = (fn, state, url) => { try { history[fn](state, "", url); } catch (e) { /* sandboxed or file:// */ } };
  const sheetOpen = () => !!document.querySelector("#sheet .sheet");
  return {
    tabOf,
    init() {
      try { history.scrollRestoration = "manual"; } catch (e) { /* older browsers */ }
      UI.tab = tabOf(location.hash) || tabOf(params.get("tab")) || "today";
      cur = PATH[UI.tab];
      hist("replaceState", { fp: 1 }, urlFor(UI.tab));
      window.addEventListener("popstate", Router.onPop);
    },
    /** Keeps the address bar in step with UI.tab: a new page is a new history entry. */
    sync() {
      const p = PATH[UI.tab] || "today";
      if (p === cur) return;
      cur = p;
      hist("pushState", { fp: 1 }, urlFor(UI.tab));
    },
    /** One history entry per open sheet, so the phone's Back closes it instead of leaving the page. */
    sheetOpened() {
      if (UI.wiz || (history.state && history.state.sheet)) return;
      hist("pushState", { fp: 1, sheet: 1 }, location.href);
    },
    /** Sheet closed by the app: drop its history entry unless something else took over in the meantime. */
    sheetClosed() {
      setTimeout(() => { if (history.state && history.state.sheet && !sheetOpen()) history.back(); }, 0);
    },
    onPop(e) {
      if (UI.wiz) return;
      if (sheetOpen()) { if (UI.flow) actions.flowClose(); else { closeSheet(); render(); } return; }
      if (e.state && e.state.sheet) { history.back(); return; }
      const t = tabOf(location.hash) || "today";
      cur = PATH[t];
      if (location.hash !== "#/" + PATH[t]) hist("replaceState", { fp: 1 }, urlFor(t));
      document.body.classList.remove("draweropen");
      if (t !== UI.tab) { UI.tab = t; UI.trainDay = null; render(); window.scrollTo(0, 0); }
    },
  };
})();
