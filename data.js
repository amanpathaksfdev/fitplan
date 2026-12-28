/* Gritlab (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Data layer: schema version, ordered migrations, stable exercise ids, set records and read-only queries over logs. No DOM.
 * Saved data is one JSON object. `schema` is its format number; every change to that format is a new step in MIGRATIONS,
 * so old backups and old phones always upgrade the same way. */
(function (root) {
  const SCHEMA = 2;

  // ---------- exercise identity ----------
  /** Old id -> current id, for an exercise that is ever renamed, so its history stays in one place. */
  const ALIASES = {};
  const slug = s => String(s == null ? "" : s).normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  /** Stable id for an exercise: from its name, case/punctuation-insensitive ("Band Pull-Apart" and "Band Pull Apart" match). */
  const exId = x => { const id = slug(typeof x === "string" ? x : x && (x.name || x.n)); return ALIASES[id] || id; };

  // ---------- set records ----------
  // A set is { id, w, r, t?, rir?, type? }: w = kg (0 = bodyweight), r = reps (or seconds), t = when it was logged (ms),
  // rir = reps in reserve (0–5), type = "warm" for a warm-up (absent = a working set). Old sets are just { w, r }.
  let seq = 0;
  const newSetId = () => `s${Date.now().toString(36)}${(seq++ % 1296).toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
  const num = v => (Number(v) > 0 ? Number(v) : 0);
  /** Fills in id and time on a set the first time it has reps. Returns the same object. */
  function stamp(set, now) {
    if (!set) return set;
    if (!set.id) set.id = newSetId();
    if (set.r > 0 && !set.t) set.t = now || Date.now();
    return set;
  }
  const RIR_MAX = 5;
  /** Reps in reserve as a clean 0–5 number, or undefined when not given. */
  const cleanRir = v => (v === "" || v == null || !isFinite(Number(v)) ? undefined : Math.max(0, Math.min(RIR_MAX, Math.round(Number(v)))));
  const isWarm = s => !!s && s.type === "warm";

  // ---------- migrations ----------
  /** 1 -> 2: workout sets keyed by exercise id (was the display name), a name registry, and an id on every set. */
  function v2(state) {
    Object.values(state.profiles || {}).forEach(prof => {
      prof.exNames = prof.exNames || {};
      Object.entries(prof.logs || {}).forEach(([date, log]) => {
        const old = log && log.workout && log.workout.sets;
        if (!old || typeof old !== "object") return;
        const out = {};
        Object.entries(old).forEach(([name, arr]) => {
          const id = exId(name);
          if (!id || !Array.isArray(arr)) return;
          if (!prof.exNames[id]) prof.exNames[id] = name;
          const sets = arr.map((s, i) => (s && typeof s === "object" ? (s.id ? s : { id: `${date}:${id}:${i}`, ...s }) : s));
          out[id] = out[id] && out[id].length >= sets.length ? out[id] : sets; // two old names for one exercise on one day: keep the fuller list
        });
        log.workout.sets = out;
      });
    });
  }
  const MIGRATIONS = [null, null, v2]; // index = the schema number the step produces
  /** Upgrades `state` in place to the current schema. Returns { from, to, steps }. Newer-than-known data is left alone. */
  function migrate(state) {
    const from = Number(state && state.schema) || 1;
    if (!state || from >= SCHEMA) return { from, to: from, steps: 0 };
    let v = from;
    while (v < SCHEMA) { v++; if (MIGRATIONS[v]) MIGRATIONS[v](state); }
    state.schema = SCHEMA;
    return { from, to: SCHEMA, steps: SCHEMA - from };
  }

  // ---------- read-only queries (the data-access layer: callers never touch the raw log shape) ----------
  const nameOf = (prof, id) => ((prof && prof.exNames) || {})[id] || id;
  /** The sets logged for an exercise on a date (the array may hold empty slots). */
  const setsOn = (prof, date, ex) => (((((prof && prof.logs) || {})[date] || {}).workout || {}).sets || {})[exId(ex)] || [];
  /** Every exercise logged on a date: [{ id, name, sets }]. */
  function loggedOn(prof, date) {
    const sets = ((((prof && prof.logs) || {})[date] || {}).workout || {}).sets || {};
    return Object.entries(sets).map(([id, arr]) => ({ id, name: nameOf(prof, id), sets: arr || [] }));
  }
  /** Sessions of one exercise before a date, oldest first: [{ date, sets: [counted sets] }]. Warm-ups are left out. */
  function history(prof, ex, beforeKey) {
    const id = exId(ex), logs = (prof && prof.logs) || {};
    return Object.keys(logs).sort().filter(k => k < beforeKey).map(k => {
      const sets = ((((logs[k] || {}).workout || {}).sets || {})[id] || []).filter(x => x && x.r > 0 && !isWarm(x));
      return { date: k, sets };
    }).filter(s => s.sets.length);
  }
  /** Sessions of every exercise: { id: [{ date, sets }] } oldest first, warm-ups left out. */
  function byExercise(prof) {
    const out = {}, logs = (prof && prof.logs) || {};
    Object.keys(logs).sort().forEach(date => loggedOn(prof, date).forEach(e => {
      const sets = e.sets.filter(x => x && !isWarm(x));
      if (sets.length) (out[e.id] = out[e.id] || []).push({ date, sets });
    }));
    return out;
  }

  const api = { SCHEMA, ALIASES, slug, exId, newSetId, stamp, cleanRir, isWarm, RIR_MAX, MIGRATIONS, migrate, nameOf, setsOn, loggedOn, history, byExercise, num };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Data = api;
})(typeof window !== "undefined" ? window : globalThis);
