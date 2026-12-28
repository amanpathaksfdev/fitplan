/* Gritlab (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Backups: automatic weekly snapshots kept inside the app, a weekly one-tap "save to phone" (share sheet → Files / Drive),
 * and a request for persistent storage so the browser doesn't clear data on its own.
 * Web apps can't write files to the phone silently; saving a file always needs one tap. */
const SNAP_KEEP = 8;
const BDB = {
  db: null,
  open() { return this.db ? Promise.resolve(this.db) : new Promise((res, rej) => { const r = indexedDB.open("fitplan_backups", 1); r.onupgradeneeded = () => r.result.createObjectStore("snaps", { keyPath: "date" }); r.onsuccess = () => { this.db = r.result; res(r.result); }; r.onerror = () => rej(r.error); }); },
  run(mode, fn) { return this.open().then(db => new Promise((res, rej) => { const q = fn(db.transaction("snaps", mode).objectStore("snaps")); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); })); },
};
const Backup = {
  /** Saves today's snapshot of all data (not photos) and keeps the newest 8. */
  snapshot(reason) {
    return BDB.run("readwrite", st => st.put({ date: TODAY, at: new Date().toISOString(), reason: reason || "weekly", data: JSON.stringify(S) }))
      .then(() => BDB.run("readonly", st => st.getAllKeys()))
      .then(keys => Promise.all(keys.sort().reverse().slice(SNAP_KEEP).map(k => BDB.run("readwrite", st => st.delete(k)))))
      .then(() => { S.settings.lastSnap = TODAY; save(); });
  },
  /** Stores the exact saved text from before a data-format upgrade, under today's date plus "u" so weekly snapshots never overwrite it. */
  keepRaw(raw, reason) {
    return BDB.run("readwrite", st => st.put({ date: TODAY + "u", at: new Date().toISOString(), reason: reason || "before upgrade", data: raw }));
  },
  list() { return BDB.run("readonly", st => st.getAll()).then(a => a.sort((x, y) => (x.date < y.date ? 1 : -1))).catch(() => []); },
  restore(date) {
    return BDB.run("readonly", st => st.get(date)).then(snap => {
      if (!snap) throw new Error("Snapshot not found");
      return Backup.snapshot("before restore").then(() => { S = normalize(JSON.parse(snap.data)); save(); });
    });
  },
  /** Once a week (and before risky changes): automatic, no tap needed. */
  auto() {
    if (demoMode || !S.active) return;
    if (!S.settings.lastSnap || L.addDays(S.settings.lastSnap, 7) <= TODAY) Backup.snapshot("weekly").catch(() => {});
    if (navigator.storage && navigator.storage.persist && S.settings.persisted == null)
      navigator.storage.persist().then(ok => { S.settings.persisted = !!ok; save(); }).catch(() => {});
  },
  /** Full backup file: all data plus progress photos (as images inside the file). */
  build(withPhotos) {
    const toUrl = b => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
    const photos = withPhotos ? PDB.all().then(all => Promise.all(all.map(p => toUrl(p.blob).then(url => ({ ...p, blob: undefined, dataUrl: url }))))).catch(() => []) : Promise.resolve([]);
    return photos.then(ph => JSON.stringify({ ...S, photos: ph }));
  },
  /** One tap: share sheet on phones (Save to Files / Google Drive / WhatsApp to yourself), download elsewhere. */
  saveToPhone(withPhotos = true) {
    const name = `Gritlab-backup-${(S.active || "me").replace(/[^A-Za-z0-9]/g, "")}-${TODAY}.json`;
    return Backup.build(withPhotos).then(text => {
      const file = new File([text], name, { type: "application/json" }), done = () => { S.settings.lastFileBackup = TODAY; save(); render(); toast("Backup saved 💾"); };
      if (navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: "Gritlab backup", text: `Gritlab backup ${TODAY}` }).then(done).catch(e => { if (e && e.name !== "AbortError") { download(name, text, "application/json"); done(); } });
      download(name, text, "application/json"); done();
    });
  },
  /** Imports photos carried in a backup file. */
  importPhotos(list) {
    return Promise.all((list || []).filter(p => p && p.dataUrl).map(p => fetch(p.dataUrl).then(r => r.blob()).then(blob => { const { dataUrl, ...rest } = p; return PDB.put({ ...rest, blob }); }))).then(r => r.length);
  },
  due() { return !demoMode && S.active && (!S.settings.lastFileBackup || L.addDays(S.settings.lastFileBackup, 7) <= TODAY) && !(S.settings.backupSnooze && TODAY <= S.settings.backupSnooze) && Object.keys(D().logs).length >= 3; },
};
/** Today-tab nudge when a weekly file backup is due. */
function backupNudge() {
  if (!Backup.due()) return "";
  return `<div class="card bkcard"><h2>💾 Weekly backup</h2><div class="small">${S.settings.lastFileBackup ? `Last saved ${esc(fmtDate(S.settings.lastFileBackup))}.` : "You haven't saved a copy yet."} Save one to your phone (Files or Google Drive), so a lost phone or cleared browser can't wipe your progress.</div>
    <div class="row wrap" style="margin-top:8px"><button class="btn okb" data-act="saveBackup">💾 Save to phone</button><button class="btn ghost" data-act="backupLater">Tomorrow</button></div></div>`;
}
