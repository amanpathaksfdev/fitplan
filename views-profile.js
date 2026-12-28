/* Gritlab (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Me pages: profile (photo, details, records), health reports (CBC and more) with history, and data/backups. */
const BLOOD = ["", "A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];
const PERSONAL = [["dob", "Date of birth", "date"], ["blood", "Blood group", "blood"], ["allergies", "Allergies", "text", "e.g. peanuts, penicillin"], ["meds", "Regular medicines", "text", "name + dose"],
  ["notes", "Medical notes", "text", "e.g. past injuries, surgeries"], ["doctor", "Doctor", "text", "name"], ["doctorPhone", "Doctor's phone", "tel"], ["emergency", "Emergency contact", "text", "name · relation"], ["emergencyPhone", "Emergency phone", "tel"]];

function avatarHtml(size = 84) {
  const a = D().avatar, n = (S.active || "?").trim(), ini = n.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  return a ? `<img class="avatar" src="${a}" alt="${esc(n)}" style="width:${size}px;height:${size}px">` : `<div class="avatar ini" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px">${esc(ini)}</div>`;
}
function profileHero() {
  const pr = P().profile || {}, c = P().calc || Profile.targets(pr), w = latest("weight"), st = badgeStats(), keys = Object.keys(D().logs).sort();
  const lvl = strengthRows().filter(r => r.cls && r.cls.index >= 0).sort((a, b) => b.cls.index - a.cls.index)[0];
  return `<div class="card phero"><div class="row" style="gap:14px"><label class="avwrap">${avatarHtml()}<span class="avedit">📷</span><input type="file" id="avatarFile" accept="image/*" class="hide"></label>
    <div style="flex:1;min-width:0"><div class="pname">${esc(S.active)}</div><div class="small mut">${pr.sex === "female" ? "Female" : "Male"} · ${pr.age} yrs · ${pr.height} cm · ${w ? w.value : pr.weight} kg</div>
    <div class="chips" style="margin-top:6px"><span class="chip">BMI ${c.bmi}</span><span class="chip">${esc({ lose: "Losing fat", recomp: "Recomp", maintain: "Maintaining", gain: "Building muscle" }[pr.goal] || "")} → ${pr.targetWeight} kg</span></div></div></div>
    <div class="pstats">${[["🔥", st.streak, "best streak"], ["🏋️", st.workouts, "workouts"], ["🏆", st.prs, "PRs"], ["⚖️", st.kgLost ? `−${st.kgLost}` : "0", "kg lost"]].map(([e, v, l]) => `<div><span>${e}</span><b>${v}</b><i>${l}</i></div>`).join("")}</div>
    <div class="tiny mut" style="margin-top:8px">${keys.length ? `Tracking since ${esc(fmtDate(keys[0]))} · ${keys.length} days logged` : "Start logging to build your history"}${lvl ? ` · Strongest: ${esc(lvl.name)} (${esc(lvl.cls.level)})` : ""}</div>
    <div class="row wrap" style="margin-top:10px"><button class="btn sm" data-act="editProfile">✎ Edit profile & plan</button><a class="btn sec sm" href="${waLink(profileShareText())}" target="_blank" rel="noopener">📤 Share progress</a></div></div>`;
}
function profileShareText() {
  const st = badgeStats(), w = latest("weight");
  return `💪 ${S.active}'s Gritlab progress\n🔥 Best streak: ${st.streak} days\n🏋️ Workouts: ${st.workouts}\n🏆 PRs: ${st.prs}${st.kgLost ? `\n⚖️ Lost ${st.kgLost} kg` : ""}${w ? `\nNow: ${w.value} kg` : ""}`;
}
function personalCard() {
  const p = D().personal || {};
  return `<div class="card"><h2>🪪 Personal & medical details</h2><div class="tiny mut" style="margin:-4px 0 8px">Handy at a clinic or in an emergency. Stays on this phone.</div>
    <div class="grid2">${PERSONAL.map(([f, l, type, ph]) => `<div${type === "text" && f !== "doctor" && f !== "emergency" ? ' style="grid-column:span 2"' : ""}><label class="f">${l}</label>${type === "blood"
      ? `<select data-personal="${f}">${BLOOD.map(b => `<option ${p[f] === b ? "selected" : ""} value="${b}">${b || "—"}</option>`).join("")}</select>`
      : `<input type="${type}" data-personal="${f}" value="${esc(p[f] || "")}" placeholder="${esc(ph || "")}"${type === "tel" ? ' inputmode="tel"' : ""}>`}</div>`).join("")}</div>
    ${(P().profile.conditions || []).length ? `<div class="tiny mut" style="margin-top:8px">Conditions from your setup: ${(P().profile.conditions || []).map(c => esc(Profile.CONDITIONS[c] || c)).join(", ")}</div>` : ""}</div>`;
}
// ---------- health reports ----------
const reports = () => (D().reports = D().reports || []);
/** Every reading of a test, oldest first: saved reports plus older single values from the Health tab. */
function testHistory(id) {
  const pts = reports().filter(r => r.values[id] != null && r.values[id] !== "").map(r => ({ date: r.date, value: Number(r.values[id]), lab: r.lab }));
  const t = (D().tests || {})[id];
  if (t && t.value != null && t.value !== "" && !pts.some(p => p.date === (t.date || TODAY))) pts.push({ date: t.date || TODAY, value: Number(t.value) });
  const def = Health.TESTS.find(x => x.id === id) || {};
  return pts.map(p => ({ ...p, value: def.norm ? def.norm(p.value) : p.value })).sort((a, b) => (a.date < b.date ? -1 : 1));
}
function reportsCard() {
  const pr = P().profile || {}, n = reports().length;
  const panel = pnl => {
    const rows = pnl.tests.map(id => ({ def: Health.TESTS.find(t => t.id === id), h: testHistory(id) })).filter(x => x.def && x.h.length);
    if (!rows.length) return "";
    return `<h3>${esc(pnl.name)}</h3>${rows.map(({ def, h }) => { const last = h[h.length - 1], prev = h[h.length - 2], it = Health.interpret(def.id, last.value, pr), d = prev ? last.value - prev.value : 0;
      return `<div class="item" data-act="testOpen" data-id="${def.id}"><div class="body"><b class="small">${esc(def.name)}</b> ${it ? `<span class="badge ${it.level}">${esc(it.label)}</span>` : ""}<div class="tiny mut">${esc(shortDate(last.date))}${h.length > 1 ? ` · ${h.length} readings` : ""}</div></div>
        <div class="kc"><b>${r1(last.value)}</b> <span class="tiny">${esc(def.unit)}</span>${prev ? `<br><span class="tiny ${Math.abs(d) < 1e-9 ? "" : ""}">${d > 0 ? "▲" : d < 0 ? "▼" : "="} ${r1(Math.abs(d))}</span>` : ""}</div></div>`; }).join("")}`;
  };
  const body = Health.PANELS.map(panel).join("");
  return `<div class="card"><h2>🧪 Health reports <button class="chip" data-act="repNew">＋ Add report</button></h2>
    <div class="tiny mut" style="margin:-4px 0 6px">Blood tests over time: CBC, vitamins, sugar, lipids, liver, kidney, thyroid and hormones. Tap a test for its trend.</div>
    ${body || `<div class="note info">No results yet. Tap <b>＋ Add report</b> and type in the numbers from your lab report. Fill only what you have.</div>`}
    ${n ? `<h3>Reports (${n})</h3>${reports().slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map(r => `<div class="item" data-act="repEdit" data-id="${r.id}"><div class="body small"><b>${esc(fmtDate(r.date))}</b>${r.lab ? ` · ${esc(r.lab)}` : ""}<div class="tiny mut">${Object.values(r.values).filter(v => v !== "" && v != null).length} results</div></div><span class="mut">›</span></div>`).join("")}` : ""}
    <p class="tiny mut">Ranges are typical Indian lab references; your lab's own range wins. Not medical advice.</p></div>`;
}
function healthReportSheet(id) {
  const r = id ? reports().find(x => x.id === id) : { id: "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: TODAY, lab: "", values: {} }, pr = P().profile || {};
  UI.repDraft = JSON.parse(JSON.stringify(r)); UI.repDraft.isNew = !id;
  openSheet(`<div class="row between"><h2 style="margin:0">🧪 ${id ? "Edit report" : "New report"}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="grid2" style="margin-top:8px"><div><label class="f">Report date</label><input type="date" id="rep-date" value="${esc(r.date)}"></div><div><label class="f">Lab (optional)</label><input id="rep-lab" value="${esc(r.lab || "")}" placeholder="e.g. Thyrocare"></div></div>
    <div class="tiny mut" style="margin:6px 0">Fill in only the tests on your report. Values in other units (like platelets in lakh) are converted.</div>
    ${Health.PANELS.map((p, i) => `<details ${i === 0 || p.tests.some(t => r.values[t] != null) ? "open" : ""} class="reppanel"><summary>${esc(p.name)}</summary>${p.tests.map(t => { const def = Health.TESTS.find(x => x.id === t), v = r.values[t];
      return `<div class="row between" style="margin:6px 0"><label class="small" style="flex:1">${esc(def.name)} <span class="tiny mut">${esc(def.unit)}</span></label><input type="number" inputmode="decimal" step="any" data-rep="${t}" value="${v == null ? "" : v}" style="width:110px"></div>`; }).join("")}</details>`).join("")}
    <button class="btn full okb" style="margin-top:10px" data-act="repSave">Save report</button>${id ? '<button class="btn full danger" style="margin-top:6px" data-act="repDel">Delete report</button>' : ""}`);
}
function testSheet(id) {
  const def = Health.TESTS.find(t => t.id === id), h = testHistory(id), pr = P().profile || {}, rng = def.ranges(pr), good = rng.filter(([, l]) => l === "good");
  const lo = (() => { const i = rng.findIndex(([, l]) => l === "good"); return i > 0 ? rng[i - 1][0] : null; })(), hi = good.length ? good[good.length - 1][0] : null;
  const lines = [lo, hi].filter(v => v != null && isFinite(v)).map((v, i) => ({ value: v, color: "#12b886", label: i === 0 && lo != null ? `low ${v}` : `high ${v}` }));
  openSheet(`<div class="row between"><h2 style="margin:0">${esc(def.name)}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="small mut" style="margin:4px 0 8px">${esc(def.why)}</div>
    ${h.length > 1 ? lineChart({ from: h[0].date, to: h[h.length - 1].date, series: [{ points: h, color: accent(), dots: true }], hlines: lines }) : ""}
    <table><tr><th>Date</th><th class="r">${esc(def.unit)}</th><th class="r">Result</th></tr>${h.slice().reverse().map(p => { const it = Health.interpret(id, p.value, pr); return `<tr><td>${esc(fmtDate(p.date))}${p.lab ? ` <span class="tiny mut">${esc(p.lab)}</span>` : ""}</td><td class="r">${r1(p.value)}</td><td class="r">${it ? `<span class="badge ${it.level}">${esc(it.label)}</span>` : ""}</td></tr>`; }).join("")}</table>
    <p class="tiny mut">Normal range shown is for ${pr.sex === "female" ? "women" : "men"}${lo != null || hi != null ? `: ${lo != null ? lo : "–"} to ${hi != null && isFinite(hi) ? hi : "–"} ${esc(def.unit)}` : ""}. Retest about every ${def.months} months.</p>`);
}

// ---------- data ----------
function dataCard() {
  const s = S.settings;
  return `<div class="card"><h2>💾 Data & backups</h2>
    <div class="small">Your data lives only on this phone. ${s.persisted ? "✅ The browser won't clear it on its own." : "Install the app to your home screen so the browser keeps your data safe."}</div>
    <div class="grid2" style="margin-top:8px">${kpi("Last saved to phone", s.lastFileBackup ? shortDate(s.lastFileBackup) : "never", s.lastFileBackup && L.addDays(s.lastFileBackup, 7) > TODAY ? "up to date" : "due")}${kpi("Auto snapshot", s.lastSnap ? shortDate(s.lastSnap) : "—", "weekly, in the app")}</div>
    ${(() => { const u = storageUsage(); return `<div class="tiny mut" style="margin-top:8px">Storage used: ${u.kb >= 1024 ? (u.kb / 1024).toFixed(1) + " MB" : u.kb + " KB"} of about 5 MB (${u.pct}%). Photos are stored separately.</div><div class="bar" style="height:6px;margin-top:3px"><i class="${u.pct > 80 ? "over bad" : "ok"}" style="width:${Math.max(1, u.pct)}%"></i></div>`; })()}
    <div class="row wrap" style="margin-top:10px"><button class="btn okb" data-act="saveBackup">💾 Save backup to phone</button><label class="btn sec">⬆ Restore from file<input type="file" id="importFile" accept="application/json,.json" class="hide"></label></div>
    <div class="tiny mut" style="margin-top:6px">Saving opens your phone's share sheet: choose <b>Save to Files</b> (iPhone) or <b>Drive / Files</b> (Android), or send it to yourself on WhatsApp. Progress photos are included. The app reminds you every week.</div>
    <details style="margin-top:8px"><summary>Automatic snapshots (last 8 weeks)</summary><div id="snaplist" data-async class="small mut" style="margin-top:6px">Loading…</div></details>
    <div class="row wrap" style="margin-top:10px"><button class="btn ghost sm" data-act="ics">📅 Calendar reminders</button><button class="btn ghost sm" data-act="export">⬇ Data only (no photos)</button></div></div>`;
}
function loadSnaps() {
  const el = document.getElementById("snaplist");
  if (!el) return;
  Backup.list().then(list => { el.innerHTML = list.length ? list.map(x => `<div class="row between" style="padding:4px 0"><span>${esc(fmtDate(x.date.slice(0, 10)))} <span class="tiny">(${esc(x.reason)})</span></span><button class="chip" data-act="snapRestore" data-v="${x.date}">Restore</button></div>`).join("") : "None yet. The first one is taken automatically this week."; });
}
function viewProfile() { return profileHero() + suppNeedCard(true) + personalCard() + groupCard(); }
function settingsCard() {
  return `<div class="card"><h2>⚙️ Settings</h2><div class="small mut">Plan start, goal and daily targets, look and theme, water and wrap-up reminders, food costs, tour and install help.</div>
    <button class="btn full" style="margin-top:8px" data-act="settings">Open settings</button></div>`;
}
function viewData() { return settingsCard() + dataCard(); }
