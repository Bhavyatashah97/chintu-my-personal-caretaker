// The levels of "Feed Chintu", from easy to clever. Field 360 x 640. chintu: where his feet stand.
// A ribbon without `len` is just tight at the start. The hearts lie on a way that really works.
const R = 0; const L = Math.PI;
export const LEVELS = [
  { choco: [180, 200], ropes: [{ x: 180, y: 90 }], chintu: [180, 590], hearts: [[180, 468], [180, 380], [180, 292]] },
  { choco: [180, 200], ropes: [{ x: 120, y: 100 }, { x: 240, y: 100 }], chintu: [80, 590], hearts: [[114, 477], [150, 324], [243, 217]] },
  { choco: [290, 170], ropes: [{ x: 180, y: 110 }, { x: 310, y: 80 }], chintu: [70, 570], hearts: [[76, 449], [77, 218], [228, 226]] },
  { choco: [90, 220], ropes: [{ x: 90, y: 180 }], bubbles: [[90, 450]], chintu: [90, 140], hearts: [[90, 174], [90, 341], [90, 491]] },
  { choco: [150, 190], ropes: [{ x: 150, y: 80 }], fans: [{ x: 32, y: 190, turn: R }], chintu: [285, 590], hearts: [[259, 477], [231, 323], [106, 181]] },
  { choco: [180, 180], ropes: [{ x: 100, y: 110 }, { x: 180, y: 70 }, { x: 260, y: 110 }], chintu: [290, 590], hearts: [[282, 472], [199, 259], [63, 210]] },
  { choco: [80, 170], ropes: [{ x: 80, y: 80 }], rings: [{ x: 170, y: 320, r: 105 }], chintu: [290, 590], hearts: [[283, 472], [128, 415], [80, 283]] },
  { choco: [130, 170], ropes: [{ x: 180, y: 90, move: [70, 0, 1.6], len: 110 }], chintu: [300, 590], hearts: [[281, 471], [235, 245], [274, 181]] },
  { choco: [200, 190], ropes: [{ x: 200, y: 80 }], bubbles: [[200, 440]], fans: [{ x: 328, y: 330, turn: L }], chintu: [80, 200], hearts: [[87, 233], [200, 332], [200, 483]] },
  { choco: [90, 170], ropes: [{ x: 160, y: 90 }, { x: 60, y: 80 }], rings: [{ x: 250, y: 330, r: 85 }], chintu: [90, 600], hearts: [[98, 483], [95, 326], [45, 174]] },
  { choco: [270, 170], ropes: [{ x: 270, y: 80 }], bubbles: [[270, 460]], fans: [{ x: 332, y: 330, turn: L }], rings: [{ x: 110, y: 220, r: 70 }], chintu: [130, 600], hearts: [[147, 484], [270, 363], [270, 287]] },
  { choco: [180, 170], ropes: [{ x: 110, y: 100 }, { x: 250, y: 100 }], rings: [{ x: 120, y: 350, r: 80 }], fans: [{ x: 30, y: 430, turn: R }], chintu: [290, 600], hearts: [[279, 481], [207, 263], [68, 190]] },
];
