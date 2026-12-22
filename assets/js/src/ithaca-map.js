/* Hand-made model of Level 1 of Son of Ithaca.
   Every plateau is a polygon drawn by hand over the measured plan of the level (1 unit = 1 m).
   x grows to the right of the map and z grows towards the beach.
   buildLevel('final') and buildLevel('blockout') share the same layout.
   The islands are raised 7 m so that the whole level uses one sea level. */
import * as THREE from 'three';

export const FRAME = { x0: -115, x1: 255, z0: -412, z1: 34 };
const SEA = -2;

const COLORS = {
  final: { grass: 0x9C8E56, high: 0xA8945C, sand: 0xD9C08C, rock: 0x7D6650, stone: 0xCDC1AC, dark: 0x5E574E, wood: 0x8A6A48, water: 0x86ACA8, sea: 0x7FA3A8, foam: 0xD8E2DA, pineA: 0xB9683A, pineB: 0x77824C, treeA: 0xCB7F3F, treeB: 0x9A9449, trunk: 0x5D4836, key: 0x3B4C61 },
  blockout: { grass: 0xDDD7CB, high: 0xDDD7CB, sand: 0xDDD7CB, rock: 0xBDB6A8, stone: 0xCFC8BA, dark: 0xA9A294, wood: 0xB9B09F, water: 0xA9B9C6, sea: 0xB4C1CB, ramp: 0x9FB0C2, key: 0x56697F },
};

/* top: number or (x, z) => y. skirt: how far the cliff opens at the bottom. */
const slopeZ = (z0, y0, z1, y1) => (x, z) => y0 + (y1 - y0) * Math.min(1, Math.max(0, (z - z0) / (z1 - z0)));
const slopeX = (x0, y0, x1, y1) => (x) => y0 + (y1 - y0) * Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));

const LAND = [
  // Start: beach, path between two hills and first clearing
  { n: 'beach', c: 'sand', top: 0, base: -8, skirt: 5, p: [[14, 11], [20, 0], [24, -9], [35, -9], [38, -5], [45, 5], [50, 9], [49, 16], [41, 21], [32, 24], [25, 24], [17, 18]] },
  { n: 'path', c: 'grass', ramp: 1, top: slopeZ(-6, 0, -44, 8.6), base: -8, skirt: 0, p: [[24, -5], [36, -5], [32, -16], [32, -45], [24, -45], [24, -14]] },
  { n: 'clearing', c: 'grass', top: 8.6, base: -8, skirt: 0, p: [[-18, -58], [16, -40], [33, -40], [48, -60], [48, -76], [38, -90], [20, -92], [-2, -86], [-14, -78]] },
  { n: 'clearing down', c: 'grass', ramp: 1, top: slopeZ(-88, 8.6, -103, 3.4), base: -8, skirt: 0, p: [[22, -87], [40, -87], [56, -104], [27, -108], [27, -98]] },
  { n: 'left hill', c: 'high', top: 23, base: -8, skirt: 7, p: [[-39, -56], [-38, -32], [-28, -26], [10, -16], [13, -24], [12, -42], [-19, -56], [-21, -68], [-9, -86], [-8, -96], [-21, -92], [-32, -73]] },
  { n: 'left step', c: 'grass', top: 10.8, base: -8, skirt: 3, p: [[14, -8], [22, -12], [25, -20], [25, -42], [14, -42]] },
  { n: 'left back', c: 'high', top: 17, base: -8, skirt: 9, p: [[-26, -110], [-8, -97], [-2, -84], [18, -87], [25, -98], [25, -110], [20, -118], [2, -134], [-16, -130]] },
  { n: 'right step', c: 'grass', top: 11, base: -8, skirt: 3, p: [[34, -14], [48, -4], [49, -32], [47, -48], [40, -50], [33, -40]] },
  { n: 'right hill', c: 'high', top: 17, base: -8, skirt: 4, p: [[43, -36], [46, -32], [71, -54], [59, -64], [48, -54]] },
  { n: 'right back', c: 'high', top: slopeX(50, 13, 88, 20), base: -8, skirt: 4, p: [[42, -78], [58, -65], [72, -55], [90, -68], [112, -96], [112, -116], [106, -130], [94, -139], [82, -132], [76, -118], [72, -104], [64, -94], [48, -90]] },
  { n: 'ground under the hills', c: 'rock', top: 1, base: -8, skirt: 3, p: [[-30, -62], [-34, -34], [10, -20], [22, -26], [36, -26], [46, -12], [48, -34], [68, -54], [100, -78], [178, -78], [184, -110], [110, -124], [60, -98], [26, -112], [4, -130], [-10, -136], [-24, -132], [-26, -104]] },
  // Centre
  { n: 'centre', c: 'grass', top: 3.4, base: -8, skirt: 2, p: [[25, -122], [28, -113], [27, -106], [56, -102], [74, -106], [80, -128], [96, -138], [114, -128], [134, -126], [134, -206], [118, -210], [108, -206], [72, -200], [66, -184], [55, -166], [44, -150], [30, -142], [29, -131]] },
  { n: 'lake shore', c: 'grass', top: 3, base: -8, skirt: 1, p: [[107, -206], [110, -210], [136, -213], [142, -206], [134, -196], [120, -196]] },
  // Hermes side
  { n: 'hermes field', c: 'grass', top: 4.6, base: -8, skirt: 3, p: [[-4, -139], [3, -140], [12, -149], [30, -163], [46, -181], [58, -196], [64, -210], [50, -216], [16, -214], [-18, -210], [-32, -206], [-36, -170], [-24, -140]] },
  { n: 'hermes west', c: 'grass', top: slopeX(-60, 3, -40, 7.6), base: -8, skirt: 14, p: [[-16, -136], [-24, -146], [-34, -166], [-31, -190], [-29, -205], [-46, -208], [-59, -196], [-60, -168], [-42, -144], [-28, -132]] },
  { n: 'mound ramp', c: 'grass', ramp: 1, top: slopeZ(-199, 4.6, -213, 16), base: -8, skirt: 0, p: [[-10, -198], [4, -198], [4, -214], [-10, -214]] },
  { n: 'left mound', c: 'grass', top: 16, base: -8, skirt: 5, p: [[-13, -210], [15, -210], [18, -222], [16, -243], [-7, -243], [-13, -234]] },
  { n: 'right mound', c: 'grass', top: 16, base: -8, skirt: 5, p: [[39, -210], [58, -212], [62, -224], [59, -244], [39, -244], [37, -226]] },
  { n: 'between mounds', c: 'grass', top: 4, base: -8, skirt: 1, p: [[14, -208], [42, -208], [42, -246], [14, -246]] },
  { n: 'mound shelf', c: 'grass', top: 5.4, base: -8, skirt: 2, p: [[-16, -244], [-15, -232], [-10, -230], [16, -240], [36, -240], [62, -210], [70, -220], [71, -236], [63, -251], [40, -250], [18, -249], [-10, -249]] },
  { n: 'dock ramp', c: 'grass', ramp: 1, top: slopeZ(-246, 5.4, -260, 1.2), base: -8, skirt: 1, p: [[24, -246], [40, -246], [40, -258], [32, -261], [24, -261]] },
  // Islands
  { n: 'island a', c: 'sand', top: 1, base: -8, skirt: 3, p: [[-69, -230], [-62, -243], [-50, -244], [-39, -237], [-36, -229], [-43, -218], [-49, -214], [-60, -216], [-66, -222]] },
  { n: 'island b', c: 'sand', top: 1, base: -8, skirt: 2, p: [[-69, -270], [-60, -275], [-46, -273], [-42, -267], [-48, -257], [-60, -257], [-67, -262]] },
  { n: 'hermes island', c: 'sand', top: 1.4, base: -8, skirt: 3, p: [[-96, -308], [-74, -346], [-60, -346], [-43, -325], [-41, -305], [-40, -281], [-47, -276], [-70, -271], [-93, -278]] },
  { n: 'hermes plateau', c: 'grass', top: 9, base: -8, skirt: 3, p: [[-88, -311], [-76, -337], [-58, -337], [-48, -324], [-50, -306], [-58, -309], [-66, -313], [-78, -312]] },
  { n: 'hermes ramp', c: 'grass', ramp: 1, top: slopeZ(-292, 1.4, -312, 9), base: -8, skirt: 0, p: [[-79, -313], [-66, -314], [-63, -302], [-66, -291], [-74, -291], [-79, -300]] },
  { n: 'beach island', c: 'sand', top: 1, base: -8, skirt: 3, p: [[-8, -321], [-3, -330], [6, -334], [17, -329], [27, -326], [33, -306], [36, -297], [24, -287], [15, -282], [5, -285], [-6, -299]] },
  { n: 'small a', c: 'sand', top: 0.8, base: -8, skirt: 1.5, p: ring(-18, -294, 5.2, 7) },
  { n: 'small b', c: 'sand', top: 0.8, base: -8, skirt: 1.5, p: ring(-1, -281, 6, 7) },
  { n: 'small c', c: 'sand', top: 0.8, base: -8, skirt: 1.5, p: ring(21, -278, 5.2, 7) },
  { n: 'small d', c: 'sand', top: 0.8, base: -8, skirt: 1.5, p: ring(6, -353, 4, 7) },
  // Apollo side
  { n: 'apollo start', c: 'grass', top: 4, base: -8, skirt: 1, p: [[106, -126], [106, -108], [122, -92], [176, -92], [186, -104], [184, -134], [134, -136], [116, -132]] },
  { n: 'south hills', c: 'high', top: 14, base: -8, skirt: 4, p: [[106, -86], [104, -78], [178, -76], [181, -88], [180, -100], [172, -104], [160, -98], [130, -98], [114, -106]] },
  { n: 'garden ramp', c: 'grass', ramp: 1, top: slopeX(170, 4, 184, 9), base: -8, skirt: 0, p: [[169, -126], [185, -126], [185, -106], [170, -108]] },
  { n: 'garden', c: 'grass', top: 9, base: -8, skirt: 4, p: [[183, -90], [183, -118], [228, -120], [229, -108], [230, -96], [225, -88], [206, -85]] },
  { n: 'terrace ramp', c: 'grass', ramp: 1, top: slopeZ(-114, 9, -127, 18), base: -8, skirt: 2, p: [[190, -113], [236, -113], [238, -128], [186, -128]] },
  { n: 'terrace', c: 'grass', top: 18, base: -8, skirt: 4, p: [[182, -127], [239, -126], [239, -153], [182, -153]] },
  { n: 'bridge head', c: 'grass', top: 18, base: -8, skirt: 1, p: [[132, -134], [155, -137], [157, -176], [132, -176]] },
  { n: 'mountain ramp', c: 'grass', ramp: 1, top: slopeZ(-167, 18, -193, 30), base: -8, skirt: 1, p: [[132, -166], [144, -166], [144, -194], [132, -194]] },
  { n: 'cave back', c: 'grass', top: 4, base: -8, skirt: 1, p: [[156, -150], [159, -154], [161, -166], [173, -167], [181, -160], [186, -164], [186, -176], [156, -176]] },
  { n: 'small mountain', c: 'grass', top: 30, base: -8, skirt: 1.5, p: [[132, -192], [143, -192], [143, -173], [186, -173], [192, -190], [192, -206], [134, -206]] },
  { n: 'apollo shrine', c: 'grass', top: 35, base: -8, skirt: 2, p: [[186, -174], [190, -158], [228, -156], [230, -206], [190, -206], [190, -190]] },
  { n: 'ridge', c: 'grass', top: 30, base: -8, skirt: 1, p: [[166, -204], [180, -204], [182, -292], [166, -292]] },
  { n: 'ridge rock', c: 'rock', top: 50, base: -8, skirt: 4, p: [[180, -208], [198, -208], [200, -286], [190, -294], [184, -284], [179, -250]] },
  { n: 'ridge ramp', c: 'grass', ramp: 1, top: slopeZ(-289, 30, -304, 40), base: -8, skirt: 1, p: [[166, -288], [183, -288], [183, -305], [166, -305]] },
  { n: 'north shore', c: 'grass', top: 7, base: -8, skirt: 2, p: [[72, -326], [68, -310], [76, -292], [83, -279], [116, -277], [165, -278], [166, -300], [128, -300], [92, -320]] },
  { n: 'peninsula', c: 'grass', top: 6, base: -8, skirt: 1, p: [[150, -280], [161, -280], [159, -264], [159, -250], [149, -250], [151, -264]] },
  { n: 'east terrace', c: 'grass', top: 40, base: -8, skirt: 3, p: [[149, -302], [183, -302], [184, -354], [151, -354]] },
  { n: 'gate step', c: 'grass', top: 40, base: -8, skirt: 0, p: [[136, -312], [152, -312], [152, -319], [136, -319]] },
  { n: 'west terrace', c: 'grass', top: 40, base: -8, skirt: 3, p: [[102, -293], [128, -293], [139, -308], [139, -358], [102, -358]] },
  { n: 'corridor', c: 'grass', top: 30, base: -8, skirt: 0, p: [[138, -318], [152, -318], [152, -360], [138, -360]] },
  { n: 'mountain descent', c: 'grass', ramp: 1, top: slopeX(92, 21, 142, 30), base: -8, skirt: 1, p: [[91, -284], [132, -284], [140, -291], [151, -312], [138, -312], [128, -292], [103, -292], [103, -316], [91, -316]] },
  { n: 'cerberus terrace', c: 'grass', top: 20, base: -8, skirt: 3, p: [[72, -328], [92, -314], [104, -314], [104, -366], [73, -366]] },
  { n: 'back mountain', c: 'rock', top: (x, z) => 53 + 5 * Math.sin(x * 0.07) + (z < -385 ? 4 : 0), base: -8, skirt: 3, p: [[67, -344], [74, -344], [74, -365], [103, -365], [103, -349], [140, -355], [186, -355], [189, -372], [185, -392], [178, -409], [70, -409], [66, -390]] },
  { n: 'west cliff', c: 'rock', top: slopeZ(-410, 34, -262, 13), base: -8, skirt: 6, p: [[29, -409], [43, -409], [40, -380], [43, -340], [47, -306], [58, -276], [64, -258], [56, -252], [48, -262], [38, -290], [34, -330], [32, -370]] },
  { n: 'river head', c: 'grass', top: slopeZ(-405, 15, -340, 5.6), base: -8, skirt: 1, p: [[42, -409], [70, -409], [67, -342], [44, -338]] },
];

function ring(x, z, r, n, r2 = r) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.4;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r2];
  });
}

/* Water surfaces. The big one sits under the centre and fills the river, the lake and the cave. */
const WATER = [
  { y: 2.2, p: [[-14, -122], [22, -118], [34, -128], [60, -166], [76, -196], [108, -204], [144, -206], [150, -140], [186, -140], [186, -206], [170, -206], [170, -282], [74, -290], [70, -346], [42, -346], [46, -306], [60, -262], [72, -236], [66, -206], [44, -176], [8, -146]] },
  { y: 9, p: [[-15, -60], [2, -58], [20, -44], [25, -59], [27, -69], [20, -77], [-2, -81], [-11, -70]] },
  { y: 5, p: [[-13, -175], [-6, -186], [4, -187], [8, -178], [4, -168], [-5, -166]] },
  { y: 16.4, p: [[-2, -219], [5, -217], [10, -226], [8, -233], [3, -233], [-2, -226]] },
  { y: 3.8, p: [[56, -100], [64, -97], [72, -102], [71, -106], [62, -104]] },
];

const BRIDGES = [
  // from, to, width, y0, y1
  { a: [7, -147], b: [28, -133], w: 9, y: [4.8, 3.8], rail: 1 },
  { a: [14, -220], b: [40, -220], w: 9, y: [16.3, 16.3], rail: 1 },
  { a: [153, -143], b: [186, -143], w: 9, y: [18.3, 18.3], rail: 1 },
  { a: [-12, -241], b: [-37, -240], w: 5, y: [5.6, 1.4], wood: 1 },
  { a: [-58, -252], b: [-59, -270], w: 6, y: [1.4, 1.4], wood: 1 },
  { a: [-60, -293], b: [-37, -293], w: 6, y: [1.8, 1.4], wood: 1 },
  { a: [28, -254], b: [28, -272], w: 6, y: [1.6, 1.4], wood: 1 },
];

/* Moon gates: x, z, turn */
const GATES = [[172, -205, 0], [136, -315, 1], [114, -346, 0], [102, -242, 1], [146, -226, 0.6]];
/* Puzzle statues: type (f fires, t turns, g gate), x, z, height of its pillar in the water */
const STATUES = [
  ['f', 162, -185], ['t', 163, -198], ['g', 179, -198],
  ['f', 164, -269, 1], ['t', 142, -269, 1], ['t', 143, -258, 1], ['g', 164, -258, 1],
  ['f', 169, -323], ['t', 157, -313], ['t', 158, -324], ['t', 127, -314], ['g', 127, -324], ['g', 127, -307],
  ['f', 92, -216, 1], ['t', 93, -242, 1], ['t', 98, -242, 1], ['t', 108, -242, 1], ['g', 98, -216, 1], ['g', 108, -216, 1],
];
/* Goals: masks and Cerberus statues */
const GOALS = [[-68, -325, 'mask'], [204, -178, 'mask'], [49, -230, 'cerberus'], [87, -352, 'cerberus'], [176, -224, 'cerberus']];
const ALTAR = [62, -110];
/* Low walls, as [x, z] lines */
const WALLS = [
  [[127, -134], [130, -128], [136, -123], [146, -121], [152, -124]], [[172, -136], [181, -136]],
  [[185, -117], [185, -102], [210, -102]], [[218, -102], [225, -102]],
  [[189, -173], [191, -166], [195, -159], [221, -157]], [[223, -170], [223, -192]], [[195, -197], [221, -197]],
  [[136, -205], [166, -205]], [[178, -205], [190, -205]],
  [[151, -303], [174, -301], [174, -314]], [[119, -346], [138, -341]], [[108, -347], [104, -346]],
  [[-8, -215], [-8, -243], [-1, -243]], [[-4, -215], [6, -215]],
  [[-33, -160], [-24, -153]], [[0, -158], [10, -156]],
];

/* ---------- Builders ---------- */
function rng(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

const area = (p) => p.reduce((s, [x, z], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * z; }, 0) / 2;

function offset(p, d) {
  const n = p.length;
  return p.map((c, i) => {
    const a = p[(i + n - 1) % n], b = p[(i + 1) % n];
    const e1 = [c[0] - a[0], c[1] - a[1]], e2 = [b[0] - c[0], b[1] - c[1]];
    const l1 = Math.hypot(...e1), l2 = Math.hypot(...e2);
    const n1 = [e1[1] / l1, -e1[0] / l1], n2 = [e2[1] / l2, -e2[0] / l2];
    let m = [n1[0] + n2[0], n1[1] + n2[1]];
    const l = Math.hypot(...m) || 1;
    m = [m[0] / l, m[1] / l];
    const k = Math.min(1.6, 1 / Math.max(0.3, m[0] * n1[0] + m[1] * n1[1]));
    return [c[0] + m[0] * d * k, c[1] + m[1] * d * k];
  });
}

function inside(p, x, z) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
  }
  return r;
}

const topOf = (l, x, z) => (typeof l.top === 'function' ? l.top(x, z) : l.top);

export function heightAt(x, z) {
  let y = -Infinity;
  LAND.forEach((l) => { if (inside(l.p, x, z)) y = Math.max(y, topOf(l, x, z)); });
  return y;
}

/* Splits long edges so slopes and cliffs get enough points */
function dense(p, step) {
  const out = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  });
  return out;
}

export function buildLevel(version = 'final', trees = []) {
  const final = version === 'final';
  const col = COLORS[version];
  const rand = rng(41);
  const buckets = {};
  const push = (key, a, b, c) => { (buckets[key] ||= []).push(...a, ...b, ...c); };
  const quad = (key, a, b, c, d) => { push(key, a, b, c); push(key, a, c, d); };
  const lines = [];

  const box = (key, x, y, z, w, h, d, ry = 0) => {
    const c = Math.cos(ry), s = Math.sin(ry);
    const v = (dx, dy, dz) => [x + dx * c + dz * s, y + dy, z - dx * s + dz * c];
    const [a, e, g] = [w / 2, h, d / 2];
    const lo = [v(-a, 0, -g), v(a, 0, -g), v(a, 0, g), v(-a, 0, g)], hi = [v(-a, e, -g), v(a, e, -g), v(a, e, g), v(-a, e, g)];
    quad(key, hi[3], hi[2], hi[1], hi[0]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(key, lo[j], lo[i], hi[i], hi[j]); }
  };
  const cone = (key, x, y, z, r, h, n, turn = 0, r2 = 0) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + turn, b = ((i + 1) / n) * Math.PI * 2 + turn;
      const p = (t, q, yy) => [x + Math.cos(t) * q, yy, z + Math.sin(t) * q];
      if (r2) { quad(key, p(b, r, y), p(a, r, y), p(a, r2, y + h), p(b, r2, y + h)); push(key, p(b, r2, y + h), p(a, r2, y + h), [x, y + h, z]); }
      else push(key, p(b, r, y), p(a, r, y), [x, y + h, z]);
    }
  };
  const blob = (key, x, y, z, r, h) => {
    const g = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().getAttribute('position');
    const t = rand() * 6;
    for (let i = 0; i < g.count; i += 3) {
      const v = [0, 1, 2].map((k) => {
        const px = g.getX(i + k), py = g.getY(i + k), pz = g.getZ(i + k);
        return [x + (px * Math.cos(t) - pz * Math.sin(t)) * r, y + py * h, z + (px * Math.sin(t) + pz * Math.cos(t)) * r];
      });
      push(key, ...v);
    }
  };

  // Ground
  LAND.forEach((l) => {
    let p = area(l.p) > 0 ? l.p.slice() : l.p.slice().reverse();
    p = dense(p, final ? 9 : 400);
    const top = p.map(([x, z]) => [x, topOf(l, x, z), z]);
    const key = !final && l.ramp ? 'ramp' : l.c === 'rock' && final ? 'rock' : l.c;
    const tris = THREE.ShapeUtils.triangulateShape(p.map(([x, z]) => new THREE.Vector2(x, z)), []);
    tris.forEach(([a, b, c]) => {
      const A = p[a], B = p[b], C = p[c];
      const up = (B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) > 0;
      if (up) push(key, top[a], top[b], top[c]); else push(key, top[a], top[c], top[b]);
    });
    const n = p.length;
    if (final) {
      const mid = offset(p, l.skirt * 0.35), low = offset(p, l.skirt);
      const rough = Math.min(1.6, 0.4 + l.skirt * 0.18);
      const M = mid.map(([x, z], i) => [x + (rand() - 0.5) * rough, top[i][1] - (top[i][1] - l.base) * (0.3 + rand() * 0.2), z + (rand() - 0.5) * rough]);
      const L = low.map(([x, z]) => [x + (rand() - 0.5) * rough * 1.6, l.base, z + (rand() - 0.5) * rough * 1.6]);
      const side = l.c === 'sand' ? 'sand' : 'rock';
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad(side, M[j], M[i], top[i], top[j]); quad(side, L[j], L[i], M[i], M[j]); }
    } else {
      const L = top.map(([x, , z]) => [x, l.base, z]);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        quad('rock', L[j], L[i], top[i], top[j]);
        lines.push(...top[i], ...top[j], ...top[i], ...L[i]);
      }
    }
  });

  // Water
  WATER.forEach(({ y, p }) => {
    const add = (key, q, h) => THREE.ShapeUtils.triangulateShape(q.map(([x, z]) => new THREE.Vector2(x, z)), []).forEach(([a, b, c]) => {
      const v = [a, b, c].map((i) => [q[i][0], h, q[i][1]]);
      const up = (q[b][1] - q[a][1]) * (q[c][0] - q[a][0]) - (q[b][0] - q[a][0]) * (q[c][1] - q[a][1]) > 0;
      if (up) push(key, ...v); else push(key, v[0], v[2], v[1]);
    });
    const q = area(p) > 0 ? p : p.slice().reverse();
    if (final && y > 3) add('foam', offset(q, 0.9), y - 0.12);
    add('water', q, y);
  });

  // Sanctuary: a round hall of steps that goes down to the portal, open towards Athena's altar
  const [sx, sz] = [97, -177];
  const steps = [[29, 10], [26, 8.4], [23.5, 6.6], [21, 4.9], [18.5, 3.9]];
  const seg = 40;
  steps.forEach(([r, y], k) => {
    const inner = steps[k + 1] ? steps[k + 1][0] : 16;
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2, b = ((i + 1) / seg) * Math.PI * 2, m = (a + b) / 2;
      if (Math.abs(m - 1.95) < 0.24) continue;
      const P = (t, q, h) => [sx + Math.cos(t) * q, h, sz + Math.sin(t) * q];
      quad('stone', P(a, r, y), P(a, inner, y), P(b, inner, y), P(b, r, y));
      quad('stone', P(b, inner, 3), P(b, inner, y), P(a, inner, y), P(a, inner, 3));
      if (k === 0) quad('stone', P(a, r, 0), P(a, r, y), P(b, r, y), P(b, r, 0));
      if (!final) lines.push(...P(a, r, y), ...P(b, r, y));
    }
  });
  [-0.24, 0.24].forEach((d) => box('stone', sx + Math.cos(1.95 + d) * 22.5, 2, sz + Math.sin(1.95 + d) * 22.5, 13, 8.4, 1.4, -(1.95 + d)));
  cone('dark', sx, 3, sz, 16.2, 0.55, 32, 0, 16);
  cone('water', sx, 3.5, sz, 13, 0.25, 32, 0, 13);
  cone('dark', sx, 3.7, sz, 8.4, 0.5, 24, 0, 8.2);
  cone('key', sx, 4.2, sz, 4.4, 0.25, 24, 0, 4.4);

  // Bridges
  BRIDGES.forEach(({ a, b, w, y, rail, wood }) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = -uz, nz = ux;
    const at = (t, o, h) => [a[0] + ux * t + nx * o, y[0] + ((y[1] - y[0]) * t) / L + h, a[1] + uz * t + nz * o];
    const deck = (t0, t1, o0, o1, h0, h1, key) => {
      const A = [at(t0, o0, h0), at(t1, o0, h0), at(t1, o1, h0), at(t0, o1, h0)], B = [at(t0, o0, h1), at(t1, o0, h1), at(t1, o1, h1), at(t0, o1, h1)];
      quad(key, B[3], B[2], B[1], B[0]);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(key, A[j], A[i], B[i], B[j]); }
    };
    const key = wood ? 'wood' : 'stone';
    if (wood && final) for (let t = 0; t + 1.5 < L; t += 1.8) deck(t, t + 1.5, -w / 2 + rand() * 0.4, w / 2 - rand() * 0.4, -0.4, 0.2, key);
    else deck(0, L, -w / 2, w / 2, -1, 0.2, key);
    if (rail) [-1, 1].forEach((s) => deck(0, L, s * (w / 2) - 0.4, s * (w / 2) + 0.4, 0, 1.6, key));
    if (rail) [0.3, 0.7].forEach((t) => { const c = at(L * t, 0, 0); box(key, c[0], -4, c[2], 3, c[1] + 3.4, w - 1.5, Math.atan2(-uz, ux)); });
  });

  // Gates, statues and goals
  const ground = (x, z, fallback) => { const y = heightAt(x, z); return Number.isFinite(y) ? y : fallback; };
  GATES.forEach(([x, z, turn]) => {
    const ry = turn * Math.PI / 2, y = ground(x, z, 2.2);
    const d = [Math.cos(ry), -Math.sin(ry)];
    [-1, 1].forEach((s) => {
      box('stone', x + d[0] * 4.6 * s, y, z + d[1] * 4.6 * s, 2, 10, 2, ry);
      if (final) box('stone', x + d[0] * 4.6 * s, y + 10, z + d[1] * 4.6 * s, 3, 1, 3, ry);
    });
    box('stone', x, y + (final ? 11 : 10), z, 12.5, 1.6, 2.2, ry);
    box('key', x, y, z, 7.2, 8, 0.7, ry);
  });
  STATUES.forEach(([t, x, z, wet]) => {
    const y = wet ? 6.2 : ground(x, z, 3);
    if (wet) box('stone', x, -4, z, 3, 10.2, 3);
    if (final) { cone('stone', x, y, z, 1.3, 1.4, 8, 0, 1.1); cone(t === 't' ? 'key' : 'dark', x, y + 1.4, z, 0.9, 2.6, 7, 0, 0.5); blob('stone', x, y + 4.4, z, 0.8, 0.8); } else box(t === 't' ? 'key' : 'stone', x, y, z, 2, 4, 2);
  });
  GOALS.forEach(([x, z, kind]) => {
    const y = ground(x, z, 3);
    cone('stone', x, y, z, 5, 0.8, 10, 0, 4.6);
    if (kind === 'mask') { box('stone', x, y + 0.8, z, 3, 3, 3); cone('key', x, y + 3.8, z, 1.7, 4, 6, 0, 1); } else { box('stone', x, y + 0.8, z, 4, 2.4, 4); [-1.3, 0, 1.3].forEach((d) => cone('key', x + d, y + 3.2, z, 0.9, d ? 3 : 4, 6, 0, 0.6)); }
  });
  { const [x, z] = ALTAR, y = ground(x, z, 3.4); cone('stone', x, y, z, 4, 0.8, 8, 0, 3.6); cone('key', x, y + 0.8, z, 1.4, 5, 6, 0, 0.9); }

  // Walls
  WALLS.forEach((w) => w.slice(1).forEach((b, i) => {
    const a = w[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = final ? Math.max(1, Math.round(L / 5)) : 1, ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
      box('stone', x, ground(x, z, 3) - 0.5, z, L / n - (final ? 0.4 : 0), final ? 2.2 + rand() * 0.8 : 2.4, 1.3, ry);
    }
  }));

  if (final) {
    // Tall rocks around the Hermes shrine and on the coast
    [[-84, -322], [-80, -331], [-73, -338], [-65, -340], [-57, -338], [-51, -330], [-47, -320]].forEach(([x, z]) => cone('rock', x, -2, z, 5, 22 + rand() * 6, 5, rand() * 6));
    [[-42, -24], [-34, -20], [-25, -16], [-15, -12], [-7, -10], [2, -7], [9, -4], [54, -38], [62, -44], [73, -51], [100, -74], [111, -72], [190, -86], [231, -110], [-1, -251], [-9, -247], [4, -250]].forEach(([x, z]) => cone('rock', x, -8, z, 6 + rand() * 2, 17 + rand() * 8, 5, rand() * 6));
    [[-66, -300], [-79, -304], [104, -343], [124, -118], [196, -154], [157, -297], [177, -352], [130, -288], [72, -338], [68, -253], [66, -226], [64, -216], [212, -147], [145, -141], [36, -139], [-15, -70]].forEach(([x, z]) => blob('stone', x, ground(x, z, 2) + 0.8, z, 2.4 + rand() * 2, 2 + rand() * 1.6));
    // Boat on the beach
    box('wood', 43, 0, 14, 5, 2.2, 12, 0.25); cone('wood', 41.6, 1.8, 11, 0.5, 9, 5, 0, 0.3);
    // Columns
    [[76, -158], [117, -158], [117, -198], [76, -198], [40, -246], [46, -246], [52, -246], [44, -194], [54, -190]].forEach(([x, z]) => { const y = ground(x, z, 3); cone('stone', x, y, z, 1.4, 8, 8, 0, 1.1); box('stone', x, y + 8, z, 3.2, 1, 3.2); });
    // Trees stand where the level has them
    trees.forEach(([x, , z, h, w, name]) => {
      const y = heightAt(x, z);
      if (!Number.isFinite(y) || z < -408) return;
      if (Math.hypot(x - sx, z - sz) < 30) return;
      if (/bush/i.test(name) || h < 4) { blob(rand() > 0.5 ? 'treeA' : 'treeB', x, y + h * 0.4, z, Math.min(3, w / 2), h * 0.5); return; }
      if (/pine/i.test(name) || h > w * 1.35) {
        const r = Math.min(3.4, w * 0.42), k = rand() > 0.42 ? 'pineA' : 'pineB', t = rand() * 6;
        cone('trunk', x, y - 0.5, z, 0.5, h * 0.25, 5, 0, 0.4);
        cone(k, x, y + h * 0.16, z, r, h * 0.5, 7, t); cone(k, x, y + h * 0.45, z, r * 0.72, h * 0.55, 7, t + 0.4);
      } else {
        const r = Math.min(5, w * 0.36), k = rand() > 0.35 ? 'treeA' : 'treeB';
        cone('trunk', x, y - 0.5, z, 0.7, h * 0.6, 5, 0, 0.45);
        blob(k, x, y + h * 0.68, z, r, h * 0.27);
        blob(k, x + r * 0.6, y + h * 0.58, z + r * 0.3, r * 0.6, h * 0.18);
      }
    });
  }

  // Meshes
  const group = new THREE.Group();
  group.name = version;
  Object.entries(buckets).forEach(([key, pos]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ name: key, color: col[key] ?? COLORS.final[key], roughness: 0.95, metalness: 0, side: THREE.DoubleSide }));
    m.name = key;
    m.castShadow = !/water|foam/.test(key);
    m.receiveShadow = true;
    group.add(m);
  });
  if (lines.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
    const e = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ name: 'edges', color: 0x4A4740 }));
    e.name = 'edges';
    group.add(e);
  }
  const sea = new THREE.Mesh(new THREE.CircleGeometry(420, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ name: 'sea', color: col.sea, roughness: 0.95, metalness: 0 }));
  sea.position.set(70, SEA, -190);
  sea.name = 'sea';
  sea.receiveShadow = true;
  sea.userData.noFrame = true;
  group.add(sea);
  return group;
}
