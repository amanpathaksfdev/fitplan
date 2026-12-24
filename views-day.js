/* Today and Train views. */
function dateBar(k) {
  const wi = weekInfo(k);
  return `<div class="datebar"><button data-act="day" data-d="-1" aria-label="Previous day">‹</button>
    <div class="d"><b>${fmtDate(k)}${k === TODAY ? " · Today" : ""}</b><span class="small mut">${wi.label}</span>
    ${wi.phLabel ? ` <span class="badge ${wi.ph}">${wi.phLabel}</span>` : ""}${k !== TODAY ? ` <a href="#" data-act="today">Go to today</a>` : ""}</div>
    <button data-act="day" data-d="1" aria-label="Next day">›</button></div>`;
}

function scoreBox(k) {
  const dp = dayPlan(k), sc = L.dailyScore(dp, getLog(k), targets());
  return `<div class="score">${ring(sc.score)}<div><div class="small mut" style="margin-bottom:5px">Daily score: ${dp.tag}${dp.gym ? " day" : ""}</div>
    <div class="chips">${sc.checks.map(c => `<span class="chip ${c.ok ? "ok" : "no"}">${c.ok ? "✓" : "✗"} ${c.label}</span>`).join("")}</div></div></div>`;
}

function nutriBox(k) {
  const t = targets(), tot = L.dayTotals(dayPlan(k), getLog(k));
  return `<div class="row between small"><span><b>Calories</b> ${tot.kcal} / ${t.kcal} kcal</span><span class="mut">range ${t.kcalLo}–${t.kcalHi}</span></div>
    ${bar(tot.kcal, t.kcal, { okAt: t.kcalLo, over: t.kcalHi })}
    <div class="row between small" style="margin-top:8px"><span><b>Protein</b> ${r1(tot.protein)} / ${t.protein} g</span><span class="mut">minimum ${t.proteinMin} g</span></div>
    ${bar(tot.protein, t.protein, { okAt: t.proteinMin })}${D().adjust.kcalDelta ? `<div class="tiny mut">Calories adjusted ${D().adjust.kcalDelta > 0 ? "+" : ""}${D().adjust.kcalDelta} kcal from check-ins</div>` : ""}`;
}

function reminderBox() {
  if (UI.viewDate !== TODAY) return "";
  const now = new Date(), r = L.reminders(reminderItems(TODAY), now.getHours() * 60 + now.getMinutes());
  const nowM = now.getHours() * 60 + now.getMinutes(), nowAdj = nowM < 300 ? nowM + 1440 : nowM;
  const inTxt = it => { const d = L.minutesOf(it.time) - nowAdj; return d >= 60 ? `in ${Math.floor(d / 60)} h ${d % 60} min` : `in ${d} min`; };
  return `<h2>⏰ Reminders</h2>${r.overdue.length ? r.overdue.slice(-3).map(it => `<div class="item"><div class="t">${esc(it.time)}</div>
      <div class="body"><b>${esc(it.title)}</b>${it.detail ? `<div class="${it.kind === "meal" ? "supp" : "tiny mut"}">${it.kind === "meal" ? "💊 " : ""}${esc(it.detail)}</div>` : ""}</div>
      <button class="btn sm sec" data-act="doneRem" data-kind="${it.kind}" data-i="${it.i == null ? "" : it.i}">${{ weigh: "Log", water: "+250 ml", steps: "📋 Steps" }[it.kind] || "Done"}</button></div>`).join("")
    : `<div class="small" style="color:var(--ok)">✓ All caught up</div>`}
    ${r.next ? `<div class="small mut" style="margin-top:6px">Next: <b>${esc(r.next.time)} ${esc(r.next.title)}</b> ${inTxt(r.next)}${r.next.detail ? ` · ${r.next.kind === "meal" ? "💊 " : ""}${esc(r.next.detail)}` : ""}</div>` : ""}
    <div class="tiny mut" style="margin-top:6px">Want phone alarms? ⚙ Settings → <b>Add reminders to calendar</b>.</div>`;
}

function foodResults(q) {
  const mine = D().customFoods.map(f => ({ ...f, tags: "my food " + (f.tags || "") }));
  const list = L.searchFoods(mine.concat(FOODS), q, 25);
  if (!q) return "";
  if (!list.length) return `<div class="small mut" style="padding:6px 0">No match. Add it below as your own food.</div>`;
  return list.map(f => `<div class="item"><div class="body"><b>${esc(f.name)}</b>${/my food/.test(f.tags) ? ' <span class="badge">mine</span>' : ""}
      <div class="tiny mut">${esc(f.serving || "")} · ${f.kcal} kcal · ${f.protein} g protein</div></div>
      <div class="addm">${[0.5, 1, 2].map(m => `<button class="chip" data-act="addFood" data-name="${esc(f.name)}" data-m="${m}">${m === 0.5 ? "½" : "×" + m}</button>`).join("")}</div></div>`).join("");
}

function viewToday() {
  const k = UI.viewDate, l = getLog(k), dp = dayPlan(k), t = targets(), wo = P().workouts[L.weekdayKey(k)];
  const supps = L.supplementItems(dp), vd = L.vitaminD(D().vitD, k), vdToday = D().vitD.includes(k);
  const recent = D().recentFoods.length ? D().recentFoods : ["Boiled egg", "Whey protein", "Banana", "Roti / phulka", "Dal tadka / yellow dal", "Chai with sugar"];
  let h = dateBar(k);
  if (k === TODAY) h += `<div class="card" id="remindbox">${reminderBox()}</div>`;
  h += `<div class="card" id="scorebox">${scoreBox(k)}</div>`;
  h += `<div class="card"><h2>Quick log</h2><div class="grid2">
    <div><label class="f">Water (target ${t.water} L)</label><div class="stepper"><button data-act="water" data-d="-0.25">−</button><span class="v">${(l.water || 0).toFixed(2)} L</span><button data-act="water" data-d="0.25">+</button></div></div>
    <div><label class="f">Steps (target ${Number(t.steps).toLocaleString("en-IN")})</label><div class="row" style="gap:4px"><input type="number" inputmode="numeric" data-field="steps" value="${l.steps || ""}" placeholder="0"><button class="btn sec sm" style="flex:none" data-act="pasteSteps" title="Paste steps copied by your Health shortcut">📋</button></div></div>
    <div><label class="f">Sleep last night (h)</label><input type="number" inputmode="decimal" step="0.25" data-field="sleep" value="${l.sleep || ""}" placeholder="${t.sleep}"></div>
    <div><label class="f">Morning weight (kg)</label><input type="number" inputmode="decimal" step="0.1" data-field="weight" value="${l.weight || ""}" placeholder="kg"></div></div></div>`;
  h += `<div class="card" id="nutribox">${nutriBox(k)}</div>`;
  h += `<div class="card"><h2>Meals <span class="badge">${dp.tag}</span></h2>${dp.meals.map((m, i) => {
    if (!m.kcal && !m.protein) return "";
    const on = !!l.meals[i];
    return `<div class="item ${on ? "done" : ""}" data-act="meal" data-i="${i}">${chk(on)}<div class="t">${esc(m.time)}</div>
      <div class="body"><b>${esc(m.meal)}</b>${m.edited ? ' <span class="badge">edited</span>' : ""}<div class="small">${esc(m.desc)}</div></div><div class="kc">${m.kcal} kcal<br>${m.protein} g</div></div>`;
  }).join("")}</div>`;
  h += `<div class="card"><h2>Add food</h2><input id="food-q" placeholder="🔍 Search 230+ foods: paneer, roti, egg, biryani…" autocomplete="off">
    <div class="results" id="food-results"></div>
    <div class="tiny mut" style="margin:8px 0 4px">Recent</div><div class="chips">${recent.map(n => `<button class="chip" data-act="addFood" data-name="${esc(n)}" data-m="1">+ ${esc(n)}</button>`).join("")}</div>
    <details><summary>Add your own food</summary><div class="row" style="margin-top:6px"><input id="xf-name" placeholder="Food"><input id="xf-kcal" type="number" inputmode="numeric" placeholder="kcal" style="flex:0 0 76px"><input id="xf-p" type="number" inputmode="numeric" placeholder="prot g" style="flex:0 0 76px"></div>
      <div class="row between" style="margin-top:6px"><label class="small"><input type="checkbox" id="xf-save"> Save to my foods</label><button class="btn" data-act="addExtra">Add</button></div></details>
    ${(l.extra || []).map((f, i) => `<div class="item"><div class="body small">${esc(f.name)}</div><div class="kc">${f.kcal} kcal · ${f.protein} g</div><button class="chip" data-act="delExtra" data-i="${i}">✕</button></div>`).join("")}</div>`;
  h += `<div class="card"><h2>Supplements</h2>${supps.length ? supps.map(s => {
    const on = !!l.supps[s.key];
    return `<div class="item ${on ? "done" : ""}" data-act="supp" data-key="${esc(s.key)}">${chk(on)}<div class="t">${esc(s.time)}</div><div class="body supp">${esc(s.label)}</div></div>`;
  }).join("") : `<div class="mut small">No supplements scheduled.</div>`}
    <div class="note ${vd.due && !vdToday ? "warn" : "info"}" style="margin:10px 0 0"><b>Vitamin D3 60K:</b> ${vd.phase} · ${vdToday ? "✓ taken today" : vd.due ? "<b>due today</b>" : `next on ${fmtDate(vd.next)}`}${vd.retest ? ` · ${vd.retest}` : ""}
      <div style="margin-top:6px"><button class="btn sec sm" data-act="vitd">${vdToday ? "Undo today's dose" : "I took D3 60K today"}</button></div></div></div>`;
  h += `<div class="card"><h2>Workout ${wo ? `<span class="badge ${l.workout.done ? "good" : ""}">${l.workout.done ? "Done ✓" : "To do"}</span>` : ""}</h2>
    ${wo ? `<div><b>${esc(wo.title)}</b> · <span class="mut small">${esc(wo.tag)}</span></div><div class="small mut">${wo.exercises.length} exercises · 21:30–23:00</div>
    <button class="btn full" style="margin-top:8px" data-act="tab" data-v="train">Open workout →</button>` : `<div class="small">Rest day: 8–10k steps + 15-min stretch.</div>`}</div>`;
  h += `<div class="card"><h2>Notes</h2><textarea data-field="notes" rows="2" placeholder="Energy, hunger, soreness…">${esc(l.notes || "")}</textarea></div>`;
  return h;
}

function viewTrain() {
  const k = UI.viewDate, dk = UI.trainDay || L.weekdayKey(k), wo = P().workouts[dk], wi = weekInfo(k), l = getLog(k);
  let h = dateBar(k);
  h += `<div class="row between" style="margin-bottom:10px"><div class="chips">${WEEK.map(d => `<button class="chip ${d === dk ? "sel" : ""}" data-act="trainDay" data-v="${d}">${d}</button>`).join("")}</div>
    <button class="btn sec sm" data-act="plates">🧮 Plates</button></div>`;
  if (dk !== L.weekdayKey(k)) h += `<div class="note info">Showing ${dk}'s workout. Sets you log are saved to <b>${fmtDate(k)}</b>.</div>`;
  if (wi.ph === "ramp") h += `<div class="note"><b>Ramp-in week:</b> 1 set fewer than normal, stop with 2–3 reps in the tank.</div>`;
  if (wi.ph === "deload") h += `<div class="note info"><b>Deload week:</b> half the sets, about 10% lighter. Recover and come back stronger.</div>`;
  if (!wo) return h + `<div class="card"><h2>Rest day</h2><p class="small">8–10k steps plus a 15-min follow-along stretch.</p><a href="https://www.youtube.com/watch?v=L_xrDAtykMI" target="_blank" rel="noopener">▶ 15-min stretch (Tom Merrick)</a></div>`;
  h += `<div class="card"><h2>${esc(wo.title)} <span class="badge">${esc(wo.tag)}</span></h2><div class="small mut">Log reps and the rest timer starts automatically. 🏆 = new personal record.</div></div>`;
  wo.exercises.forEach(ex => {
    const hist = exHistory(ex.name, k), sug = L.suggestWeight(ex, hist, wi.ph), n = L.setsFor(ex.n, wi.ph);
    const logged = (l.workout.sets || {})[ex.name] || [], rows = Math.max(n, logged.length), last = hist[hist.length - 1], unit = ex.unit === "sec" ? " s" : "";
    const plates = platesText(ex, sug.weight);
    h += `<div class="ex"><div class="row between"><div class="nm">${esc(ex.name)}</div><div class="row"><button class="chip" data-act="tStart" data-ex="${esc(ex.name)}">⏱ ${esc(ex.rest)}</button><a href="${esc(ex.video)}" target="_blank" rel="noopener" class="small">▶ Video</a></div></div>
      <div class="small mut">${n} × ${ex.lo}${ex.hi !== ex.lo ? "–" + ex.hi : ""}${unit} · ${esc(ex.cue)}</div>
      <div class="sug">${sug.weight != null ? `Today: <b>${sug.weight} kg${ex.perHand ? " each" : ""}</b> · ${esc(sug.reason)}` : `Today: <b>${esc(ex.startLabel)}</b>`}
        ${plates ? `<div class="tiny plates">🏋️ ${esc(plates)}</div>` : ""}
        <div class="tiny mut">Week-12 target: ${esc(ex.targetLabel)}${last ? ` · Last (${shortDate(last.date)}): ${last.sets.map(s => `${s.w || "BW"}×${s.r}`).join(", ")}` : ""}</div></div>
      <div class="setrow tiny mut"><span></span><span>${ex.kind === "assist" ? "assist kg" : ex.start == null ? "added kg" : "kg"}</span><span>${ex.unit === "sec" ? "seconds" : "reps"}</span><span></span></div>
      ${Array.from({ length: rows }, (_, s) => {
        const v = logged[s] || {}, done = v.r > 0, pr = done && L.isPR(v, hist), wv = v.w != null ? v.w : (sug.weight != null ? sug.weight : "");
        return `<div class="setrow"><span class="n">Set ${s + 1}</span>
          <input type="number" inputmode="decimal" step="0.5" data-set="${esc(ex.name)}|${s}|w" value="${wv}" placeholder="kg">
          <input type="number" inputmode="numeric" data-set="${esc(ex.name)}|${s}|r" value="${v.r || ""}" placeholder="${ex.hi}">${chk(done, pr)}</div>`;
      }).join("")}
      <button class="chip" style="margin-top:6px" data-act="addSet" data-ex="${esc(ex.name)}">+ set</button></div>`;
  });
  h += `<button class="btn full ${l.workout.done ? "sec" : "okb"}" data-act="woDone">${l.workout.done ? "Workout done ✓ (tap to undo)" : "Finish workout ✓"}</button>`;
  return h;
}
