/* Lower-body movements. © 2026 Aman Pathak. All rights reserved. */
(function (root) {
  const { A, FL, hang, stand } = root.Anims || require("./anims.js");
  const Rg = root.Rig || require("./rig.js");
  const fromShoulder = (sh, trunk) => Rg.add(sh, trunk + 180, 46); // hip for a given shoulder point and trunk angle
  const BAR_BACK = { tl: [0.96, -6], bend: 1 };
  Object.assign(A, {
    squat: { eq: { bar: "back", plate: 18 }, dur: [1.6, 1.2], hold: [0.4, 0.2], keys: [
      { hip: [96, 107], trunk: 8, legN: { to: [104, FL], flat: true }, armN: BAR_BACK },
      { hip: [78, 146], trunk: 42, legN: { to: [104, FL], flat: true }, armN: BAR_BACK }] },
    goblet: { eq: { db: "big" }, dur: [1.6, 1.2], hold: [0.4, 0.2], keys: [
      { hip: [96, 107], trunk: 4, legN: { to: [104, FL], flat: true }, armN: { tl: [0.8, 12], bend: 1 } },
      { hip: [82, 150], trunk: 22, legN: { to: [104, FL], flat: true }, armN: { tl: [0.8, 12], bend: 1 } }] },
    bwsquat: { dur: [1.6, 1.2], hold: [0.4, 0.2], keys: [
      { hip: [96, 107], trunk: 4, legN: { to: [104, FL], flat: true }, armN: { sh: 10, el: 4 } },
      { hip: [80, 148], trunk: 30, legN: { to: [104, FL], flat: true }, armN: { sh: 75, el: 0 } }] },
    splitsquat: { eq: { db: true, box: [[26, 152], [68, 152], [68, 190], [26, 190]] }, dur: [1.6, 1.3], hold: [0.3, 0.2], keys: [
      { hip: [94, 110], trunk: 6, legN: { to: [124, FL], flat: true }, legF: { to: [58, 147], toe: 268 }, armN: { sh: 2, el: 0 }, armF: { sh: 2, el: 0 } },
      { hip: [92, 140], trunk: 12, legN: { to: [124, FL], flat: true }, legF: { to: [58, 147], toe: 268 }, armN: { sh: 2, el: 0 }, armF: { sh: 2, el: 0 } }] },
    lunge: { eq: { db: true }, dur: [1.4, 1.4], hold: [0.5, 0.3], keys: [
      { hip: [98, 107], trunk: 3, legN: { to: [102, FL], flat: true }, legF: { to: [98, FL], flat: true }, armN: { sh: 2, el: 0 }, armF: { sh: 2, el: 0 } },
      { hip: [98, 142], trunk: 6, legN: { to: [135, FL], flat: true }, legF: { to: [64, 178], toe: 128 }, armN: { sh: 2, el: 0 }, armF: { sh: 2, el: 0 } }] },
    stepup: { eq: { db: true, box: [[106, 150], [152, 150], [152, 190], [106, 190]] }, dur: [1.4, 1.4], hold: [0.3, 0.4], keys: [
      { hip: [92, 110], trunk: 10, legN: { to: [126, 146], flat: true }, legF: { to: [92, FL], flat: true }, armN: { sh: 2, el: 0 }, armF: { sh: 2, el: 0 } },
      { hip: [120, 70], trunk: 4, legN: { to: [126, 146], flat: true }, legF: { to: [118, 146], flat: true }, armN: { sh: 2, el: 0 }, armF: { sh: 2, el: 0 } }] },
    stepknee: { eq: { box: [[106, 150], [152, 150], [152, 190], [106, 190]] }, dur: [1.4, 1.4], hold: [0.3, 0.5], keys: [
      { hip: [92, 110], trunk: 10, legN: { to: [126, 146], flat: true }, legF: { to: [92, FL], flat: true }, armN: { sh: 20, el: 70 }, armF: { sh: -20, el: 70 } },
      { hip: [120, 70], trunk: 2, legN: { to: [126, 146], flat: true }, legF: { to: [140, 110], toe: 130 }, armN: { sh: -25, el: 80 }, armF: { sh: 35, el: 80 } }] },
    rdl: { eq: { bar: true, plate: 18 }, dur: [1.8, 1.4], hold: [0.3, 0.3], keys: [
      { hip: [96, 107], trunk: 4, legN: { to: [100, FL], flat: true }, armN: { to: hang([96, 107], 4, 55, 2) } },
      { hip: [72, 114], trunk: 74, legN: { to: [100, FL], flat: true }, armN: { to: hang([72, 114], 74, 55, 0) } }] },
    dbrdl: { eq: { db: true }, dur: [1.8, 1.4], hold: [0.3, 0.3], keys: [
      { hip: [96, 107], trunk: 4, legN: { to: [100, FL], flat: true }, armN: { to: hang([96, 107], 4, 55, 2) } },
      { hip: [72, 114], trunk: 74, legN: { to: [100, FL], flat: true }, armN: { to: hang([72, 114], 74, 55, 0) } }] },
    deadlift: { eq: { bar: true, plate: 20 }, dur: [1.4, 1.6], hold: [0.5, 0.4], keys: [
      { hip: [80, 138], trunk: 55, legN: { to: [100, FL], flat: true }, armN: { to: [106, 167] } },
      { hip: [96, 107], trunk: 3, legN: { to: [100, FL], flat: true }, armN: { to: hang([96, 107], 3, 55, 2) } }] },
    kbswing: { eq: { db: "big" }, dur: [0.7, 0.7], hold: [0.05, 0.05], keys: [
      { hip: [76, 113], trunk: 64, legN: { to: [102, FL], flat: true }, armN: { sh: 4, el: 0 } },
      { hip: [96, 107], trunk: 0, legN: { to: [102, FL], flat: true }, armN: { sh: 88, el: 0 } }] },
    hipthrust: { eq: { bar: "hip", box: [[24, 150], [68, 150], [68, 190], [24, 190]] }, dur: [1.2, 1.6], hold: [0.2, 0.6], keys: [
      { hip: fromShoulder([64, 146], -50), trunk: -50, legN: { to: [134, FL], flat: true }, armN: { tl: [0.1, 6], bend: -1 } },
      { hip: fromShoulder([62, 146], -92), trunk: -92, legN: { to: [134, FL], flat: true }, armN: { tl: [0.1, 6], bend: -1 } }] },
    bridge: { dur: [1.2, 1.6], hold: [0.3, 0.8], keys: [
      { hip: fromShoulder([62, 181], -90), trunk: -90, legN: { to: [132, FL], flat: true }, armN: { sh: 0, el: 0 } },
      { hip: fromShoulder([62, 181], -118), trunk: -118, legN: { to: [132, FL], flat: true }, armN: { sh: -28, el: 0 } }] },
    slbridge: { dur: [1.2, 1.6], hold: [0.3, 0.8], keys: [
      { hip: fromShoulder([62, 181], -90), trunk: -90, legN: { to: [132, FL], flat: true }, legF: { to: [176, 172] }, armN: { sh: 0, el: 0 } },
      { hip: fromShoulder([62, 181], -118), trunk: -118, legN: { to: [132, FL], flat: true }, legF: { to: [172, 121] }, armN: { sh: -28, el: 0 } }] },
    ghr: { dur: [2.2, 1.6], hold: [0.3, 0.2], keys: [
      { hip: [100, 145], trunk: 0, legN: { to: [61, 184], toe: 268 }, armN: { tl: [0.75, 11], bend: 1 } },
      { hip: [127, 155], trunk: 42, legN: { to: [61, 184], toe: 268 }, armN: { tl: [0.75, 11], bend: 1 } }] },
    superman: { dur: [1.4, 1.6], hold: [0.3, 1], keys: [
      { hip: [92, 180], trunk: 90, legN: { hip: 0, knee: 0, ankle: 0 }, armN: { sh: 168, el: 0 } },
      { hip: [92, 180], trunk: 80, legN: { hip: -14, knee: 0, ankle: 0 }, armN: { sh: 172, el: 0 } }] },
    legpress: { eq: { sled: 40, box: [[46, 166], [96, 166], [96, 176], [46, 176]], bench: [[36, 132], [46, 126], [90, 164], [80, 170]] }, dur: [1.4, 1.6], hold: [0.3, 0.3], keys: [
      { hip: [82, 160], trunk: -56, legN: { to: [113, 120] }, armN: { sh: 22, el: 30 } },
      { hip: [82, 160], trunk: -56, legN: { to: [133, 95] }, armN: { sh: 22, el: 30 } }] },
    legext: { eq: { pad: "front", box: [[62, 150], [112, 150], [112, 158], [62, 158]], bench: [[56, 92], [64, 90], [70, 150], [62, 152]] }, dur: [1.2, 1.6], hold: [0.2, 0.5], keys: [
      { hip: [84, 141], trunk: -8, legN: { hip: 82, knee: 88, ankle: 0 }, armN: { sh: 18, el: 40 } },
      { hip: [84, 141], trunk: -8, legN: { hip: 82, knee: 6, ankle: 0 }, armN: { sh: 18, el: 40 } }] },
    legcurl: { eq: { pad: "back", bench: [[40, 154], [162, 154], [162, 160], [40, 160]] }, dur: [1.2, 1.6], hold: [0.2, 0.5], keys: [
      { hip: [100, 146], trunk: 90, legN: { hip: 0, knee: 4, ankle: 20 }, armN: { sh: 120, el: 40 } },
      { hip: [100, 146], trunk: 90, legN: { hip: 0, knee: 120, ankle: 20 }, armN: { sh: 120, el: 40 } }] },
    calfraise: { eq: { bar: "back", plate: 5 }, dur: [1, 1.6], hold: [0.3, 0.8], keys: [
      stand({ legN: { to: [100, FL], toe: 90 }, armN: { tl: [0.96, -6], bend: 1 } }),
      stand({ hip: [96, 98], legN: { to: [100, 177], toe: 128 }, armN: { tl: [0.96, -6], bend: 1 } })] },
    dbcalf: { eq: { db: true }, dur: [1, 1.6], hold: [0.3, 0.8], keys: [
      stand({ legN: { to: [100, FL], toe: 90 }, armN: { sh: 2, el: 0 } }), stand({ hip: [96, 98], legN: { to: [100, 177], toe: 128 }, armN: { sh: 2, el: 0 } })] },
    slcalf: { eq: { wall: 128 }, dur: [1, 1.6], hold: [0.3, 0.8], keys: [
      stand({ legN: { to: [100, FL], toe: 90 }, legF: { to: [80, 158] }, armN: { to: [127, 92] } }),
      stand({ hip: [96, 98], legN: { to: [100, 177], toe: 128 }, legF: { to: [80, 150] }, armN: { to: [127, 86] } })] },
    seatedcalf: { eq: { box: [[44, 152], [96, 152], [96, 190], [44, 190]] }, dur: [1, 1.6], hold: [0.3, 0.8], keys: [
      { hip: [78, 146], trunk: 4, legN: { to: [119, FL], toe: 90 }, armN: { to: [116, 141] } },
      { hip: [78, 146], trunk: 4, legN: { to: [119, 177], toe: 128 }, armN: { to: [116, 134] } }] },
  });
})(typeof window !== "undefined" ? window : globalThis);
