/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Tester snapshot sharing: daily (11 pm) upload of all app data + progress photos to a private GitHub repo,
 * using a token the tester pastes once (fine-grained, limited to that repo). Off until the tester consents.
 * The token never leaves this phone except in the Authorization header to api.github.com. */
const SYNC_DEFAULT_REPO = "amanpathaksfdev/fitplan-snapshots";
const syncCfg = () => (S.settings.sync = S.settings.sync || { repo: SYNC_DEFAULT_REPO, token: "", name: "", on: false, photos: true, sent: [], last: null, error: "" });
const safeName = n => String(n || "tester").normalize("NFKD").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "tester";
/** App state without secrets: used for every backup, snapshot and upload. */
function scrubbed(st) {
  const c = JSON.parse(JSON.stringify(st || S));
  if (c.settings && c.settings.sync) c.settings.sync = { ...c.settings.sync, token: "" };
  return c;
}
/** Daily at 11 pm local; if that moment was missed (app closed), the next open catches up. */
const SYNC_HOUR = 23;
function syncDue(last, now = new Date()) {
  const today = L.dateKey(now);
  if (last === today) return false;
  if (!last || last < L.addDays(today, -1)) return true;
  return now.getHours() >= SYNC_HOUR;
}
const b64utf8 = s => { const bytes = new TextEncoder().encode(s); let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin); };
const blobB64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });

const GH = {
  async call(method, path, body) {
    const c = syncCfg(), ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
    let r, text;
    try {
      r = await fetch(`https://api.github.com/repos/${c.repo}${path}`, { method, cache: "no-store", signal: ctl.signal,
        headers: { Authorization: `Bearer ${c.token.trim()}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, body: body ? JSON.stringify(body) : undefined });
      text = await r.text(); // always read the body, so the connection and cache entry are released
    } catch (e) { throw new Error(e.name === "AbortError" ? "GitHub didn't answer in time. Check your internet and try again" : "Couldn't reach GitHub. Check your internet"); }
    finally { clearTimeout(timer); }
    if (r.status === 404 && method === "GET") return null;
    let data = {}; try { data = text ? JSON.parse(text) : {}; } catch (e) { /* not JSON */ }
    if (!r.ok) throw new Error(r.status === 401 ? "Token not accepted (expired or mistyped)" : r.status === 403 || r.status === 404 ? "This token can't write to the snapshots repo" : `GitHub error ${r.status}: ${data.message || ""}`);
    return data;
  },
  /** Create or replace a file. */
  async put(path, b64, message) {
    const enc = path.split("/").map(encodeURIComponent).join("/"), cur = await GH.call("GET", `/contents/${enc}`);
    return GH.call("PUT", `/contents/${enc}`, { message, content: b64, ...(cur && cur.sha ? { sha: cur.sha } : {}) });
  },
};
const Sync = {
  /** Checks the token can push to the repo. */
  async test() {
    const repo = await GH.call("GET", "");
    if (!repo) throw new Error("Repo not found for this token");
    if (repo.permissions && !repo.permissions.push) throw new Error("This token is read-only. It needs Contents: Read and write");
    return repo.full_name;
  },
  /** Uploads this week's data and any photos not sent yet. Returns { photos }. */
  async upload(reason = "manual") {
    const c = syncCfg();
    if (demoMode) throw new Error("Not available in demo mode");
    if (!c.on || !c.token) throw new Error("Turn on sharing and add a token first");
    const who = safeName(c.name || S.active), base = `snapshots/${who}`, day = L.dateKey(new Date());
    await GH.put(`${base}/${day}/data.json`, b64utf8(JSON.stringify(scrubbed(), null, 1)), `${who}: ${reason} snapshot ${day}`);
    const sent = await Sync.pushPhotos();
    c.last = day; c.error = ""; save();
    return { photos: sent };
  },
  /** Uploads every photo not sent yet (one at a time, never twice at once). Returns how many went up. */
  pushPhotos() {
    if (Sync._busy) return Sync._busy;
    const c = syncCfg();
    if (demoMode || !c.on || !c.token || c.photos === false) return Promise.resolve(0);
    const who = safeName(c.name || S.active);
    Sync._busy = (async () => {
      let sent = 0;
      const all = await PDB.all().catch(() => []), done = new Set(c.sent || []);
      for (const p of all.filter(x => !done.has(x.id) && x.blob)) { // full stored quality (up to 1600 px, JPEG 88%)
        await GH.put(`snapshots/${who}/photos/${safeName(p.id)}-${p.date}-${safeName(p.pose)}.jpg`, await blobB64(p.blob), `${who}: photo ${p.date} ${p.pose}`);
        c.sent = (c.sent || []).concat(p.id); sent++; save();
      }
      return sent;
    })().finally(() => { Sync._busy = null; });
    return Sync._busy;
  },
  /** Right after a photo is saved: send it now; if that fails it stays queued for the next try. */
  photoSaved() {
    const c = syncCfg();
    if (demoMode || !c.on || !c.token) return;
    Sync.pushPhotos().then(n => { if (n) { c.error = ""; save(); } }).catch(e => { c.error = e.message; save(); });
  },
  /** Daily, without a tap: on app start, every minute while open, and when the app comes back to the front. */
  auto() {
    const c = syncCfg();
    if (demoMode || !c.on || !c.token || !navigator.onLine || Sync._up) return;
    if (!syncDue(c.last)) return;
    if (Sync._failAt && Date.now() - Sync._failAt < 15 * 60000) return; // after an error, retry every 15 min, not every minute
    Sync._up = true;
    Sync.upload("daily").then(() => { Sync._failAt = 0; }).catch(e => { Sync._failAt = Date.now(); c.error = e.message; save(); }).finally(() => { Sync._up = false; });
  },
};
function syncCard() {
  const c = syncCfg();
  return `<div class="card"><h2>🧪 Debug data</h2>
    <label class="small" style="display:block"><input type="checkbox" data-sync="on" ${c.on ? "checked" : ""}> Share debug data with the developer</label>
    <div class="tiny mut" style="margin-top:2px">Daily at 11 pm, used only to test and improve FitPlan.</div>
    <div class="grid2" style="margin-top:8px"><div><label class="f">Name (folder)</label><input data-sync="name" value="${esc(c.name || S.active || "")}" placeholder="name"></div>
      <div><label class="f">Repo</label><input data-sync="repo" value="${esc(c.repo)}"></div></div>
    <label class="f" style="margin-top:8px">Token</label><input type="password" data-sync="token" value="${esc(c.token)}" placeholder="github_pat_…" autocomplete="off">
    <div class="row wrap" style="margin-top:8px"><button class="btn sec sm" data-act="syncTest">Test connection</button><button class="btn sm okb" data-act="syncNow" ${c.on && c.token ? "" : "disabled"}>Upload now</button></div>
    <div class="tiny ${c.error ? "" : "mut"}" style="margin-top:6px${c.error ? ";color:var(--bad)" : ""}">${c.error ? "⚠️ " + esc(c.error) : c.last ? `Last shared ${esc(fmtDate(c.last))}` : "Not shared yet"}</div></div>`;
}
window.addEventListener("online", () => { if (S && S.settings) { Sync.photoSaved(); Sync.auto(); } }); // retry queued photos when back online
setInterval(() => { if (S && S.settings) Sync.auto(); }, 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden && S && S.settings) { Sync.photoSaved(); Sync.auto(); } });
