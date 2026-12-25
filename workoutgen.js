/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Workout generator: split by training days, equipment, experience, sex, age and injuries, with starting weights. No DOM. */
(function (root) {
  // pattern → [full gym, dumbbells at home, bodyweight only]
  const P = {
    hpush_main: ["Barbell Bench Press", "Dumbbell Bench Press", "Push-Ups"], hpush_incline: ["Incline Dumbbell Press (30°)", "Dumbbell Floor Press", "Decline Push-Ups (feet raised)"],
    hpush_alt: ["Incline Barbell / Smith Press", "Dumbbell Bench Press", "Decline Push-Ups (feet raised)"], vpush: ["Standing Overhead Press (barbell)", "Seated DB Shoulder Press", "Wall Handstand / Pike Push-Ups"],
    vpush_alt: ["Seated DB Shoulder Press", "Arnold Press", "Wall Handstand / Pike Push-Ups"], fly: ["Cable Fly (per side)", "Dumbbell Flyes", "Push-Ups"],
    lateral: ["Dumbbell Lateral Raise", "Dumbbell Lateral Raise", null], lateral_cable: ["Cable Lateral Raise (per side)", "Dumbbell Lateral Raise", null],
    triceps1: ["Triceps Rope Pushdown", "Overhead DB Triceps Extension (one DB)", "Bench Dips"], triceps2: ["Overhead DB Triceps Extension (one DB)", "Overhead DB Triceps Extension (one DB)", "Close-Grip Push-Ups"],
    triceps3: ["EZ-Bar Skull Crusher", "Overhead DB Triceps Extension (one DB)", "Close-Grip Push-Ups"], dips: ["Dips (assisted if needed)", "Bench Dips", "Bench Dips"],
    hpull_main: ["Barbell Row (overhand)", "Bent-Over Dumbbell Row", "Inverted Row (table or bar)"], hpull_2: ["Seated Cable Row", "One-Arm Dumbbell Row", "Inverted Row (table or bar)"],
    hpull_3: ["T-Bar Row (chest-supported if available)", "Bent-Over Dumbbell Row", "Inverted Row (table or bar)"], hpull_db: ["One-Arm Dumbbell Row", "One-Arm Dumbbell Row", "Superman Hold"],
    vpull: ["Lat Pulldown (wide grip)", "Chin-Ups", "Chin-Ups"], vpull_2: ["Pull-Ups (assisted machine)", "Chin-Ups", "Chin-Ups"], straight_arm: ["Straight-Arm Pulldown", null, null],
    rear: ["Face Pull (rope)", "Rear-Delt Fly (dumbbells)", "Band Pull-Apart"], rear2: ["Rear-Delt Fly (dumbbells)", "Rear-Delt Fly (dumbbells)", "Superman Hold"],
    biceps1: ["EZ-Bar Curl", "Dumbbell Bicep Curl", null], biceps2: ["Hammer Curl", "Hammer Curl", null], biceps3: ["Incline Dumbbell Curl", "Dumbbell Bicep Curl", null],
    squat_main: ["Barbell Back Squat", "Goblet Squat", "Bodyweight Squat"], hinge_main: ["Romanian Deadlift", "Dumbbell Romanian Deadlift", "Single-Leg Glute Bridge"],
    deadlift: ["Conventional / Trap-Bar Deadlift", "Dumbbell Romanian Deadlift", "Glute Bridge"], leg_press: ["Leg Press (plates, sled not counted)", "Dumbbell Lunges", "Walking Lunges"],
    lunge: ["Bulgarian Split Squat (per DB, from week 2)", "Dumbbell Reverse Lunge", "Walking Lunges"], ham_curl: ["Leg Curl (lying/seated)", "Glute-Ham Raise (floor)", "Glute-Ham Raise (floor)"],
    quad_iso: ["Leg Extension", "Dumbbell Step-Ups", "Step-Up with Knee Raise"], glute: ["Barbell Hip Thrust (use a pad)", "Single-Leg Glute Bridge", "Glute Bridge"],
    calves: ["Standing Calf Raise (machine)", "Dumbbell Calf Raise", "Single-Leg Calf Raise"], calves2: ["Seated Calf Raise (plates)", "Dumbbell Calf Raise", "Single-Leg Calf Raise"],
    core1: ["Plank", "Plank", "Plank"], core2: ["Hanging Knee → Leg Raise", "Reverse Crunch", "Dead Bug"],
  };
  const LOWER = new Set(["squat_main", "hinge_main", "deadlift", "leg_press", "lunge", "ham_curl", "quad_iso", "glute", "calves", "calves2"]);
  // Safer swaps for injuries (pattern → replacement pattern), applied before picking the exercise.
  const INJURY = {
    knee: { squat_main: "glute", lunge: "glute", leg_press: "hinge_main", quad_iso: "ham_curl" },
    back: { deadlift: "glute", squat_main: "leg_press", hpull_main: "hpull_2", hinge_main: "ham_curl" },
    shoulder: { vpush: "lateral", vpush_alt: "lateral_cable", dips: "triceps1", hpush_main: "hpush_incline" },
  };
  const DAY = {
    PushA: ["Push A", "Chest · Shoulders · Triceps", [["hpush_main", "main"], ["vpush", "main"], ["hpush_incline", "sec"], ["lateral", "iso"], ["triceps1", "iso"], ["triceps2", "iso"]]],
    PullA: ["Pull A", "Back · Rear delts · Biceps", [["hpull_main", "main"], ["vpull", "sec"], ["hpull_2", "sec"], ["rear", "iso"], ["biceps1", "iso"], ["biceps2", "iso"]]],
    LegsA: ["Legs A", "Quads · Hamstrings · Calves · Core", [["squat_main", "main"], ["hinge_main", "sec"], ["leg_press", "sec"], ["ham_curl", "iso"], ["calves", "iso"], ["core1", "core"]]],
    PushB: ["Push B", "Chest · Shoulders · Triceps", [["hpush_alt", "sec"], ["vpush_alt", "sec"], ["fly", "iso"], ["lateral_cable", "iso"], ["dips", "sec"], ["triceps3", "iso"]]],
    PullB: ["Pull B", "Lats · Upper back · Biceps", [["vpull_2", "main"], ["hpull_3", "sec"], ["hpull_db", "sec"], ["straight_arm", "iso"], ["rear2", "iso"], ["biceps3", "iso"]]],
    LegsB: ["Legs B", "Glutes · Hamstrings · Quads · Core", [["deadlift", "main"], ["lunge", "sec"], ["glute", "sec"], ["quad_iso", "iso"], ["calves2", "iso"], ["core2", "core"]]],
    UpperA: ["Upper A", "Chest · Back · Shoulders · Arms", [["hpush_main", "main"], ["hpull_main", "main"], ["vpush", "sec"], ["vpull", "sec"], ["biceps1", "iso"], ["triceps1", "iso"]]],
    UpperB: ["Upper B", "Chest · Back · Shoulders · Arms", [["hpush_incline", "sec"], ["hpull_2", "sec"], ["lateral", "iso"], ["vpull_2", "sec"], ["biceps2", "iso"], ["triceps2", "iso"]]],
    LowerA: ["Lower A", "Quads · Hamstrings · Calves · Core", [["squat_main", "main"], ["hinge_main", "sec"], ["lunge", "sec"], ["ham_curl", "iso"], ["calves", "iso"], ["core1", "core"]]],
    LowerB: ["Lower B", "Glutes · Hamstrings · Quads · Core", [["deadlift", "main"], ["leg_press", "sec"], ["glute", "sec"], ["quad_iso", "iso"], ["calves2", "iso"], ["core2", "core"]]],
    FullA: ["Full body A", "Whole body", [["squat_main", "main"], ["hpush_main", "main"], ["hpull_main", "sec"], ["hinge_main", "sec"], ["lateral", "iso"], ["core1", "core"]]],
    FullB: ["Full body B", "Whole body", [["deadlift", "main"], ["vpush", "sec"], ["vpull", "sec"], ["lunge", "sec"], ["biceps1", "iso"], ["triceps1", "iso"]]],
    FullC: ["Full body C", "Whole body", [["leg_press", "sec"], ["hpush_incline", "sec"], ["hpull_2", "sec"], ["ham_curl", "iso"], ["rear", "iso"], ["calves", "iso"]]],
  };
  const SPLITS = { 1: ["FullA"], 2: ["FullA", "FullB"], 3: ["FullA", "FullB", "FullC"], 4: ["UpperA", "LowerA", "UpperB", "LowerB"],
                   5: ["PushA", "PullA", "LegsA", "UpperB", "LowerB"], 6: ["PushA", "PullA", "LegsA", "PushB", "PullB", "LegsB"], 7: ["PushA", "PullA", "LegsA", "PushB", "PullB", "LegsB", "FullC"] };
  const SPLIT_NAME = { 1: "Full body", 2: "Full body A/B", 3: "Full body A/B/C", 4: "Upper / Lower × 2", 5: "Push / Pull / Legs + Upper / Lower", 6: "Push / Pull / Legs × 2", 7: "Push / Pull / Legs × 2 + Full body" };
  const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const EXP = { new: 0.8, some: 1.0, regular: 1.15, experienced: 1.3 };

  function scheme(role, exp, name) {
    if (/plank/i.test(name)) return [3, 45, 60, "sec", "60 s"];
    if (role === "core") return [3, 10, 15, "reps", "60 s"];
    if (/deadlift/i.test(name) && role === "main") return [3, 5, 5, "reps", "3 min"];
    if (role === "main") return exp === "new" ? [3, 8, 10, "reps", "2 min"] : [4, 6, 8, "reps", "2–3 min"];
    if (role === "sec") return exp === "new" ? [3, 10, 12, "reps", "90 s"] : [3, 8, 10, "reps", "2 min"];
    return /lateral/i.test(name) && exp !== "new" ? [4, 12, 15, "reps", "60 s"] : [3, 10, 12, "reps", "60–90 s"];
  }
  const rnd = (kind, kg) => ((kind === "db" || kind === "db1") && kg < 10 ? Math.round(kg) : Math.round(kg / 2.5) * 2.5);
  function load(spec, bw, factor, exp) {
    const [kind, ratio, gain] = spec;
    if (kind === "bw") return { start: null, target: null, startLabel: String(ratio), targetLabel: String(gain) };
    if (kind === "assist") {
      const a = Math.min(bw - 10, rnd("stack", (bw * ratio) / factor));
      return { start: null, target: null, startLabel: `${a} kg of assistance`, targetLabel: "Bodyweight 3 × 6–8" };
    }
    let start = rnd(kind, bw * ratio * factor);
    if (kind === "bb" && ratio > 0.3) start = Math.max(start, 20);
    start = Math.max(start, kind === "db" || kind === "db1" ? 2 : 2.5);
    const g = gain * ({ new: 1.2, some: 1, regular: 0.8, experienced: 0.6 }[exp] || 1), stepKg = (kind === "db" || kind === "db1") && start < 10 ? 1 : 2.5;
    const target = Math.max(rnd(kind, start * (1 + g)), start + stepKg), each = kind === "db" ? " each" : "";
    return { start, target, startLabel: `${start} kg${each}`, targetLabel: `${target} kg${each}` };
  }

  /** Weekly workouts: { Mon: {title, tag, exercises}, … } plus the split name. */
  function generateWorkouts(prof, exdb) {
    const days = WEEK.filter(d => (prof.gymDays || []).includes(d)), split = SPLITS[days.length] || [], tier = { gym: 0, db: 1, bw: 2 }[prof.equipment || "gym"];
    const injuries = (prof.conditions || []).filter(c => INJURY[c]), exp = prof.experience || "some";
    const sexF = region => (prof.sex === "female" ? (region === "lower" ? 0.7 : 0.55) : 1), ageF = prof.age >= 60 ? 0.75 : prof.age >= 50 ? 0.85 : 1;
    const out = Object.fromEntries(WEEK.map(d => [d, null]));
    days.forEach((wd, i) => {
      const [title, tag, slots] = DAY[split[i]], used = new Set(), exercises = [];
      slots.forEach(([pat0, role]) => {
        let pat = pat0;
        injuries.forEach(c => { pat = INJURY[c][pat] || pat; });
        let name = null;
        for (let t = tier; t <= 2 && !name; t++) { const n = P[pat][t]; if (n && !used.has(n) && exdb[n]) name = n; }
        if (!name) for (let t = tier; t >= 0 && !name; t--) { const n = P[pat][t]; if (n && !used.has(n) && exdb[n] && t >= tier) name = n; }
        if (!name) return;
        used.add(name);
        const e = exdb[name], [n, lo, hi, unit, rest] = scheme(role, exp, name), region = LOWER.has(pat) ? "lower" : "upper";
        const ld = load(e.spec, prof.weight, (EXP[exp] || 1) * sexF(region) * ageF, exp);
        exercises.push({ name, sets: `${n} × ${lo}${hi !== lo ? "–" + hi : ""}${unit === "sec" ? " s" : ""}`, n, lo, hi, unit, rest, cue: e.cue, kind: e.spec[0], role, pattern: pat,
          ...ld, perHand: e.spec[0] === "db", video: e.video, videoInfo: e.videoInfo, anim: e.anim, howto: e.howto, muscles: e.muscles, muscleMap: e.muscleMap });
      });
      out[wd] = { title, tag, exercises };
    });
    return { workouts: out, split: SPLIT_NAME[days.length] || "Rest", injuries };
  }

  const api = { PATTERNS: P, DAY, SPLITS, SPLIT_NAME, load, generateWorkouts };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Workouts = api;
})(typeof window !== "undefined" ? window : globalThis);
