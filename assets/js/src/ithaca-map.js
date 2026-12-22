/* Hand-made model of Level 1 of Son of Ithaca.
   Every plateau is a polygon drawn by hand over the measured plan of the level (1 unit = 1 m)
   and checked against captures of the game taken from above.
   x grows to the right of the map and z grows towards the beach.
   buildLevel('final') and buildLevel('blockout') share the same layout.
   The islands are raised 7 m so that the whole level uses one sea level. */
import * as THREE from 'three';

export const FRAME = { x0: -115, x1: 255, z0: -492, z1: 34 };
const SEA = -2;

const COLORS = {
  final: { grass: 0x7F6528, high: 0x866B2C, burnt: 0x574321, sand: 0xF2B155, rock: 0x5A3B20, slate: 0x6A5747, pale: 0xB99F82, stone: 0xDCB78F, ruin: 0x8F7656, dark: 0x3A3129, wood: 0x5E3722, water: 0x2B7064, sea: 0x2B7064, foam: 0xB9CDB0, pineA: 0xC4552B, pineB: 0x73772F, treeA: 0xCF7A28, treeB: 0xA79A2F, fire: 0xF0703F, trunk: 0x40291B, key: 0x3B4C61 },
  blockout: { grass: 0xDDD7CB, high: 0xDDD7CB, burnt: 0xDDD7CB, sand: 0xDDD7CB, rock: 0xBDB6A8, slate: 0xCFC8BA, pale: 0xC6BFB1, stone: 0xCFC8BA, ruin: 0xB9B2A4, dark: 0xA39C8E, wood: 0xB9B09F, water: 0xB4C1CB, sea: 0xB4C1CB, ramp: 0x9FB0C2, key: 0x56697F },
};

/* top: number or (x, z) => y. skirt: how far the cliff opens at the bottom. */
const slopeZ = (z0, y0, z1, y1) => (x, z) => y0 + (y1 - y0) * Math.min(1, Math.max(0, (z - z0) / (z1 - z0)));
const slopeX = (x0, y0, x1, y1) => (x) => y0 + (y1 - y0) * Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));

const LAND = [
  // Start: beach, path between two hills and first clearing
  { n: 'beach', c: 'sand', top: 0, base: -8, skirt: 5, p: [[14, 11], [20, 0], [24, -9], [35, -9], [38, -5], [45, 5], [50, 9], [49, 16], [41, 21], [32, 24], [25, 24], [17, 18]] },
  { n: 'path', c: 'sand', ramp: 1, top: slopeZ(-6, 0, -44, 8.6), base: -8, skirt: 0, p: [[24, -5], [36, -5], [32, -16], [32, -45], [24, -45], [24, -14]] },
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
  { n: 'centre', c: 'grass', top: 3.4, base: -8, skirt: 2, hole: [97, -177, 27], p: [[25, -122], [28, -113], [27, -106], [56, -102], [74, -106], [80, -128], [96, -138], [114, -128], [134, -126], [134, -200], [122, -197], [97, -206], [72, -200], [66, -184], [55, -166], [44, -150], [30, -142], [29, -131]] },
  { n: 'landing', c: 'stone', top: 4.4, base: -8, skirt: 0.6, p: [[113, -204], [122, -196], [133, -203], [139, -212], [142, -221], [150, -226], [160, -232], [164, -243], [158, -252], [148, -250], [130, -251], [128, -242], [143, -239], [145, -234], [138, -231], [131, -226], [127, -218]] },
  { n: 'near platform', c: 'stone', top: 4, base: -8, skirt: 0.4, p: [[86, -211], [85, -221], [91, -222], [116, -220], [116, -210]] },
  { n: 'far platform', c: 'stone', top: 4, base: -8, skirt: 0.4, p: [[88, -236], [117, -235], [118, -249], [88, -250]] },
  { n: 'broken slab a', c: 'stone', top: slopeX(80, 2.6, 88, 4.6), base: -8, skirt: 0.2, p: [[80, -238], [87, -236], [87, -244], [81, -245]] },
  { n: 'broken slab b', c: 'stone', top: slopeX(114, 6, 126, 2.8), base: -8, skirt: 0.2, p: [[114, -251], [122, -247], [127, -250], [121, -256], [112, -255]] },
  { n: 'broken slab c', c: 'stone', top: slopeX(88, 3, 98, 5.4), base: -8, skirt: 0.2, p: [[89, -252], [97, -251], [97, -256], [90, -257]] },
  // Hermes side
  { n: 'hermes field', c: 'grass', top: 4.6, base: -8, skirt: 3, p: [[-4, -139], [3, -140], [12, -149], [30, -163], [46, -181], [58, -196], [64, -210], [50, -216], [16, -214], [-18, -210], [-32, -206], [-36, -170], [-24, -140]] },
  { n: 'hermes west', c: 'grass', top: slopeX(-60, 3, -40, 7.6), base: -8, skirt: 14, p: [[-16, -136], [-24, -146], [-34, -166], [-31, -190], [-29, -205], [-46, -208], [-59, -196], [-60, -168], [-42, -144], [-28, -132]] },
  { n: 'mound ramp', c: 'grass', ramp: 1, top: slopeX(-14, 15, 17, 4.8), base: -8, skirt: 0.6, p: [[-16, -202], [16, -203], [17, -212], [-16, -212]] },
  { n: 'left mound', c: 'grass', top: 16, base: -8, skirt: 5, p: [[-13, -210], [15, -210], [18, -222], [16, -243], [-7, -243], [-13, -234]] },
  { n: 'right mound', c: 'burnt', top: 16, base: -8, skirt: 5, p: [[39, -210], [58, -212], [62, -224], [59, -244], [39, -244], [37, -226]] },
  { n: 'between mounds', c: 'sand', top: 1.4, base: -8, skirt: 1, p: [[14, -214], [42, -214], [42, -252], [36, -258], [22, -256], [16, -246]] },
  { n: 'west beach', c: 'sand', top: 1.4, base: -8, skirt: 1, p: [[-28, -208], [-12, -208], [-14, -238], [-24, -236], [-29, -226]] },
  { n: 'mound shelf', c: 'grass', top: 5.4, base: -8, skirt: 2, p: [[-16, -244], [-15, -232], [-10, -230], [16, -236], [17, -249], [-10, -249]] },
  { n: 'mound edge', c: 'grass', top: 5.4, base: -8, skirt: 2, p: [[56, -210], [62, -210], [70, -220], [71, -236], [63, -251], [54, -246]] },
  // Islands
  { n: 'island a', c: 'sand', top: 1, base: -8, skirt: 3, p: [[-67, -230], [-61, -242], [-50, -243], [-40, -236], [-37, -229], [-43, -219], [-49, -215], [-59, -217], [-65, -222]] },
  { n: 'island b', c: 'sand', top: 1, base: -8, skirt: 2, p: [[-69, -270], [-60, -275], [-46, -273], [-42, -267], [-48, -257], [-60, -257], [-67, -262]] },
  { n: 'hermes beach', c: 'sand', top: 1, base: -8, skirt: 2, p: [[-92, -284], [-60, -292], [-42, -300], [-40, -284], [-48, -276], [-70, -274], [-88, -278]] },
  { n: 'hermes island', c: 'slate', top: 3.4, base: -8, skirt: 3, p: [[-96, -306], [-88, -322], [-74, -346], [-60, -346], [-43, -326], [-41, -305], [-52, -292], [-72, -286], [-92, -284]] },
  { n: 'hermes plateau', c: 'burnt', top: 9, base: -8, skirt: 3, p: [[-88, -311], [-76, -337], [-58, -337], [-48, -324], [-50, -306], [-58, -309], [-66, -313], [-78, -312]] },
  { n: 'hermes ramp', c: 'grass', ramp: 1, top: slopeZ(-292, 3.4, -312, 9), base: -8, skirt: 0, p: [[-79, -313], [-66, -314], [-63, -302], [-66, -291], [-74, -291], [-79, -300]] },
  { n: 'beach island', c: 'sand', top: 1, base: -8, skirt: 2, p: [[-3, -302], [0, -320], [13, -327], [28, -320], [31, -303], [18, -291]] },
  { n: 'small a', c: 'sand', top: 0.8, base: -8, skirt: 1.5, p: ring(-18, -294, 5.2, 7) },
  { n: 'small b', c: 'sand', top: 0.8, base: -8, skirt: 1.5, p: ring(-1, -281, 6, 7) },
  { n: 'small c', c: 'sand', top: 0.8, base: -8, skirt: 1.5, p: ring(21, -278, 5.2, 7) },
  { n: 'small d', c: 'sand', top: 0.8, base: -8, skirt: 1.5, p: ring(6, -353, 4, 7) },
  // Apollo side
  { n: 'apollo start', c: 'grass', top: 4, base: -8, skirt: 1, p: [[106, -126], [106, -108], [122, -92], [176, -92], [186, -104], [184, -134], [134, -136], [116, -132]] },
  { n: 'south hills', c: 'high', top: 14, base: -8, skirt: 4, p: [[106, -86], [104, -78], [178, -76], [181, -88], [180, -100], [172, -104], [160, -98], [130, -98], [114, -106]] },
  { n: 'garden ramp', c: 'grass', ramp: 1, top: slopeX(170, 4, 184, 9), base: -8, skirt: 0, p: [[169, -126], [185, -126], [185, -106], [170, -108]] },
  { n: 'garden', c: 'grass', top: 9, base: -8, skirt: 4, p: [[183, -90], [183, -118], [228, -120], [229, -108], [230, -96], [225, -88], [206, -85]] },
  { n: 'terrace ramp', c: 'grass', ramp: 1, top: slopeX(190, 9, 230, 18), base: -8, skirt: 1, p: [[188, -113], [232, -115], [238, -128], [188, -124]] },
  { n: 'terrace edge', c: 'grass', top: 18, base: -8, skirt: 1, p: [[182, -124], [239, -124], [239, -130], [182, -130]] },
  { n: 'terrace', c: 'grass', top: 18, base: -8, skirt: 4, p: [[182, -127], [239, -126], [239, -153], [182, -153]] },
  { n: 'bridge head', c: 'grass', top: 18, base: -8, skirt: 1, p: [[132, -134], [155, -137], [157, -176], [132, -176]] },
  { n: 'mountain ramp', c: 'grass', ramp: 1, top: slopeZ(-167, 18, -193, 30), base: -8, skirt: 1, p: [[132, -166], [144, -166], [144, -194], [132, -194]] },
  { n: 'cave back', c: 'grass', top: 4, base: -8, skirt: 1, p: [[156, -150], [159, -154], [161, -166], [173, -167], [181, -160], [186, -164], [186, -176], [156, -176]] },
  { n: 'small mountain', c: 'grass', top: 30, base: -8, skirt: 1.5, p: [[132, -192], [143, -192], [143, -173], [186, -173], [192, -190], [192, -206], [134, -206]] },
  { n: 'apollo shrine', c: 'grass', top: 35, base: -8, skirt: 2, p: [[186, -174], [190, -158], [228, -156], [230, -206], [190, -206], [190, -190]] },
  { n: 'ridge', c: 'grass', top: 30, base: -8, skirt: 1, p: [[166, -204], [180, -204], [182, -292], [166, -292]] },
  { n: 'ridge rock', c: 'high', top: 50, base: -8, skirt: 4, p: [[180, -208], [198, -208], [200, -286], [190, -294], [184, -284], [179, -250]] },
  { n: 'ridge ramp', c: 'grass', ramp: 1, top: slopeZ(-289, 30, -304, 40), base: -8, skirt: 1, p: [[166, -288], [183, -288], [183, -305], [166, -305]] },
  { n: 'north shore', c: 'grass', top: 7, base: -8, skirt: 2, p: [[72, -326], [68, -310], [76, -292], [83, -279], [116, -277], [165, -278], [166, -300], [128, -300], [92, -320]] },
  { n: 'peninsula', c: 'grass', top: 6, base: -8, skirt: 1, p: [[150, -280], [161, -280], [159, -264], [159, -250], [149, -250], [151, -264]] },
  { n: 'east terrace', c: 'grass', top: 40, base: -8, skirt: 3, p: [[149, -302], [183, -302], [184, -354], [151, -354]] },
  { n: 'gate step', c: 'grass', top: 40, base: -8, skirt: 0, p: [[136, -312], [152, -312], [152, -319], [136, -319]] },
  { n: 'west terrace', c: 'grass', top: 40, base: -8, skirt: 3, p: [[102, -293], [128, -293], [139, -308], [139, -358], [102, -358]] },
  { n: 'corridor', c: 'grass', top: 30, base: -8, skirt: 0, p: [[138, -318], [152, -318], [152, -360], [138, -360]] },
  { n: 'mountain descent', c: 'grass', ramp: 1, top: slopeX(92, 21, 142, 30), base: -8, skirt: 1, p: [[91, -284], [132, -284], [140, -291], [151, -312], [138, -312], [128, -292], [103, -292], [103, -316], [91, -316]] },
  { n: 'cerberus terrace', c: 'grass', top: 20, base: -8, skirt: 3, p: [[72, -328], [90, -328], [91, -314], [104, -314], [104, -366], [73, -366]] },
  { n: 'cerberus ramp', c: 'grass', ramp: 1, top: slopeZ(-289, 7, -328, 20), base: -8, skirt: 1, p: [[72, -329], [69, -312], [77, -289], [91, -289], [91, -329]] },
  { n: 'cave', c: 'dark', top: 20.4, base: 10, skirt: 0, p: [[75, -336], [84, -340], [101, -340], [102, -366], [74, -366]] },
  { n: 'back mountain', c: 'high', top: (x, z) => 53 + 5 * Math.sin(x * 0.07) + (z < -385 ? 4 : 0), base: -8, skirt: 3, p: [[67, -344], [74, -344], [74, -365], [103, -365], [103, -349], [140, -355], [186, -355], [189, -372], [185, -392], [178, -409], [70, -409], [66, -390]] },
  { n: 'west cliff', c: 'high', top: (x, z) => (z < -400 ? 34 + (-400 - z) * 0.42 : slopeZ(-400, 34, -258, 11)(x, z)), base: -8, skirt: 9, p: [[38, -400], [44, -426], [56, -446], [74, -452], [92, -448], [97, -426], [80, -432], [66, -418], [54, -402], [48, -385], [46, -355], [48, -325], [53, -300], [61, -276], [69, -252], [62, -244], [52, -256], [45, -276], [40, -300], [39, -340], [37, -370]] },
  { n: 'high shelf', c: 'high', top: 42, base: -8, skirt: 1, p: [[68, -396], [66, -416], [80, -430], [98, -424], [104, -396]] },
];

/* The peak behind the big mountain: outlines from the sea to the top */
const PEAK = [
  [-8, [[60, -460], [117, -484], [180, -473], [192, -424], [170, -396], [100, -392], [84, -420], [70, -446]]],
  [44, [[76, -450], [116, -466], [170, -458], [180, -430], [166, -401], [104, -398], [94, -424], [84, -438]]],
  [86, [[96, -440], [118, -454], [152, -440], [162, -424], [144, -408], [119, -404], [106, -421], [108, -430]]],
  [136, [[121, -420], [125, -424], [131, -424], [134, -419], [132, -415], [126, -414], [122, -416], [121, -418]]],
];

function ring(x, z, r, n, r2 = r) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.4;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r2];
  });
}

/* Water surfaces. The big one sits under the centre and fills the river, the lake and the cave. */
const WATER = [
  { y: 2.2, p: [[-14, -122], [22, -118], [34, -128], [60, -166], [66, -196], [70, -207], [97, -210], [120, -204], [144, -200], [150, -140], [186, -140], [186, -206], [170, -206], [170, -282], [84, -290], [72, -346], [70, -410], [46, -404], [42, -346], [48, -306], [62, -262], [70, -236], [66, -206], [44, -176], [8, -146]] },
  { y: 9, p: [[-15, -60], [2, -58], [20, -44], [25, -59], [27, -69], [20, -77], [-2, -81], [-11, -70]] },
  { y: 5, p: [[-13, -175], [-6, -186], [4, -187], [8, -178], [4, -168], [-5, -166]] },
  { y: 16.4, p: [[-2, -219], [5, -217], [10, -226], [8, -233], [3, -233], [-2, -226]] },
  { y: 18.15, p: [[197, -153.5], [198, -142], [205, -136], [214, -135], [223, -139], [227, -147], [228, -153.5]] },
  { y: 4.2, p: [[138, -135], [157, -135], [153, -129], [146, -124], [140, -128]] },
  { y: 3.8, p: [[56, -100], [64, -97], [72, -102], [71, -106], [62, -104]] },
];

const BRIDGES = [
  // from, to, width, y0, y1
  { a: [7, -147], b: [28, -133], w: 9, y: [4.8, 3.8], rail: 1, dark: 1 },
  { a: [14, -220], b: [40, -220], w: 9, y: [16.3, 16.3], rail: 1, dark: 1 },
  { a: [153, -143], b: [186, -143], w: 9, y: [18.3, 18.3], rail: 1 },
  { a: [-12, -241], b: [-37, -240], w: 5, y: [5.6, 1.4], wood: 1 },
  { a: [-58, -252], b: [-59, -270], w: 6, y: [1.4, 1.4], wood: 1 },
  { a: [-60, -293], b: [-37, -293], w: 6, y: [1.8, 1.4], wood: 1 },
  { a: [28, -244], b: [28, -272], w: 6, y: [3, 2], wood: 1 },
];

/* Moon gates: x, z, turn */
const GATES = [[172, -205, 0], [136, -315, 1], [114, -346, 0], [102, -242, 1], [146, -226, 0.6]];
/* Puzzle statues: type (f fires, t turns, g gate), x, z, height of its pillar in the water */
const STATUES = [
  ['f', 162, -185], ['t', 163, -198], ['g', 179, -198],
  ['f', 164, -269, 1], ['t', 142, -269, 1], ['t', 143, -258, 1], ['g', 164, -258, 1],
  ['f', 169, -323], ['t', 157, -313], ['t', 158, -324], ['t', 127, -314], ['g', 127, -324], ['g', 127, -307],
  ['f', 92, -216], ['t', 93, -242], ['t', 98, -242], ['t', 108, -242], ['g', 98, -216], ['g', 108, -216],
];
/* Goals: masks and Cerberus statues */
const GOALS = [[-68, -325, 'mask'], [204, -178, 'mask'], [49, -230, 'cerberus'], [87, -352, 'cerberus'], [176, -224, 'cerberus']];
const ALTAR = [62, -110];
/* Low walls, as [x, z] lines */
const WALLS = [
  [[127, -134], [130, -128], [136, -123], [146, -121], [152, -124]], [[172, -136], [181, -136]],
  [[185, -105], [185, -102], [210, -102]], [[218, -102], [225, -102]],
  [[189, -173], [191, -166], [195, -159], [221, -157]], [[223, -170], [223, -192]], [[195, -197], [221, -197]],
  [[136, -205], [166, -205]], [[178, -205], [190, -205]],
  [[151, -303], [174, -301], [174, -314]], [[119, -346], [138, -341]], [[108, -347], [104, -346]],
  [[-8, -215], [-8, -243], [-1, -243]], [[-4, -215], [6, -215]],
  [[-33, -160], [-24, -153]], [[0, -158], [10, -156]],
];

/* Sand paths and paving stones laid over the ground */
const PATHS = [{ w: 6.5, p: [[118, -156], [121, -149], [121, -136], [127, -122], [140, -115], [152, -117], [163, -122], [172, -121], [180, -114], [185, -111]] }];
const PAVING = [
  [[60, -118], [64, -128], [70, -138], [76, -146], [82, -151]], [[30, -136], [38, -140], [46, -140]], [[-14, -204], [-20, -196], [-18, -186]],
];
/* Loose rocks: x, z, radius, height, bottom */
const ROCKS = [
  // stones to jump on the west side of the lake
  ...[[70, -266, 2.4], [75, -266, 2.8], [72, -257, 3.2], [78, -257, 2.8], [79, -274, 2], [83, -272, 2.2], [87, -272, 2], [82, -280, 2], [77, -281, 1.8], [68, -274, 1.8]].map(([x, z, r]) => [x, z, r, r * 0.8, 2]),
  // white stones at the end of the west cliff and at the mouth of the river
  [66, -221, 4, 6, 4], [67, -227, 4, 7, 5], [66, -234, 4, 6, 6], [68, -240, 3.4, 5, 5], [70, -212, 2.6, 3, 2], [75, -208, 2.4, 2.6, 2], [80, -206, 2.2, 2.6, 2],
  [135, -131, 4, 4, 4], [131, -136, 3, 3, 4], [178, -150, 3.6, 5, 3], [190, -156, 5, 5, 18], [197, -156, 4, 5, 18], [212, -136, 2.6, 2, 18], [206, -153, 3, 2.4, 18],
  [-14, -72, 4, 6, 9], [-10, -78, 3.4, 5, 9], [2, -83, 3, 3, 9], [36, -139, 2.6, 2.4, 4], [-66, -300, 2.4, 2.4, 4], [124, -118, 2, 2, 4], [62, -100, 2, 2, 4],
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

  // Pale line where the land meets the water
  const shore = (l, p, M, L) => {
    const cut = (i, y) => { const t = Math.min(1, Math.max(0, (M[i][1] - y) / (M[i][1] - L[i][1]))); return [M[i][0] + (L[i][0] - M[i][0]) * t, M[i][2] + (L[i][2] - M[i][2]) * t]; };
    const n = p.length;
    [SEA, WATER[0].y].forEach((level) => {
      const y = level + 0.08, line = p.map((_, i) => cut(i, y)), out = offset(line, 0.9);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, x = (out[i][0] + out[j][0]) / 2, z = (out[i][1] + out[j][1]) / 2;
        if ((inside(WATER[0].p, x, z) ? WATER[0].y : SEA) !== level) continue;
        if (LAND.some((o) => o !== l && inside(o.p, x, z) && topOf(o, x, z) > y)) continue;
        quad('foam', [line[i][0], y, line[i][1]], [line[j][0], y, line[j][1]], [out[j][0], y, out[j][1]], [out[i][0], y, out[i][1]]);
      }
    });
  };

  // Ground
  LAND.forEach((l) => {
    let p = area(l.p) > 0 ? l.p.slice() : l.p.slice().reverse();
    p = dense(p, final ? 9 : 400);
    const top = p.map(([x, z]) => [x, topOf(l, x, z), z]);
    const key = !final && l.ramp ? 'ramp' : l.c === 'rock' && final ? 'rock' : l.c;
    const hole = l.hole ? Array.from({ length: 40 }, (_, i) => { const a = (-i / 40) * Math.PI * 2; return [l.hole[0] + Math.cos(a) * l.hole[2], l.hole[1] + Math.sin(a) * l.hole[2]]; }) : [];
    const vec = ([x, z]) => new THREE.Vector2(x, z);
    const tris = THREE.ShapeUtils.triangulateShape(p.map(vec), hole.length ? [hole.map(vec)] : []);
    const q = p.concat(hole);
    hole.forEach(([x, z]) => top.push([x, topOf(l, x, z), z]));
    tris.forEach(([a, b, c]) => {
      const A = q[a], B = q[b], C = q[c];
      const up = (B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) > 0;
      if (up) push(key, top[a], top[b], top[c]); else push(key, top[a], top[c], top[b]);
    });
    const n = p.length;
    if (final) {
      const mid = offset(p, l.skirt * 0.35), low = offset(p, l.skirt);
      const rough = Math.min(1.6, 0.4 + l.skirt * 0.18);
      const M = mid.map(([x, z], i) => [x + (rand() - 0.5) * rough, top[i][1] - (top[i][1] - l.base) * (0.3 + rand() * 0.2), z + (rand() - 0.5) * rough]);
      const L = low.map(([x, z]) => [x + (rand() - 0.5) * rough * 1.6, l.base, z + (rand() - 0.5) * rough * 1.6]);
      const side = /sand|stone|slate/.test(l.c) ? l.c : 'rock';
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad(side, M[j], M[i], top[i], top[j]); quad(side, L[j], L[i], M[i], M[j]); }
      shore(l, p, M, L);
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

  // Peak
  PEAK.slice(1).forEach(([y, p], k) => {
    const [y0, p0] = PEAK[k], n = p.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      quad('rock', [p0[j][0], y0, p0[j][1]], [p0[i][0], y0, p0[i][1]], [p[i][0], y, p[i][1]], [p[j][0], y, p[j][1]]);
      if (!final) lines.push(p[i][0], y, p[i][1], p[j][0], y, p[j][1], p0[i][0], y0, p0[i][1], p[i][0], y, p[i][1]);
    }
    if (k === PEAK.length - 2) for (let i = 1; i < n - 1; i++) push('rock', [p[0][0], y, p[0][1]], [p[i][0], y, p[i][1]], [p[i + 1][0], y, p[i + 1][1]]);
  });

  // Paths
  PATHS.forEach(({ w, p }) => {
    const c = new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z))).getSpacedPoints(60);
    const side = c.map((v, i) => { const t = c[Math.min(60, i + 1)].clone().sub(c[Math.max(0, i - 1)]).normalize(); return [-1, 1].map((d) => { const x = v.x - t.z * d * w * 0.5, z = v.z + t.x * d * w * 0.5; return [x, Math.max(heightAt(x, z), heightAt(v.x, v.z)) + 0.2, z]; }); });
    for (let i = 0; i < 60; i++) quad(final ? 'sand' : 'ramp', side[i][0], side[i][1], side[i + 1][1], side[i + 1][0]);
  });
  if (final) PAVING.forEach((line) => line.slice(1).forEach((b, i) => {
    const a = line[i], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3.4);
    for (let k = 0; k < n; k++) [-1.7, 1.7].forEach((o) => { const x = a[0] + ((b[0] - a[0]) * k) / n + o + rand() - 0.5, z = a[1] + ((b[1] - a[1]) * k) / n + rand() - 0.5; box('ruin', x, heightAt(x, z) - 0.2, z, 2.6, 0.45, 2.2, rand() * 0.5 - 0.6); });
  }));

  // Sanctuary: a ruined stone ring around a dark well of steps
  const [sx, sz] = [97, -177];
  const steps = [[31, 8.6], [28, 7.4], [25.5, 5.8], [23, 4.2], [20.5, 2.7], [18, 1.3], [15.5, 0], [13, -1]];
  const seg = 40;
  const P = (t, q, h) => [sx + Math.cos(t) * q, h, sz + Math.sin(t) * q];
  steps.forEach(([r, y], k) => {
    const inner = steps[k + 1] ? steps[k + 1][0] : 10.5, next = steps[k + 1] ? steps[k + 1][1] : -1.6;
    const key = k < 2 ? 'stone' : k < 4 ? 'ruin' : 'dark';
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2, b = ((i + 1) / seg) * Math.PI * 2;
      const h = final && k === 0 ? y + (rand() - 0.5) * 1.6 : y;
      quad(key, P(a, r, h), P(a, inner, h), P(b, inner, h), P(b, r, h));
      quad(key, P(b, inner, next), P(b, inner, h), P(a, inner, h), P(a, inner, next));
      if (k === 0) quad('stone', P(a, r + 0.6, -4), P(a, r, h), P(b, r, h), P(b, r + 0.6, -4));
      if (k === 0 && final) [a, b].forEach((t) => push('stone', P(t, r, y - 1.4), P(t, r, h), P(t, inner, h)));
      if (!final) lines.push(...P(a, r, y), ...P(b, r, y));
    }
  });
  cone('dark', sx, -1.75, sz, 11, 0.25, 32, 0, 11);
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2, b = ((i + 1) / 32) * Math.PI * 2;
    quad('stone', P(a, 9, -1.4), P(a, 8.4, -1.4), P(b, 8.4, -1.4), P(b, 9, -1.4));
  }
  [0.4, 2.5, 4.6].forEach((t) => { const c = P(t, 8.7, -1.5); cone('stone', c[0], c[1], c[2], 1.5, 0.3, 12, 0, 1.5); });
  // Open stone arches: two on the ring and two on the sand path
  [[78, -202, 0.9, 9], [116, -157, 0.9, 9], [121, -141, 0, 7], [184, -110, 1.35, 9]].forEach(([x, z, t, h]) => {
    const y = h === 9 && x < 120 ? 3 : heightAt(x, z);
    [-1, 1].forEach((d) => box('stone', x + Math.cos(t) * 4 * d, y, z - Math.sin(t) * 4 * d, 1.6, h, 1.8, t));
    box('stone', x, y + h, z, 10, 1.6, 2, t);
  });

  // Bridges
  BRIDGES.forEach(({ a, b, w, y, rail, wood, dark }) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = -uz, nz = ux;
    const at = (t, o, h) => [a[0] + ux * t + nx * o, y[0] + ((y[1] - y[0]) * t) / L + h, a[1] + uz * t + nz * o];
    const deck = (t0, t1, o0, o1, h0, h1, key) => {
      const A = [at(t0, o0, h0), at(t1, o0, h0), at(t1, o1, h0), at(t0, o1, h0)], B = [at(t0, o0, h1), at(t1, o0, h1), at(t1, o1, h1), at(t0, o1, h1)];
      quad(key, B[3], B[2], B[1], B[0]);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(key, A[j], A[i], B[i], B[j]); }
    };
    const key = wood ? 'wood' : dark ? 'slate' : 'stone';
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
    // Comb of stone slabs behind the Hermes shrine
    [[-86, -318], [-83, -324], [-80, -330], [-76, -336], [-71, -339], [-66, -340], [-61, -340], [-56, -337], [-52, -332], [-48, -326]].forEach(([x, z], i) => box('slate', x, 0, z, 4.6, 17 + (i % 3) * 5, 4, Math.atan2(x + 67, z + 312)));
    // Pointed rocks on the coast
    [[-44, -26, 20], [-38, -20, 16], [-31, -18, 24], [-24, -13, 17], [-17, -11, 27], [-9, -8, 19], [-2, -6, 17], [6, -3, 14], [52, -36, 22], [60, -41, 26], [68, -47, 21], [75, -52, 17], [97, -69, 32], [105, -66, 25], [114, -68, 17], [186, -84, 17], [192, -83, 13], [229, -108, 17], [231, -100, 11], [224, -114, 13], [-1, -251, 14], [-8, -248, 11]].forEach(([x, z, h]) => cone('pale', x, -5, z, 6.4, h, 4, rand() * 6));
    // Light rocks on the big mountain
    [[98, -289, 4.4, 14, 20], [120, -281, 6.5, 9, 5], [131, -284, 5.5, 20, 5], [153, -293, 5, 15, 24], [159, -293, 5, 11, 26], [177, -350, 6.5, 19], [171, -353, 4.5, 11], [76, -337, 6, 13], [98, -340, 4.5, 9]].forEach(([x, z, r, h, y = ground(x, z, 5) - 2]) => cone('pale', x, y, z, r, h, 6, rand() * 6, r * 0.3));
    ROCKS.forEach(([x, z, r, h, y]) => blob('pale', x, y, z, r, h));
    // Boat on the beach
    box('wood', 43, 0, 14, 5, 2.2, 12, 0.25); cone('wood', 41.6, 1.8, 11, 0.5, 9, 5, 0, 0.3);
    // Columns
    [[89, -249], [104, -249], [116, -237], [87, -220], [114, -218], [40, -246], [46, -246], [52, -246], [44, -194], [54, -190]].forEach(([x, z]) => { const y = ground(x, z, 3); cone('stone', x, y, z, 1.4, 8, 8, 0, 1.1); box('stone', x, y + 8, z, 3.2, 1, 3.2); });
    // Trees stand where the level has them
    const barren = LAND.filter((l) => l.n === 'right mound' || l.n === 'cave');
    trees.forEach(([x, , z, h, w, name]) => {
      const y = heightAt(x, z);
      if (!Number.isFinite(y) || z < -408) return;
      if (Math.hypot(x - sx, z - sz) < 33) return;
      if (barren.some((l) => inside(l.p, x, z)) || WATER.slice(1).some((l) => inside(l.p, x, z))) return;
      const fire = Math.hypot(x - ALTAR[0], z - ALTAR[1]) < 15 || z < -270 && x < -40 || x > 134 && x < 166 && z < -197 && z > -212;
      if (/bush/i.test(name) || h < 4) { blob(fire ? 'fire' : rand() > 0.5 ? 'treeA' : 'treeB', x, y + h * 0.4, z, Math.min(3, w / 2), h * 0.5); return; }
      if (!fire && (/pine/i.test(name) || h > w * 1.35)) {
        const r = Math.min(3.4, w * 0.42), k = rand() > 0.42 ? 'pineA' : 'pineB', t = rand() * 6;
        cone('trunk', x, y - 0.5, z, 0.5, h * 0.25, 5, 0, 0.4);
        cone(k, x, y + h * 0.16, z, r, h * 0.5, 7, t); cone(k, x, y + h * 0.45, z, r * 0.72, h * 0.55, 7, t + 0.4);
      } else {
        const r = Math.min(6.5, w * 0.5), k = fire ? 'fire' : rand() > 0.35 ? 'treeA' : 'treeB';
        cone('trunk', x, y - 0.5, z, 0.7, h * 0.6, 5, 0, 0.45);
        blob(k, x, y + h * 0.68, z, r, h * 0.32);
        blob(k, x + r * 0.6, y + h * 0.58, z + r * 0.3, r * 0.6, h * 0.22);
      }
    });
  }

  if (final) {
    // Dead trees next to the Cerberus statues
    [[45, -238, 13], [57, -237, 15], [55, -217, 11], [84, -331, 12], [79, -345, 11], [96, -349, 9]].forEach(([x, z, h]) => {
      const y = heightAt(x, z);
      cone('trunk', x, y - 0.5, z, 1.1, h * 0.55, 5, 0, 0.7);
      for (let i = 0; i < 6; i++) {
        const t = i * 1.05 + rand(), r = h * (0.35 + rand() * 0.3), y1 = y + h * (0.3 + i * 0.045), tip = [x + Math.cos(t) * r, y1 + h * 0.35, z + Math.sin(t) * r];
        const u = [-Math.sin(t) * 0.45, Math.cos(t) * 0.45];
        push('trunk', [x + u[0], y1, z + u[1]], [x - u[0], y1, z - u[1]], tip); push('trunk', [x, y1 + 0.8, z], [x, y1 - 0.4, z], tip);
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
