/* Mobility: dynamic warm-ups before lifting, static stretches after, rest-day routines, all matched to the muscles being trained. No DOM.
 * Dynamic drills warm muscles through their range without the small strength loss long static holds can cause, so static holds come after training.
 * Post-workout holds of 30–45 s per muscle build flexibility over time; they relax you but barely reduce next-day soreness. */
(function (root) {
  // kind: warm (dynamic, before) | stretch (static hold, after / rest days)
  // dose: reps or sec; side: done per side; equip: needs band / bar / towel / wall (null = nothing); lib: free-exercise-db id for images + steps
  const DRILLS = [
    // ---------- warm-up ----------
    { id: "cardio", name: "Light cardio", kind: "warm", regions: ["quadriceps", "calves", "hamstring", "gluteal"], sec: 150, cue: "Brisk walk, cycle, skip or rower: easy pace, just get warm and slightly breathless.", general: true,
      steps: ["2–3 minutes on the treadmill, bike, rower or skipping rope.", "Keep it easy: you should be able to talk.", "You're ready when you feel warm and your breathing is up a little."] },
    { id: "armcircles", name: "Arm circles", kind: "warm", lib: "Arm_Circles", regions: ["front-deltoids", "back-deltoids", "trapezius"], reps: 15, cue: "10 small forward, then bigger; repeat backwards." },
    { id: "chestopen", name: "Dynamic chest opener", kind: "warm", lib: "Dynamic_Chest_Stretch", regions: ["chest", "front-deltoids"], reps: 12, cue: "Swing straight arms back as far as is comfortable, then hug forward. Keep it controlled." },
    { id: "pullapart", name: "Band pull-apart", kind: "warm", lib: "Band_Pull_Apart", regions: ["back-deltoids", "upper-back", "trapezius"], reps: 15, equip: "band", cue: "Arms straight, squeeze your shoulder blades together and pause 1 s." },
    { id: "scappush", name: "Scap push-ups", kind: "warm", regions: ["chest", "front-deltoids", "upper-back"], reps: 10, cue: "In a plank, let your chest sink between your shoulder blades, then push the floor away. Arms stay straight.",
      steps: ["Get into a push-up position with straight arms.", "Keeping the elbows locked, let your chest sink so your shoulder blades pinch together.", "Push the floor away to spread the shoulder blades apart. That's 1 rep."] },
    { id: "catcow", name: "Cat-cow", kind: "warm", lib: "Cat_Stretch", regions: ["lower-back", "upper-back", "abs"], reps: 10, cue: "Move slowly: round up as you breathe out, arch and look up as you breathe in." },
    { id: "backswing", name: "Overhead arm swings", kind: "warm", lib: "Dynamic_Back_Stretch", regions: ["upper-back", "triceps", "front-deltoids"], reps: 12, cue: "Swing straight arms up overhead and back down, a little higher each time." },
    { id: "scappull", name: "Scapular pull-ups", kind: "warm", lib: "Scapular_Pull-Up", regions: ["upper-back", "trapezius"], reps: 8, equip: "bar", cue: "Hang, then pull your shoulders down away from your ears without bending your elbows." },
    { id: "wrist", name: "Wrist circles", kind: "warm", lib: "Wrist_Circles", regions: ["forearm"], reps: 10, cue: "Circle both ways. Useful before pressing and curling." },
    { id: "legswing", name: "Leg swings (front–back)", kind: "warm", lib: "Front_Leg_Raises", regions: ["hamstring", "quadriceps", "gluteal"], reps: 12, side: true, cue: "Hold a rack and swing a straight leg forward and back, gradually higher." },
    { id: "sideswing", name: "Leg swings (side–side)", kind: "warm", lib: "Side_Leg_Raises", regions: ["adductor", "abductors"], reps: 12, side: true, cue: "Swing across your body and out to the side. Stay tall." },
    { id: "hipcircle", name: "Standing hip circles", kind: "warm", lib: "Standing_Hip_Circles", regions: ["abductors", "adductor", "gluteal"], reps: 8, side: true, cue: "Knee up to 90°, then draw a big circle out and back with it." },
    { id: "wgs", name: "World's greatest stretch", kind: "warm", lib: "Worlds_Greatest_Stretch", regions: ["hamstring", "quadriceps", "gluteal", "upper-back"], reps: 5, side: true, cue: "Lunge, elbow to the instep, rotate that arm to the ceiling, then straighten the front leg." },
    { id: "inchworm", name: "Inchworm", kind: "warm", lib: "Inchworm", regions: ["hamstring", "abs", "front-deltoids"], reps: 6, cue: "Hands to the floor, walk out to a plank, then walk your feet back in. Bend your knees if needed." },
    { id: "bwsquat", name: "Bodyweight squat with pause", kind: "warm", lib: "Bodyweight_Squat", regions: ["quadriceps", "gluteal", "adductor"], reps: 10, cue: "Sit deep, pause 2 s at the bottom, push the knees out over the toes." },
    { id: "bridge", name: "Glute bridge", kind: "warm", lib: "Butt_Lift_Bridge", regions: ["gluteal", "hamstring"], reps: 12, cue: "Drive through the heels, squeeze your glutes hard at the top for 1 s." },
    { id: "lungetwist", name: "Reverse lunge + twist", kind: "warm", lib: "Crossover_Reverse_Lunge", regions: ["quadriceps", "gluteal", "obliques", "lower-back"], reps: 6, side: true, cue: "Step back into a lunge and rotate your chest over the front leg." },
    { id: "ankle", name: "Ankle circles + rocks", kind: "warm", lib: "Ankle_Circles", regions: ["calves"], reps: 10, side: true, cue: "Circle each ankle, then rock the knee forward over the toes 10 times. Helps squat depth." },
    // ---------- static stretches ----------
    { id: "doorchest", name: "Doorway chest stretch", kind: "stretch", regions: ["chest", "front-deltoids"], sec: 40, side: true, equip: "wall", cue: "Forearm on a door frame or rack upright at shoulder height, then step through until you feel your chest open.",
      steps: ["Place your forearm on a door frame or rack upright, elbow at shoulder height.", "Step the same-side foot forward and turn your chest gently away.", "Hold where you feel a stretch across the chest and front of the shoulder. No pain."] },
    { id: "elbowsback", name: "Elbows-back chest stretch", kind: "stretch", lib: "Elbows_Back", regions: ["chest", "front-deltoids"], sec: 30, cue: "Hands on your lower back, gently draw your elbows together behind you. Chest up." },
    { id: "stickshoulder", name: "Stick chest & shoulder stretch", kind: "stretch", lib: "Chest_And_Front_Of_Shoulder_Stretch", regions: ["chest", "front-deltoids", "biceps"], sec: 30, equip: "stick", cue: "Wide grip on a bar or broomstick behind you and lift it gently away from your back." },
    { id: "crossbody", name: "Cross-body shoulder stretch", kind: "stretch", lib: "Shoulder_Stretch", regions: ["back-deltoids", "upper-back"], sec: 30, side: true, cue: "Pull a straight arm across your chest with the other forearm. Keep the shoulder down." },
    { id: "tricep", name: "Overhead triceps stretch", kind: "stretch", lib: "Triceps_Stretch", regions: ["triceps", "upper-back"], sec: 30, side: true, cue: "Hand down your back, gently pull the elbow behind your head with the other hand." },
    { id: "bicep", name: "Standing biceps stretch", kind: "stretch", lib: "Standing_Biceps_Stretch", regions: ["biceps", "chest", "front-deltoids"], sec: 30, cue: "Clasp your hands behind you, straighten your arms and lift them slowly." },
    { id: "forearm", name: "Kneeling forearm stretch", kind: "stretch", lib: "Kneeling_Forearm_Stretch", regions: ["forearm"], sec: 30, cue: "Palms flat, fingers toward your knees, lean back gently." },
    { id: "lat", name: "Wall lat stretch", kind: "stretch", lib: "One_Arm_Against_Wall", regions: ["upper-back", "triceps"], sec: 40, side: true, equip: "wall", cue: "Bent arm high on a wall or rack, then lean and sink your chest until you feel it down your side." },
    { id: "upperback", name: "Upper-back reach", kind: "stretch", lib: "Upper_Back_Stretch", regions: ["upper-back", "trapezius", "back-deltoids"], sec: 30, cue: "Clasp your hands, round your upper back and push your hands far forward." },
    { id: "neck", name: "Side neck stretch", kind: "stretch", lib: "Side_Neck_Stretch", regions: ["trapezius", "neck"], sec: 30, side: true, cue: "Ear toward your shoulder, light pull with the hand, opposite shoulder relaxed down." },
    { id: "figure4", name: "Figure-4 glute stretch", kind: "stretch", lib: "Ankle_On_The_Knee", regions: ["gluteal", "abductors"], sec: 40, side: true, cue: "On your back, ankle over the opposite knee, pull that thigh toward you." },
    { id: "child", name: "Child's pose", kind: "stretch", lib: "Childs_Pose", regions: ["lower-back", "upper-back"], sec: 60, finisher: true, cue: "Sit back on your heels, arms long in front, breathe slowly into your back." },
    { id: "twist", name: "Seated spinal twist", kind: "stretch", lib: "Dancers_Stretch", regions: ["lower-back", "obliques", "gluteal"], sec: 30, side: true, cue: "Cross one leg over, elbow outside the knee, rotate gently and sit tall." },
    { id: "kneeshug", name: "Knees to chest", kind: "stretch", lib: "Hug_Knees_To_Chest", regions: ["lower-back", "gluteal"], sec: 40, cue: "On your back, hug both knees in and let your lower back relax into the floor." },
    { id: "cobra", name: "Cobra stretch", kind: "stretch", regions: ["abs", "obliques"], sec: 30, cue: "Lie face down, hands under your shoulders, press your chest up and keep your hips on the floor.",
      steps: ["Lie face down with your hands under your shoulders.", "Press up through your hands, lifting your chest while your hips stay on the floor.", "Shoulders down, breathe into your stomach. Stop before any pinch in your lower back."] },
    { id: "sidebend", name: "Standing side bend", kind: "stretch", lib: "Standing_Lateral_Stretch", regions: ["obliques", "upper-back"], sec: 30, side: true, cue: "One hand on your hip, reach the other arm up and over, and feel it along your side." },
    { id: "hipflexor", name: "Kneeling hip-flexor stretch", kind: "stretch", lib: "Kneeling_Hip_Flexor", regions: ["quadriceps"], sec: 40, side: true, cue: "Half-kneel, tuck your pelvis under and squeeze the back glute, then shift forward slightly. Great after a day at the desk." },
    { id: "quad", name: "Side-lying quad stretch", kind: "stretch", lib: "On_Your_Side_Quad_Stretch", regions: ["quadriceps"], sec: 40, side: true, cue: "Pull your heel toward your glute, knees together, hip pushed slightly forward." },
    { id: "hamstring", name: "Seated hamstring stretch", kind: "stretch", lib: "Seated_Floor_Hamstring_Stretch", regions: ["hamstring", "calves"], sec: 40, side: true, cue: "One leg out, hinge from the hips with a long spine, reaching toward your foot." },
    { id: "hamstrap", name: "Lying hamstring stretch (towel)", kind: "stretch", lib: "Hamstring_Stretch", regions: ["hamstring", "calves"], sec: 40, side: true, equip: "towel", cue: "Towel around the foot, raise a straight leg until you feel a stretch. Other leg flat." },
    { id: "kneeacross", name: "Knee-across twist", kind: "stretch", lib: "Knee_Across_The_Body", regions: ["gluteal", "abductors", "lower-back"], sec: 30, side: true, cue: "On your back, drop one bent knee across your body, shoulders flat." },
    { id: "butterfly", name: "Butterfly stretch", kind: "stretch", regions: ["adductor"], sec: 40, cue: "Sit, soles together, let your knees fall out. Sit tall and press your knees gently with your elbows.",
      steps: ["Sit tall with the soles of your feet together and your heels close in.", "Let your knees fall out to the sides.", "Lean forward slightly from the hips, pressing your knees gently down with your elbows."] },
    { id: "groin", name: "Side-lying groin stretch", kind: "stretch", lib: "Side_Lying_Groin_Stretch", regions: ["adductor", "hamstring"], sec: 30, side: true, cue: "On your side, lift the top leg and hold it out with your hand." },
    { id: "itband", name: "IT band & glute stretch (towel)", kind: "stretch", lib: "IT_Band_and_Glute_Stretch", regions: ["abductors", "gluteal"], sec: 30, side: true, equip: "towel", cue: "On your back, towel around the foot, take the straight leg across your body." },
    { id: "calf", name: "Wall calf stretch", kind: "stretch", lib: "Calf_Stretch_Hands_Against_Wall", regions: ["calves"], sec: 30, side: true, equip: "wall", cue: "Back leg straight, heel down, lean into the wall." },
    { id: "soleus", name: "Bent-knee soleus stretch", kind: "stretch", lib: "Standing_Soleus_And_Achilles_Stretch", regions: ["calves"], sec: 30, side: true, cue: "Like the calf stretch, but bend the back knee to reach the lower calf and Achilles." },
  ];
  const BY_ID = Object.fromEntries(DRILLS.map(d => [d.id, d]));
  const HAVE = { gym: ["band", "bar", "towel", "wall", "stick"], db: ["towel", "wall", "stick"], bw: ["towel", "wall"] };
  const canDo = (d, equipment) => !d.equip || (HAVE[equipment || "gym"] || HAVE.gym).includes(d.equip);
  const seconds = d => (d.sec ? d.sec : Math.max(25, d.reps * 3)) * (d.side ? 2 : 1) + 10; // +10 s to get set up

  /** Weighted coverage: how much a drill helps the muscles still uncovered. */
  const score = (d, want) => d.regions.reduce((a, r) => a + (want[r] || 0), 0);
  function pick(pool, want, count, min = 0) {
    const out = [], need = { ...want }, seen = {};
    while (out.length < count) {
      const best = pool.filter(d => !out.includes(d)).map(d => ({ d, s: score(d, need) })).sort((x, y) => y.s - x.s)[0];
      if (!best || best.s < (out.length < min ? 0.15 : 0.9)) break; // stop once nothing useful is left (after the minimum)
      out.push(best.d);
      // main muscles (weight 3) can earn a second movement; anything covered twice, or a supporting muscle once, is done
      best.d.regions.forEach(r => { if (!need[r]) return; seen[r] = (seen[r] || 0) + 1; need[r] = want[r] >= 3 && seen[r] === 1 ? 1 : 0.1; });
    }
    return out;
  }
  const weights = (primary, secondary) => { const w = {}; (secondary || []).forEach(m => { w[m] = 1; }); (primary || []).forEach(m => { w[m] = 3; }); return w; };
  const plan = (items, kind, title) => ({ kind, title, items: items.map(d => ({ ...d, total: seconds(d) })), minutes: Math.max(1, Math.round(items.reduce((a, d) => a + seconds(d), 0) / 60)) });

  /** 5–7 min before lifting: light cardio, then 4–5 dynamic drills for today's muscles and joints. */
  function warmup(primary, secondary, o = {}) {
    const pool = DRILLS.filter(d => d.kind === "warm" && !d.general && canDo(d, o.equipment));
    const items = pick(pool, weights(primary, secondary), o.count || 5, 4);
    return plan([BY_ID.cardio].concat(items), "warm", "Warm-up");
  }
  /** 6–8 min after lifting: one static stretch per main muscle first, then supporting muscles. */
  function cooldown(primary, secondary, o = {}) {
    const pool = DRILLS.filter(d => d.kind === "stretch" && !d.finisher && canDo(d, o.equipment));
    const items = pick(pool, weights(primary, secondary), o.count || 6, 5);
    items.push(BY_ID.child); // finish with slow breathing
    return plan(items, "post", "Cool-down stretch");
  }
  /** 10–12 min rest-day routine: what's still recovering, plus what a desk day tightens (hips, upper back, chest). */
  function restDay(fatigued, o = {}) {
    const desk = o.desk ? ["quadriceps", "upper-back", "chest", "hamstring"] : ["hamstring", "gluteal", "upper-back"];
    const w = weights(fatigued, desk);
    const warm = pick(DRILLS.filter(d => d.kind === "warm" && !d.general && canDo(d, o.equipment)), { ...w, "upper-back": 2, "lower-back": 2, gluteal: 2, hamstring: 2 }, 3, 3);
    const hold = pick(DRILLS.filter(d => d.kind === "stretch" && !d.finisher && canDo(d, o.equipment)), w, 6, 5);
    hold.push(BY_ID.child);
    return plan(warm.concat(hold), "rest", "Rest-day mobility");
  }

  const api = { DRILLS, BY_ID, warmup, cooldown, restDay, seconds };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Mobility = api;
})(typeof window !== "undefined" ? window : globalThis);
