/* Core movements + which animation each exercise uses. © 2026 Aman Pathak. All rights reserved. */
(function (root) {
  const X = root.Anims || require("./anims.js"), { A, FL, line } = X;
  const plankSh = [140, 158]; // forearm plank: elbow under the shoulder on the floor
  Object.assign(A, {
    plank: { dur: [2, 2], keys: [0, 1].map(i => ({ ...line([30, 184], [plankSh[0], plankSh[1] - i * 1.5]), legN: { to: [30, 184], toe: 150 }, armN: { to: [166, 186], bend: 1 } })) },
    hangraise: { eq: { pull: [104, 40] }, dur: [1.3, 1.5], hold: [0.2, 0.4], keys: [
      { hip: [96, 142], trunk: 4, legN: { hip: 4, knee: 10, ankle: 30 }, armN: { to: [104, 42] } },
      { hip: [98, 140], trunk: -4, legN: { hip: 98, knee: 12, ankle: 20 }, armN: { to: [104, 42] } }] },
    revcrunch: { dur: [1.3, 1.5], hold: [0.2, 0.4], keys: [
      { hip: [104, 180], trunk: -90, legN: { hip: 90, knee: 90, ankle: 0 }, armN: { sh: 0, el: 0 } },
      { hip: [104, 172], trunk: -98, legN: { hip: 135, knee: 100, ankle: 0 }, armN: { sh: 0, el: 0 } }] },
    deadbug: { dur: [1.6, 1.6], hold: [0.3, 0.5], keys: [
      { hip: [104, 180], trunk: -90, legN: { hip: 90, knee: 90, ankle: 0 }, legF: { hip: 90, knee: 90, ankle: 0 }, armN: { sh: 90, el: 0 }, armF: { sh: 90, el: 0 } },
      { hip: [104, 180], trunk: -90, legN: { hip: 90, knee: 90, ankle: 0 }, legF: { hip: 12, knee: 4, ankle: 0 }, armN: { sh: 172, el: 0 }, armF: { sh: 90, el: 0 } }] },
  });
  /** Plan / library exercise name → animation. First match wins. */
  const BY_NAME = [
    [/back squat|^barbell squat/i, "squat"], [/goblet/i, "goblet"], [/bodyweight squat|sit squat|^squat$/i, "bwsquat"], [/bulgarian|split squat/i, "splitsquat"],
    [/step-up with knee/i, "stepknee"], [/step-?up/i, "stepup"], [/lunge/i, "lunge"], [/dumbbell romanian|stiff.*dumbbell|dumbbell.*stiff/i, "dbrdl"], [/romanian|stiff-legged/i, "rdl"],
    [/deadlift/i, "deadlift"], [/kettlebell swing|swings/i, "kbswing"], [/hip thrust/i, "hipthrust"], [/single-leg glute bridge|single leg glute/i, "slbridge"], [/glute bridge|butt lift|hip raise/i, "bridge"],
    [/glute-ham|nordic/i, "ghr"], [/superman/i, "superman"], [/leg press/i, "legpress"], [/leg extension/i, "legext"], [/leg curl|hamstring curl/i, "legcurl"],
    [/seated calf/i, "seatedcalf"], [/single-leg calf/i, "slcalf"], [/dumbbell calf/i, "dbcalf"], [/calf raise/i, "calfraise"],
    [/floor press/i, "floorpress"], [/incline.*(barbell|smith)/i, "inclinebb"], [/incline dumbbell press|incline db press/i, "inclinedb"], [/dumbbell bench/i, "dbbench"], [/bench press/i, "bench"],
    [/rear-delt|rear delt|reverse fly/i, "reardelt"], [/cable fly|crossover/i, "cablefly"], [/fly|flye/i, "fly"], [/decline push/i, "decline"], [/pike|handstand/i, "pike"], [/push-?up/i, "pushup"], [/bench dip/i, "benchdips"], [/dip/i, "dips"],
    [/arnold/i, "arnold"], [/seated (db|dumbbell) (shoulder )?press|dumbbell shoulder press/i, "dbpress"], [/overhead press|military press|shoulder press/i, "ohp"],
    [/cable lateral/i, "cablelateral"], [/lateral raise/i, "lateral"], [/pull-?apart/i, "pullapart"], [/face pull/i, "facepull"],
    [/one-arm (dumbbell )?row/i, "onearmrow"], [/t-bar/i, "tbarrow"], [/seated cable row|cable row/i, "cablerow"], [/inverted row/i, "invertedrow"], [/dumbbell row|bent-over dumbbell/i, "dbrow"], [/barbell row|bent over barbell row/i, "bbrow"],
    [/straight-arm/i, "straightarm"], [/pulldown/i, "pulldown"], [/pull-?up|chin-?up/i, "pullup"],
    [/incline dumbbell curl/i, "inclinecurl"], [/ez-bar curl|barbell curl/i, "ezcurl"], [/curl/i, "curl"], [/pushdown/i, "pushdown"], [/overhead.*triceps|triceps extension/i, "ohtricep"], [/skull/i, "skull"],
    [/plank/i, "plank"], [/hanging|leg raise/i, "hangraise"], [/reverse crunch/i, "revcrunch"], [/dead bug/i, "deadbug"],
  ];
  X.forExercise = name => { const m = BY_NAME.find(([re]) => re.test(name || "")); return m ? m[1] : null; };
})(typeof window !== "undefined" ? window : globalThis);
