/* Posing: progress-photo poses and the classic bodybuilding poses, each with cues, the muscles it shows,
 * a YouTube tutorial (tap to play) and one-tap capture into progress photos. */
const POSE_TIPS_VIDEO = { id: "FQwrkrG0z2U", title: "Posing tips with Classic Physique Mr. Olympia", ch: "Chris Bumstead" };
const POSES = [
  { id: "frontrelaxed", group: "progress", name: "Front relaxed", vid: "VgSQiwfun74", ch: "Trainer Lindsey", regions: [["abs", "chest", "quadriceps"], ["front-deltoids"]],
    cues: ["Same spot, same light and same time every week (morning, before food).", "Phone at chest height, 2–3 m away, on a timer or propped up.", "Feet hip-width, arms relaxed a little away from the body, stand tall.", "Breathe out normally. Don't suck in, so photos compare honestly."] },
  { id: "siderelaxed", group: "progress", name: "Side relaxed", vid: "VgSQiwfun74", ch: "Trainer Lindsey", regions: [["abs", "gluteal"], ["chest"]],
    cues: ["Turn 90° to your right and keep the same distance and height.", "Arms hanging naturally or crossed lightly in front.", "Look straight ahead; posture as normal, not leaning."] },
  { id: "backrelaxed", group: "progress", name: "Back relaxed", vid: "VgSQiwfun74", ch: "Trainer Lindsey", regions: [["upper-back", "gluteal"], ["hamstring", "calves"]],
    cues: ["Face away from the camera, feet hip-width.", "Arms relaxed slightly away from your sides.", "Same clothes each week (shorts, or a sports bra and shorts)."] },
  { id: "fdb", group: "classic", name: "Front double biceps", vid: "LgNvlka95NE", ch: "Casey Kelly", short: true, regions: [["biceps", "front-deltoids", "quadriceps"], ["chest", "abs", "forearm"]],
    cues: ["Feet a little wider than hips, one foot slightly forward, quads flexed.", "Raise your arms to shoulder height and bend the elbows to about 90°.", "Make fists and curl them toward your head; flex the biceps hard.", "Flare the lats, keep the chest up and tense the abs. Smile and breathe."] },
  { id: "fls", group: "classic", name: "Front lat spread", vid: "637MODjZY_I", ch: "Casey Kelly", short: true, regions: [["upper-back", "chest"], ["front-deltoids", "quadriceps"]],
    cues: ["Thumbs on your waist (or a fist against each hip), elbows forward.", "Push the elbows forward and out while spreading the lats wide.", "Lift the chest and keep the shoulders down, not shrugged.", "Quads flexed, waist tight: make the V-taper as wide as you can."] },
  { id: "sidechest", group: "classic", name: "Side chest", vid: "Ou8imMaRV0Y", ch: "Casey Kelly", short: true, regions: [["chest", "biceps"], ["front-deltoids", "quadriceps", "calves"]],
    cues: ["Stand side-on, front leg bent with the heel up, calf flexed.", "Grip the front wrist with the back hand, front elbow bent at 90°.", "Push the hands together and down to squeeze the chest and biceps.", "Lift the chest, turn your shoulders slightly toward the camera."] },
  { id: "bdb", group: "classic", name: "Back double biceps", vid: "7L1vryFI2LY", ch: "Pattycakes", short: true, regions: [["upper-back", "biceps", "back-deltoids"], ["trapezius", "hamstring", "calves", "gluteal"]],
    cues: ["Face away, one foot back on the toes; flex that calf and the hamstring.", "Raise the arms into a double-biceps position.", "Pull the elbows back and spread the back wide, then squeeze the shoulder blades.", "Slightly lean back and keep the arms high."] },
  { id: "rls", group: "classic", name: "Rear lat spread", vid: "h7gCkYj8SeA", ch: "Casey Kelly", short: true, regions: [["upper-back"], ["back-deltoids", "hamstring", "calves"]],
    cues: ["Face away, hands on your waist, one calf flexed with the heel up.", "Push the elbows forward and spread the lats as wide as possible.", "Keep the shoulders down and the waist tight."] },
  { id: "sidetri", group: "classic", name: "Side triceps", vid: "R5enp_pA_Cg", ch: "Casey Kelly", short: true, regions: [["triceps"], ["front-deltoids", "chest", "quadriceps", "calves"]],
    cues: ["Stand side-on, front leg bent, calf flexed.", "Hold the front arm straight down; grip that wrist behind your back with the other hand.", "Press the arm into your side and straighten it fully to flex the triceps.", "Chest up, abs tight, turn the shoulders slightly to the camera."] },
  { id: "absthigh", group: "classic", name: "Abs and thigh", vid: "0Xey5jUyWxc", ch: "Camber Fitness", short: true, regions: [["abs", "obliques", "quadriceps"], ["adductor"]],
    cues: ["Hands behind your head, elbows forward.", "One leg forward, flex that quad hard.", "Breathe out fully, crunch the abs down slightly and hold.", "Keep it for a few seconds, then breathe."] },
  { id: "mostmusc", group: "classic", name: "Most muscular", vid: "_VgC3330KAc", ch: "Casey Kelly", short: true, regions: [["trapezius", "chest", "biceps"], ["front-deltoids", "forearm", "quadriceps"]],
    cues: ["Feet wide, lean slightly forward from the hips.", "Bring your fists together in front of your waist (crab) or clasp them.", "Squeeze the traps, chest and arms hard all at once.", "Keep the legs flexed too."] },
];
const ytThumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
/** Tap-to-play YouTube (privacy-enhanced embed); loads nothing heavy until tapped. */
function ytBox(id, short) {
  return `<div class="yt ${short ? "short" : ""}" data-act="ytPlay" data-id="${id}"><img src="${ytThumb(id)}" alt="" loading="lazy"><span class="ytplay">▶</span></div>`;
}
const posePhotos = {}; // pose name → latest photo URL for this person (filled from the photo store)
function loadPosePhotos() {
  if (!window.PDB) return;
  PDB.all().then(all => {
    all.filter(p => p.who === S.active).sort((a, b) => (a.date < b.date ? 1 : -1)).forEach(p => {
      if (!posePhotos[p.pose]) { posePhotos[p.pose] = { url: URL.createObjectURL(p.blob), date: p.date, n: 0 }; }
      posePhotos[p.pose].n++;
    });
    POSES.forEach(po => { const el = document.querySelector(`[data-posethumb="${po.id}"]`), ph = posePhotos[po.name] || posePhotos[po.name.split(" ")[0]];
      if (el && ph) el.innerHTML = `<img src="${ph.url}" alt=""><span>${esc(shortDate(ph.date))}${ph.n > 1 ? ` · ${ph.n}` : ""}</span>`; });
  }).catch(() => {});
}
function poseCard(po) {
  return `<div class="card pose"><h2>${po.group === "progress" ? "📸" : "💪"} ${esc(po.name)}</h2>
    ${ytBox(po.vid, po.short)}<div class="tiny mut" style="margin:4px 0 6px">Tutorial: ${esc(po.ch)} on YouTube</div>
    <div class="tgt compact">${Body.svg({ primary: po.regions[0], secondary: po.regions[1], views: po.id === "bdb" || po.id === "rls" || po.id === "backrelaxed" ? "back" : "front" })}
      <div><div class="tiny mut">Shows off</div><div class="chips" style="margin-top:4px">${muscleChips({ primary: po.regions[0], secondary: po.regions[1] })}</div></div></div>
    <ol class="small howto steps" style="margin-top:8px">${po.cues.map(c => `<li>${esc(c)}</li>`).join("")}</ol>
    <div class="row wrap" style="gap:8px;align-items:center"><label class="btn okb sm">📸 Capture this pose<input type="file" accept="image/*" capture="user" data-capture="${esc(po.name)}" class="hide"></label>
      <label class="btn sec sm">🖼️ From gallery<input type="file" accept="image/*" data-capture="${esc(po.name)}" class="hide"></label>
      <div class="posethumb" data-async data-posethumb="${po.id}"></div></div></div>`;
}
function viewPosing() {
  const g = UI.poseGroup || "progress";
  return `<div class="card"><h2>🧍 Posing</h2><div class="small">Copy the pose from the tutorial, then capture it. Photos go into your progress photos, labelled with the pose, so you can compare week to week.</div>
    <div class="chips" style="margin-top:8px">${[["progress", "📸 Progress photos"], ["classic", "💪 Bodybuilding poses"]].map(([v, n]) => `<button class="chip ${g === v ? "sel" : ""}" data-act="poseGroup" data-v="${v}">${n}</button>`).join("")}</div></div>
    ${g === "classic" ? `<div class="card"><h2>🏆 Posing tips</h2>${ytBox(POSE_TIPS_VIDEO.id)}<div class="tiny mut" style="margin-top:4px">${esc(POSE_TIPS_VIDEO.title)} · ${esc(POSE_TIPS_VIDEO.ch)}</div></div>` : ""}
    ${POSES.filter(p => p.group === g).map(poseCard).join("")}
    <p class="tiny mut" style="text-align:center">Videos play from YouTube and need internet.</p>`;
}
