/* Upper-body movements. © 2026 Aman Pathak. All rights reserved. */
(function (root) {
  const { A, FL, hang, line, stand, fstand, shoulder } = root.Anims || require("./anims.js");
  const Rg = root.Rig || require("./rig.js");
  const fromShoulder = (sh, trunk) => Rg.add(sh, trunk + 180, 46);
  const BENCH = [[50, 146], [150, 146], [150, 152], [50, 152]];
  const INCLINE = [[58, 120], [70, 112], [124, 147], [118, 154]];
  const SEAT = [[112, 148], [150, 148], [150, 154], [112, 154]];
  const lying = (hands, eq, extra = {}) => ({ eq, dur: [1.4, 1.4], hold: [0.3, 0.2], keys: hands.map(h => ({ hip: [132, 140], trunk: -90, legN: { to: [162, FL], flat: true }, armN: { to: h, bend: -1 }, ...extra })) });
  const incline = (hands, eq) => ({ eq: { ...eq, bench: INCLINE, box: SEAT }, dur: [1.4, 1.4], hold: [0.3, 0.2], keys: hands.map(h => ({ hip: [120, 141], trunk: -58, legN: { to: [154, FL], flat: true }, armN: { to: h, bend: -1 } })) });
  const push = (ankle, shTop, shBot, hand, extra = {}) => ({ eq: extra.eq || {}, dur: [1.3, 1.3], hold: [0.2, 0.2], keys: [shTop, shBot].map(s => ({ ...line(ankle, s), legN: { to: ankle, toe: extra.toe != null ? extra.toe : 150 }, armN: { to: hand, bend: 1 } })) });
  const seatedBox = { box: [[58, 150], [106, 150], [106, 190], [58, 190]], bench: [[56, 92], [62, 92], [62, 150], [56, 150]] };
  const rowKeys = (hip, trunk, top, legs = { to: [100, FL], flat: true }) => [{ hip, trunk, legN: legs, armN: { to: hang(hip, trunk, 55, 0) } }, { hip, trunk, legN: legs, armN: { to: top } }];
  Object.assign(A, {
    bench: lying([[93, 86], [95, 123]], { bar: true, plate: 18, bench: BENCH }),
    dbbench: lying([[93, 86], [95, 123]], { db: "big", bench: BENCH }),
    floorpress: { eq: { db: "big" }, dur: [1.4, 1.4], hold: [0.3, 0.4], keys: [[91, 124], [93, 160]].map(h => ({ hip: [130, 180], trunk: -90, legN: { to: [156, FL], flat: true }, armN: { to: h, bend: -1 } })) },
    inclinebb: incline([[84, 70], [88, 110]], { bar: true, plate: 18 }),
    inclinedb: incline([[84, 70], [88, 110]], { db: "big" }),
    fly: { view: "front", eq: { db: true }, dur: [1.4, 1.4], hold: [0.3, 0.3], keys: [fstand({ armR: { to: [168, 66], bend: 1 } }), fstand({ armR: { to: [110, 70], bend: 1 } })] },
    cablefly: { view: "front", eq: { cable: [190, 30] }, dur: [1.4, 1.4], hold: [0.3, 0.3], keys: [fstand({ armR: { to: [168, 58], bend: 1 } }), fstand({ armR: { to: [110, 92], bend: 1 } })] },
    pushup: push([20, 184], [142, 131], [146, 170], [142, 186]),
    decline: push([26, 152], [148, 131], [152, 168], [146, 186], { eq: { box: [[8, 156], [52, 156], [52, 190], [8, 190]] }, toe: 150 }),
    pike: { dur: [1.3, 1.3], hold: [0.2, 0.2], keys: [[122, 131], [126, 152]].map(s => ({ hip: [94, 106], trunk: Rg.angOf([94, 106], s), legN: { to: [58, FL], toe: 120 }, armN: { to: [134, 186], bend: 1 } })) },
    dips: { eq: { box: [[84, 92], [126, 92], [126, 97], [84, 97]], floor: false }, dur: [1.4, 1.4], hold: [0.2, 0.2], keys: [
      { hip: fromShoulder([100, 36], 6), trunk: 6, legN: { hip: -8, knee: 75, ankle: 20 }, armN: { to: [106, 91], bend: 1 } },
      { hip: fromShoulder([94, 66], 14), trunk: 14, legN: { hip: -8, knee: 75, ankle: 20 }, armN: { to: [106, 91], bend: 1 } }] },
    benchdips: { eq: { box: [[36, 142], [88, 142], [88, 190], [36, 190]] }, dur: [1.4, 1.4], hold: [0.2, 0.2], keys: [
      { hip: [94, 128], trunk: -4, legN: { to: [154, FL], toe: 60 }, armN: { to: [82, 140], bend: 1 } },
      { hip: [96, 154], trunk: -2, legN: { to: [154, FL], toe: 60 }, armN: { to: [82, 140], bend: 1 } }] },
    ohp: { eq: { bar: true, plate: 18 }, dur: [1.3, 1.5], hold: [0.2, 0.3], keys: [stand({ trunk: 2, armN: { to: [108, 63] } }), stand({ trunk: -2, armN: { to: [98, 5] } })] },
    dbpress: { eq: { db: "big", ...seatedBox }, dur: [1.3, 1.5], hold: [0.2, 0.3], keys: [[96, 98], [90, 44]].map(h => ({ hip: [84, 145], trunk: 0, legN: { to: [124, FL], flat: true }, armN: { to: h } })) },
    arnold: { eq: { db: "big", ...seatedBox }, dur: [1.5, 1.5], hold: [0.2, 0.3], keys: [[106, 92], [90, 44]].map(h => ({ hip: [84, 145], trunk: 0, legN: { to: [124, FL], flat: true }, armN: { to: h } })) },
    lateral: { view: "front", eq: { db: true }, dur: [1.2, 1.6], hold: [0.1, 0.4], keys: [fstand({ armR: { sh: 10, el: 12 } }), fstand({ armR: { sh: 88, el: 12 } })] },
    cablelateral: { view: "front", eq: { cable: [76, 186] }, dur: [1.2, 1.6], hold: [0.1, 0.4], keys: [fstand({ armR: { sh: 14, el: 10 }, armL: { sh: 8, el: 4 } }), fstand({ armR: { sh: 88, el: 10 }, armL: { sh: 8, el: 4 } })] },
    reardelt: { view: "back", eq: { db: true }, dur: [1.2, 1.6], hold: [0.1, 0.4], keys: [{ hip: [100, 112], tscale: 0.72, legR: { to: [110, FL] }, armR: { sh: 6, el: 12 } }, { hip: [100, 112], tscale: 0.72, legR: { to: [110, FL] }, armR: { sh: 82, el: 12 } }] },
    pullapart: { view: "back", eq: { stick: true }, dur: [1.2, 1.4], hold: [0.1, 0.5], keys: [fstand({ armR: { sh: 150, el: 0 } }), fstand({ armR: { sh: 92, el: 0 } })] },
    facepull: { eq: { cable: [196, 50], handle: true }, dur: [1.3, 1.5], hold: [0.2, 0.5], keys: [stand({ trunk: -4, armN: { to: [150, 58], bend: -1 } }), stand({ trunk: -6, armN: { to: [104, 46], bend: -1 } })] },
    bbrow: { eq: { bar: true, plate: 18 }, dur: [1.2, 1.6], hold: [0.2, 0.4], keys: rowKeys([78, 112], 62, [106, 114]) },
    dbrow: { eq: { db: true }, dur: [1.2, 1.6], hold: [0.2, 0.4], keys: rowKeys([78, 112], 62, [106, 114]) },
    tbarrow: { eq: { bar: true, plate: 16 }, dur: [1.2, 1.6], hold: [0.2, 0.4], keys: rowKeys([76, 114], 50, [106, 118]) },
    onearmrow: { eq: { db: true, box: [[118, 140], [176, 140], [176, 190], [118, 190]] }, dur: [1.2, 1.6], hold: [0.2, 0.4], keys: rowKeys([86, 122], 84, [116, 116], { to: [84, FL], flat: true }).map(k => ({ ...k, armF: { to: [158, 139] } })) },
    cablerow: { eq: { cable: [196, 166], handle: true, box: [[56, 172], [112, 172], [112, 190], [56, 190]] }, dur: [1.3, 1.5], hold: [0.2, 0.4], keys: [
      { hip: [82, 166], trunk: 18, legN: { to: [152, 178], toe: 60 }, armN: { to: [150, 150] } }, { hip: [82, 166], trunk: -6, legN: { to: [152, 178], toe: 60 }, armN: { to: [102, 142] } }] },
    invertedrow: { eq: { pull: [132, 108] }, dur: [1.3, 1.5], hold: [0.2, 0.4], keys: [[128, 164], [124, 126]].map(s => ({ ...line([22, 184], s), legN: { to: [22, 184], toe: 0 }, armN: { to: [132, 110], bend: -1 } })) },
    pulldown: { eq: { cable: [96, 6], handle: true, ...seatedBox }, dur: [1.3, 1.5], hold: [0.2, 0.4], keys: [[96, 40], [98, 94]].map(h => ({ hip: [84, 145], trunk: -10, legN: { to: [124, FL], flat: true }, armN: { to: h } })) },
    pullup: { eq: { pull: [104, 40] }, dur: [1.4, 1.4], hold: [0.3, 0.3], keys: [[100, 97], [98, 60]].map(s => ({ hip: fromShoulder(s, 6), trunk: 6, legN: { hip: 16, knee: 60, ankle: 20 }, armN: { to: [104, 42] } })) },
    straightarm: { eq: { cable: [176, 24], handle: true }, dur: [1.3, 1.5], hold: [0.2, 0.4], keys: [stand({ hip: [92, 108], trunk: 22, armN: { sh: 150, el: 4 } }), stand({ hip: [92, 108], trunk: 22, armN: { sh: 12, el: 4 } })] },
    curl: { eq: { db: true }, dur: [1.2, 1.6], hold: [0.2, 0.3], keys: [stand({ armN: { sh: 4, el: 8 } }), stand({ armN: { sh: 12, el: 138 } })] },
    ezcurl: { eq: { bar: true, plate: 10 }, dur: [1.2, 1.6], hold: [0.2, 0.3], keys: [stand({ armN: { sh: 4, el: 8 } }), stand({ armN: { sh: 12, el: 138 } })] },
    inclinecurl: { eq: { db: true, bench: INCLINE, box: SEAT }, dur: [1.2, 1.6], hold: [0.2, 0.3], keys: [{ hip: [120, 141], trunk: -58, legN: { to: [154, FL], flat: true }, armN: { sh: -64, el: 6 } }, { hip: [120, 141], trunk: -58, legN: { to: [154, FL], flat: true }, armN: { sh: -64, el: 130 } }] },
    pushdown: { eq: { cable: [116, 8], handle: true }, dur: [1.2, 1.4], hold: [0.2, 0.4], keys: [stand({ trunk: 12, armN: { sh: 12, el: 92 } }), stand({ trunk: 12, armN: { sh: 12, el: 4 } })] },
    ohtricep: { eq: { db: "big" }, dur: [1.4, 1.4], hold: [0.3, 0.3], keys: [stand({ armN: { sh: 172, el: 150 } }), stand({ armN: { sh: 172, el: 8 } })] },
    skull: { eq: { bar: true, plate: 10, bench: BENCH }, dur: [1.4, 1.4], hold: [0.3, 0.2], keys: [100, 100].map((sh, i) => ({ hip: [132, 140], trunk: -90, legN: { to: [162, FL], flat: true }, armN: { sh, el: i ? 118 : 8 } })) },
  });
})(typeof window !== "undefined" ? window : globalThis);
