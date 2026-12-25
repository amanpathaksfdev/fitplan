/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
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
    { id: "jacks", name: "Jumping jacks", kind: "warm", regions: ["quadriceps", "calves", "front-deltoids"], reps: 30, cue: "Light and springy on the balls of your feet. Step instead of jumping if your knees prefer it.",
      steps: ["Stand tall with feet together and arms by your sides.", "Jump the feet out wide while swinging the arms overhead.", "Jump back to the start. Step one foot out at a time for a low-impact version."] },
    { id: "climbers", name: "Mountain climbers", kind: "warm", lib: "Mountain_Climbers", regions: ["abs", "quadriceps", "front-deltoids"], reps: 20, cue: "Plank with hands under shoulders, drive the knees in one at a time, hips level." },
    { id: "elbowcircles", name: "Elbow circles", kind: "warm", lib: "Elbow_Circles", regions: ["front-deltoids", "back-deltoids", "trapezius"], reps: 10, cue: "Fingertips on your shoulders, draw big circles with the elbows both ways." },
    { id: "openbook", name: "Open-book rotation", kind: "warm", regions: ["upper-back", "chest", "obliques"], reps: 8, side: true, cue: "On your side, knees bent, open the top arm across to the floor behind you. Eyes follow the hand.",
      steps: ["Lie on your side with hips and knees bent to 90° and arms straight out in front, palms together.", "Keep the knees stacked and open the top arm up and over to the other side, rotating your upper back.", "Pause and breathe out, then bring the arm back. Knees stay together the whole time."] },
    { id: "wallslide", name: "Wall slides", kind: "warm", regions: ["upper-back", "trapezius", "front-deltoids"], reps: 10, equip: "wall", cue: "Back, head and forearms on the wall, slide the arms up into a Y without arching your lower back.",
      steps: ["Stand with your back against a wall, feet a little forward, and lower back gently pressed in.", "Put your forearms and the backs of your hands on the wall in a 'goalpost' position.", "Slide the arms up into a Y and back down, keeping contact with the wall. Go only as high as you can without arching."] },
    { id: "passthrough", name: "Shoulder pass-throughs", kind: "warm", regions: ["front-deltoids", "chest", "back-deltoids"], reps: 10, equip: "stick", cue: "Wide grip on a stick or band, take it over your head and behind you with straight arms. Widen the grip if it pinches.",
      steps: ["Hold a broomstick or band with a very wide grip in front of your hips.", "With straight arms, lift it over your head and lower it behind your back.", "Bring it back the same way. Narrow the grip slowly over the weeks."] },
    { id: "ninety", name: "90/90 hip switches", kind: "warm", regions: ["gluteal", "abductors", "adductor"], reps: 10, cue: "Sit with both knees bent at 90°, then rotate both knees to the other side. Tall chest, use your hands only if needed.",
      steps: ["Sit on the floor with one leg bent in front (shin across) and the other bent to the side, both knees at 90°.", "Keeping the heels down, lift both knees and rotate them to the other side.", "Sit tall and keep switching sides slowly, 1 rep each way."] },
    { id: "cossack", name: "Cossack squat", kind: "warm", regions: ["adductor", "quadriceps", "gluteal"], reps: 6, side: true, cue: "Wide stance, sit into one hip while the other leg straightens with toes up. Hold a rack for balance at first.",
      steps: ["Stand with feet very wide, toes slightly out.", "Shift to one side and sit down into that hip, keeping the heel down. The other leg straightens with the toes pointing up.", "Push back up through the middle and go to the other side."] },
    { id: "deepsquat", name: "Deep squat hold", kind: "warm", regions: ["adductor", "quadriceps", "calves", "lower-back"], sec: 40, cue: "Sit all the way down, elbows pushing the knees out, heels down. Hold a rack or doorframe if needed.",
      steps: ["Feet shoulder-width, toes slightly out. Sit down as deep as you can with your heels on the floor.", "Put your elbows inside your knees and gently press them out, chest up.", "Shift a little side to side and breathe. Hold onto something sturdy if your heels lift."] },
    { id: "kneehug", name: "Walking knee hugs", kind: "warm", regions: ["gluteal", "hamstring"], reps: 8, side: true, cue: "Step, pull one knee to your chest and rise onto the toes of the standing leg.",
      steps: ["Stand tall. Pull one knee up to your chest with both hands.", "Rise onto the toes of the standing foot for a second.", "Step forward and repeat with the other knee."] },
    { id: "birddog", name: "Bird dog", kind: "warm", regions: ["lower-back", "abs", "gluteal"], reps: 8, side: true, cue: "On all fours, reach the opposite arm and leg long, without your hips rotating. Pause 2 s.",
      steps: ["Start on hands and knees, hands under shoulders, knees under hips, back flat.", "Reach one arm forward and the opposite leg back until both are level with your body.", "Hold 2 s without letting the hips tilt, then return and switch sides."] },
    { id: "pelvictilt", name: "Pelvic tilt into bridge", kind: "warm", lib: "Pelvic_Tilt_Into_Bridge", regions: ["lower-back", "gluteal"], reps: 10, cue: "Tilt the tailbone up first, then peel the spine off the floor one bone at a time, and roll back down." },
    { id: "kneecircles", name: "Knee circles", kind: "warm", lib: "Knee_Circles", regions: ["calves", "quadriceps"], reps: 10, cue: "Feet together, hands just above the knees, circle gently both ways." },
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
    { id: "pigeon", name: "Pigeon stretch", kind: "stretch", regions: ["gluteal", "abductors", "quadriceps"], sec: 45, side: true, cue: "Front shin across, back leg long, square your hips and walk your hands forward. Use a pillow under the hip if needed.",
      steps: ["From all fours, bring one knee forward behind your wrist with the shin angled across.", "Slide the other leg straight back, keeping the hips level (a pillow under the front hip helps).", "Walk your hands forward and lower your chest until you feel a deep glute stretch."] },
    { id: "frog", name: "Frog stretch", kind: "stretch", regions: ["adductor"], sec: 45, cue: "On all fours, slide the knees wide with the ankles in line with the knees, then rock your hips back gently.",
      steps: ["Start on all fours on a mat (pad the knees).", "Slide your knees out wide, ankles in line with the knees, feet turned out.", "Lower onto your forearms and rock the hips back slowly until you feel the inner thighs."] },
    { id: "thread", name: "Thread the needle", kind: "stretch", regions: ["upper-back", "back-deltoids", "trapezius"], sec: 30, side: true, cue: "From all fours, slide one arm under the other and rest that shoulder and your ear on the floor.",
      steps: ["Start on hands and knees.", "Slide one arm palm-up under your body along the floor, letting that shoulder and the side of your head come down.", "Breathe into your upper back, then reach the arm up to the ceiling and repeat on the other side."] },
    { id: "puppy", name: "Puppy (prayer) stretch", kind: "stretch", regions: ["upper-back", "chest", "triceps"], sec: 40, cue: "From all fours, walk your hands far forward and sink your chest toward the floor, hips over the knees.",
      steps: ["Start on hands and knees.", "Walk your hands forward and lower your chest toward the floor, keeping your hips above your knees.", "For more lat stretch, bend your elbows and put your palms together behind your head."] },
    { id: "couch", name: "Couch stretch", kind: "stretch", regions: ["quadriceps"], sec: 45, side: true, equip: "wall", cue: "Back knee at the wall with the shin up it, squeeze the glute and lift your chest. Very strong for tight hip flexors.",
      steps: ["Kneel with your back knee close to a wall or sofa, shin and foot up the wall.", "Step the other foot forward into a lunge.", "Squeeze the back glute, tuck your pelvis and lift your chest slowly. Back off if your knee complains."] },
    { id: "wriststretch", name: "Wrist flexor & extensor stretch", kind: "stretch", regions: ["forearm"], sec: 30, side: true, cue: "Arm straight, pull the fingers back gently for 15 s, then press the back of the hand down for 15 s.",
      steps: ["Hold one arm straight in front with the palm facing out.", "Gently pull the fingers back with the other hand for 15 s.", "Flip the hand palm-down and press the back of the hand for 15 s."] },
    { id: "happybaby", name: "Happy baby", kind: "stretch", regions: ["adductor", "lower-back", "gluteal"], sec: 40, cue: "On your back, hold the outside of your feet with the knees wide and pull them toward your armpits. Rock gently.",
      steps: ["Lie on your back and bring your knees toward your chest.", "Hold the outsides of your feet (or your shins), knees wide, soles toward the ceiling.", "Gently pull the knees down toward your armpits and rock side to side."] },
    { id: "runner", name: "Runner's stretch", kind: "stretch", lib: "Runners_Stretch", regions: ["hamstring", "calves"], sec: 30, side: true, cue: "Front leg straight, hands to the floor, hips back. Feel it along the back of the front leg." },
    { id: "chin", name: "Chin-to-chest stretch", kind: "stretch", lib: "Chin_To_Chest_Stretch", regions: ["neck", "trapezius"], sec: 30, cue: "Hands behind your head, let the weight of the arms draw the chin to the chest. No pulling." },
    { id: "overhead", name: "Overhead reach", kind: "stretch", lib: "Overhead_Stretch", regions: ["abs", "upper-back", "triceps"], sec: 30, cue: "Lace your fingers, palms to the ceiling, reach tall with your shoulders down." },
    { id: "seatedcalf", name: "Seated calf stretch (towel)", kind: "stretch", lib: "Seated_Calf_Stretch", regions: ["calves", "hamstring"], sec: 30, side: true, equip: "towel", cue: "Leg straight, towel around the ball of the foot, pull the toes toward you." },
    { id: "sidelat", name: "Side-lying lat stretch", kind: "stretch", lib: "Side-Lying_Floor_Stretch", regions: ["upper-back", "obliques"], sec: 30, side: true, cue: "On your side, reach the top arm long overhead and let your ribs open." },
    { id: "standquad", name: "Standing quad stretch", kind: "stretch", regions: ["quadriceps"], sec: 30, side: true, cue: "Hold a wall, pull one heel to your glute, knees together and hips pushed slightly forward.",
      steps: ["Stand tall and hold a wall or chair for balance.", "Bend one knee and hold that foot behind you.", "Keep the knees together, tuck your pelvis slightly and gently pull the heel toward your glute."] },
    { id: "standhip", name: "Standing hip-flexor stretch", kind: "stretch", lib: "Standing_Hip_Flexors", regions: ["quadriceps"], sec: 30, side: true, cue: "Split stance, back heel up, tuck your pelvis and push the back hip forward. Good at the desk." },
    { id: "spinal", name: "Seated upper-back stretch", kind: "stretch", lib: "Spinal_Stretch", regions: ["upper-back", "trapezius", "neck"], sec: 30, cue: "In a chair, hands behind your head, gently round forward and look at your belly." },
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
  const HAVE = { gym: ["band", "bar", "towel", "wall", "stick"], db: ["towel", "wall", "stick"], bw: ["towel", "wall", "stick"] };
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
  const ACTIVATION = new Set(["pullapart", "scappush", "scappull", "wallslide", "passthrough", "bridge", "pelvictilt", "birddog", "bwsquat", "cossack", "ninety"]);
  function warmup(primary, secondary, o = {}) {
    const pool = DRILLS.filter(d => d.kind === "warm" && !d.general && !ACTIVATION.has(d.id) && canDo(d, o.equipment));
    const items = pick(pool, weights(primary, secondary), o.count || 5, 4);
    return plan([BY_ID.cardio].concat(items), "warm", "Warm-up");
  }
  /** 3–4 min after the warm-up: wake up the muscles you are about to train (bands, bridges, scap work). */
  function activation(primary, secondary, o = {}) {
    const pool = DRILLS.filter(d => ACTIVATION.has(d.id) && canDo(d, o.equipment));
    const items = pick(pool, weights(primary, secondary), o.count || 4, 3);
    ["pullapart", "bridge", "birddog", "bwsquat"].forEach(id => { if (items.length < 3 && pool.includes(BY_ID[id]) && !items.includes(BY_ID[id])) items.push(BY_ID[id]); });
    return plan(items, "pre", "Muscle activation");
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

  /** Ready-made routines for any day. */
  const ROUTINES = {
    desk: { icon: "💻", title: "Desk break", note: "Stand up every hour or two. Undoes what sitting tightens: neck, upper back, chest and hips.", items: ["neck", "chin", "upperback", "elbowsback", "standhip", "sidebend", "calf"] },
    morning: { icon: "🌅", title: "Morning wake-up", note: "Gentle, all over. Great before a workday or a morning session.", items: ["catcow", "wgs", "openbook", "armcircles", "deepsquat", "kneehug", "overhead"] },
    bedtime: { icon: "🌙", title: "Before bed", note: "Slow holds and long breaths out to wind down after late training.", items: ["child", "kneeshug", "figure4", "happybaby", "twist", "puppy", "cobra"] },
    lowback: { icon: "🩹", title: "Lower-back relief", note: "For a stiff back after sitting or deadlifts. Stop if anything causes sharp or shooting pain.", items: ["catcow", "pelvictilt", "birddog", "kneeshug", "twist", "figure4", "child"] },
    hips: { icon: "🦵", title: "Hip opener", note: "Better squat depth and less knee and back strain.", items: ["ninety", "hipcircle", "cossack", "pigeon", "frog", "couch", "butterfly"] },
    shoulders: { icon: "💪", title: "Shoulder health", note: "Keeps pressing pain-free: opens the front, wakes up the upper back.", items: ["armcircles", "wallslide", "passthrough", "pullapart", "thread", "doorchest", "crossbody"] },
  };
  function routine(id, o = {}) {
    const r = ROUTINES[id], items = r.items.map(x => BY_ID[x]).filter(d => d && canDo(d, o.equipment));
    return { ...plan(items, "r:" + id, r.title), icon: r.icon, note: r.note };
  }
  const api = { DRILLS, BY_ID, ROUTINES, routine, warmup, activation, cooldown, restDay, seconds };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Mobility = api;
})(typeof window !== "undefined" ? window : globalThis);
