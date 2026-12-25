/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Reschedule a day: gym time today, skip / move / push the week back, or train on a rest day. */
const plannedWd = wd => !!workoutFor(wd);
const shortDay = k => `${L.weekdayKey(k)} ${L.parseKey(k).getDate()}`;
function weekStrip(k, sched) {
  const start = weekStartOf(k);
  return `<div class="wkstrip">${Array.from({ length: 7 }, (_, i) => {
    const d = L.addDays(start, i), src = Sched.sourceOf(sched, d, L.weekdayKey(d), plannedWd), wo = src ? workoutFor(src) : null, l = D().logs[d] || {};
    const moved = src !== (plannedWd(L.weekdayKey(d)) ? L.weekdayKey(d) : null), at = (sched[d] || {}).at;
    return `<div class="wkd ${d === k ? "on" : ""} ${moved ? "moved" : ""} ${wo ? "" : "rest"}"><span>${shortDay(d)}</span><b>${wo ? esc(wo.title) : "Rest"}</b><i>${l.workout && l.workout.done ? "✓" : wo ? esc(at || Sched.gymAt(P().profile)) : "😌"}</i></div>`;
  }).join("")}</div>`;
}
function scheduleSheet() {
  const k = UI.viewDate, sched = schedOf(), s = sched[k] || {}, src = sourceWd(k), wo = workoutOn(k), at = gymAtOn(k), usual = Sched.gymAt(P().profile);
  const rest = Sched.nextRest(sched, k, plannedWd), pushed = Sched.apply(sched, Sched.pushBack(sched, k, plannedWd));
  const pushText = Object.entries(Sched.pushBack(sched, k, plannedWd)).filter(([d]) => d !== k).map(([d, c]) => `${shortDay(d)}: ${c.wo ? esc(workoutFor(c.wo).title) : "rest"}`).join(" · ");
  const start = weekStartOf(k), missed = Array.from({ length: 7 }, (_, i) => L.addDays(start, i)).filter(d => d < k && workoutOn(d) && !((D().logs[d] || {}).workout || {}).done).map(d => sourceWd(d));
  const options = [...new Set(missed.concat(WEEK.filter(plannedWd)))];
  openSheet(`<div class="row between"><h2 style="margin:0">📅 ${esc(fmtDate(k))}</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="small mut" style="margin:4px 0 8px">${wo ? `Planned: <b>${esc(wo.title)}</b> at ${esc(at)}${src !== L.weekdayKey(k) ? ` (moved from ${esc(src)})` : ""}` : "Rest day"}</div>
    ${weekStrip(k, sched)}
    ${wo ? `<h3>⏰ Gym time today</h3><div class="row"><input type="time" data-sched="at" value="${esc(at)}" style="flex:1"><button class="btn sec sm" data-act="schedAtReset" ${s.at ? "" : "disabled"}>Usual (${esc(usual)})</button></div>
      <div class="tiny mut" style="margin-top:4px">Meals, pre- and post-gym snacks and supplement reminders move around the new time, for today only.</div>
      <h3>🚫 Can't make it today?</h3>
      <button class="item act" data-act="schedSkip"><div class="body"><b>Skip it</b><div class="tiny mut">Rest today. The rest of the week stays as planned.</div></div><span class="mut">›</span></button>
      ${rest ? `<button class="item act" data-act="schedMove" data-to="${rest}"><div class="body"><b>Move it to ${esc(fmtDate(rest))}</b><div class="tiny mut">Do ${esc(wo.title)} on your next rest day instead.</div></div><span class="mut">›</span></button>
      <button class="item act" data-act="schedPush"><div class="body"><b>Push the week back a day</b><div class="tiny mut">${pushText}</div></div><span class="mut">›</span></button>` : ""}
      ${(() => { const o = swapOptions(k, sched); return o.length ? `<h3>🔀 Do a different session today</h3><div class="tiny mut" style="margin-bottom:6px">Pick one. The sessions in between follow in order and you see exactly what changes before it is saved.</div>${o.map(x => `<button class="item act" data-act="schedSwapAsk" data-to="${x.d}"><div class="body"><b>${esc(workoutFor(x.s).title)}</b><div class="tiny mut">${esc(workoutFor(x.s).tag)} · planned ${esc(shortDay(x.d))}</div></div><span class="mut">›</span></button>`).join("")}` : ""; })()}`
    : `<h3>💪 Train today?</h3><div class="tiny mut" style="margin-bottom:6px">${missed.length ? "Catch up on a session you missed this week, or pick any workout." : "Pick a workout to do today."}</div>
      ${options.map(wd => `<button class="item act" data-act="schedDo" data-wd="${wd}"><div class="body"><b>${esc(workoutFor(wd).title)}</b> ${missed.includes(wd) ? '<span class="badge warn">missed</span>' : ""}<div class="tiny mut">${esc(workoutFor(wd).tag)} · ${wd}'s session</div></div><span class="mut">›</span></button>`).join("")}`}
    ${Object.keys(s).length ? `<button class="btn ghost full" style="margin-top:10px" data-act="schedReset">↺ Back to the plan for ${esc(L.weekdayKey(k))}</button>` : ""}
    <h3>🔁 Usual gym time</h3><div class="row"><input type="time" id="sc-usual" value="${esc(usual)}" style="flex:1"><button class="btn sm" data-act="schedUsual">Save for every day</button></div>
    <div class="tiny mut" style="margin-top:4px">Each person sets their own time on their phone.</div>`);
}
/** Upcoming sessions (next 6 days) that differ from the one planned on day k, one per distinct session. */
function swapOptions(k, sched) {
  const cur = Sched.sourceOf(sched, k, L.weekdayKey(k), plannedWd), seen = new Set(), out = [];
  for (let i = 1; i <= 6; i++) { const d = L.addDays(k, i), s = Sched.sourceOf(sched, d, L.weekdayKey(d), plannedWd); if (s && s !== cur && !seen.has(s)) { seen.add(s); out.push({ d, s }); } }
  return out;
}
const sessionTag = (sched, d) => { const s = Sched.sourceOf(sched, d, L.weekdayKey(d), plannedWd); return s ? workoutFor(s).tag : null; };
function swapSheet(k, to) {
  const sched = schedOf(), ch = Sched.rotate(sched, k, to, plannedWd), after = Sched.apply(sched, ch), days = Object.keys(ch).sort();
  if (!days.length) return toast("Nothing to swap");
  UI.swapCtx = { k, to };
  const title = (sc, d) => { const s = Sched.sourceOf(sc, d, L.weekdayKey(d), plannedWd); return s ? workoutFor(s).title : "Rest"; };
  const line = (sc, from) => Array.from({ length: 9 }, (_, i) => L.addDays(from, i)).map(d => ({ date: d, tag: sessionTag(sc, d) }));
  const key = c => `${c.a}|${c.b}`, before = new Set(Sched.clashes(line(sched, L.addDays(k, -1))).map(key));
  const clash = Sched.clashes(line(after, L.addDays(k, -1))).filter(c => !before.has(key(c)) && c.b <= L.addDays(to, 1));
  const l = D().logs[k] || {}, logged = l.workout && (l.workout.done || Object.values(l.workout.sets || {}).some(a => (a || []).some(x => x && x.r > 0)));
  const warns = clash.map(c => `<b>${shortDay(c.a)} ${esc(title(after, c.a))}</b> and <b>${shortDay(c.b)} ${esc(title(after, c.b))}</b> would both train ${esc(c.shared.join(", "))} on back-to-back days. Muscles need about 48 hours; a rest day in between is better.`)
    .concat(logged ? [`You have already logged sets on ${shortDay(k)}. They stay saved, but the session for that day changes.`] : [])
    .concat(days.length > 2 ? [`${days.length} days change, not just two. Rest days stay where they are.`] : []);
  openSheet(`<div class="row between"><h2 style="margin:0">🔀 Swap session</h2><button class="chip" data-act="closeSheet">✕</button></div>
    <div class="small mut" style="margin:4px 0 8px">Do <b>${esc(title(after, k))}</b> on ${esc(fmtDate(k))}. The sessions after it follow in order.</div>
    <table class="swaptb"><tr><th>Day</th><th>Was</th><th>Becomes</th></tr>${days.map(d => `<tr><td>${esc(shortDay(d))}</td><td>${esc(title(sched, d))}</td><td><b>${esc(title(after, d))}</b></td></tr>`).join("")}</table>
    ${warns.length ? `<div class="note warn" style="margin-top:10px">⚠️ <b>Heads up</b><ul class="warnl">${warns.map(w => `<li>${w}</li>`).join("")}</ul></div>` : ""}
    <button class="btn full okb" style="margin-top:12px" data-act="schedSwapGo">${warns.length ? "Swap anyway" : "Swap sessions"}</button>
    <button class="btn full ghost" style="margin-top:6px" data-act="schedOpen">Back</button>`);
}
function schedApply(changes, msg) { D().sched = Sched.apply(schedOf(), changes); save(); closeSheet(); render(); toast(msg); }
function schedSetAt(v) {
  const k = UI.viewDate, s = schedOf()[k] = Object.assign(schedOf()[k] || {}, { at: v });
  if (v === Sched.gymAt(P().profile)) delete s.at;
  if (!Object.keys(s).length) delete schedOf()[k];
  save(); render(); scheduleSheet(); toast(`Today's session at ${v}. Meals re-timed`);
}
