/** @file The animals . Each stands (or swims) on (0, 0) and looks to the right. */

import { TAU } from '../core/math.js';
import { ball, mix, vertical } from './colour.js';

const ink = '#2b2026';

function eye(c, x, y, r) {
  c.fillStyle = ink;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(x - r * 0.3, y - r * 0.35, r * 0.36, 0, TAU);
  c.fill();
}

function blob(c, x, y, rx, ry, turn, light, dark) {
  c.fillStyle = ball(c, x, y, Math.max(rx, ry) * 1.15, light, dark);
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, TAU);
  c.fill();
}

/** A duck, about 90 long; the ducklings are small and yellow. */
export function paintDuck(c, young) {
  const [light, dark] = young ? ['#fff0a0', '#f0b93a'] : ['#b98a60', '#7b5236'];
  c.fillStyle = 'rgba(20,70,90,.25)';
  c.beginPath();
  c.ellipse(0, 2, 46, 9, 0, 0, TAU);
  c.fill();
  c.fillStyle = vertical(c, -34, 4, [light, dark]);
  c.beginPath();
  c.moveTo(-48, -30);
  c.quadraticCurveTo(-30, -26, -8, -30);
  c.quadraticCurveTo(24, -36, 38, -14);
  c.quadraticCurveTo(30, 6, 0, 5);
  c.quadraticCurveTo(-38, 6, -48, -30);
  c.fill();
  blob(c, -6, -16, 22, 10, -0.15, mix(light, '#ffffff', 0.25), dark);
  blob(c, 27, -42, young ? 18 : 16, young ? 17 : 16, 0, light, young ? '#f2c04a' : '#5f8a4e');
  if (!young) {
    c.strokeStyle = '#fff6e4';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(25, -34, 14, 0.4, 2.6);
    c.stroke();
  }
  c.fillStyle = '#f08a2c';
  c.beginPath();
  c.moveTo(40, -45);
  c.quadraticCurveTo(58, -42, 60, -36);
  c.quadraticCurveTo(48, -32, 38, -36);
  c.fill();
  eye(c, 32, -46, 3.6);
}

/** A frog, about 60 wide. */
export function paintFrog(c) {
  for (const s of [-1, 1]) blob(c, s * 24, -8, 15, 9, s * 0.4, '#9ed35c', '#4c8f3c');
  blob(c, 0, -16, 27, 18, 0, '#b8e36e', '#569a3f');
  blob(c, 0, -10, 18, 10, 0, '#f1f7c2', '#cfe08e');
  for (const s of [-1, 1]) {
    blob(c, s * 13, -33, 9, 9, 0, '#b8e36e', '#569a3f');
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(s * 13, -34, 6, 0, TAU);
    c.fill();
    eye(c, s * 13, -34, 4);
  }
  c.strokeStyle = '#3c6b2c';
  c.lineWidth = 2.5;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-14, -20);
  c.quadraticCurveTo(0, -11, 14, -20);
  c.stroke();
}

/** A sitting cat, about 110 tall. */
export function paintCat(c) {
  const [light, dark] = ['#ffc27c', '#d07a34'];
  c.strokeStyle = dark;
  c.lineWidth = 12;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-22, -10);
  c.bezierCurveTo(-60, -6, -58, -46, -40, -48);
  c.stroke();
  blob(c, 0, -32, 30, 34, 0, light, dark);
  blob(c, 6, -26, 14, 22, 0, '#fff4e2', '#f0d2ae');
  for (const x of [-12, 14]) blob(c, x, -4, 12, 7, 0, '#fff4e2', '#e9c79c');
  for (const s of [-1, 1]) {
    c.fillStyle = dark;
    c.beginPath();
    c.moveTo(s * 28, -84);
    c.lineTo(s * 27, -116);
    c.lineTo(s * 6, -100);
    c.fill();
  }
  blob(c, 0, -80, 31, 27, 0, light, dark);
  blob(c, 0, -71, 14, 10, 0, '#fff4e2', '#f0d2ae');
  c.strokeStyle = '#a85a24';
  c.lineWidth = 3.5;
  c.beginPath();
  for (const x of [-7, 0, 7]) {
    c.moveTo(x, -104);
    c.lineTo(x * 0.8, -95);
  }
  c.stroke();
  for (const s of [-1, 1]) eye(c, s * 13, -83, 5);
  c.fillStyle = '#e2607a';
  c.beginPath();
  c.ellipse(0, -75, 4, 3, 0, 0, TAU);
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(-6, -69);
  c.quadraticCurveTo(0, -64, 0, -72);
  c.quadraticCurveTo(0, -64, 6, -69);
  for (const s of [-1, 1]) {
    c.moveTo(s * 15, -72);
    c.lineTo(s * 40, -76);
    c.moveTo(s * 15, -69);
    c.lineTo(s * 39, -66);
  }
  c.stroke();
}

/** A white goose, about 130 tall. */
export function paintGoose(c) {
  c.strokeStyle = '#ee8a2c';
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath();
  for (const x of [-8, 12]) {
    c.moveTo(x, -22);
    c.lineTo(x, -2);
    c.lineTo(x + 11, 0);
  }
  c.stroke();
  c.fillStyle = vertical(c, -76, -14, ['#ffffff', '#d5dbe4']);
  c.beginPath();
  c.moveTo(-62, -62);
  c.quadraticCurveTo(-20, -74, 16, -62);
  c.quadraticCurveTo(48, -46, 32, -24);
  c.quadraticCurveTo(0, -8, -30, -26);
  c.quadraticCurveTo(-46, -36, -62, -62);
  c.fill();
  c.strokeStyle = '#ffffff';
  c.lineWidth = 19;
  c.beginPath();
  c.moveTo(26, -48);
  c.quadraticCurveTo(44, -80, 34, -112);
  c.stroke();
  blob(c, 37, -118, 16, 13, 0, '#ffffff', '#dfe4ec');
  c.fillStyle = '#ee8a2c';
  c.beginPath();
  c.moveTo(48, -124);
  c.lineTo(70, -114);
  c.lineTo(48, -108);
  c.fill();
  eye(c, 41, -121, 3.6);
  c.strokeStyle = '#bcc6d4';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-40, -48);
  c.quadraticCurveTo(-8, -34, 14, -48);
  c.stroke();
}

/** A stork standing in its nest, about 150 tall with the nest. */
export function paintStork(c, clatter) {
  c.save();
  c.translate(0, -26);
  c.strokeStyle = '#d8402c';
  c.lineWidth = 5;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-4, -30);
  c.lineTo(-4, 6);
  c.moveTo(8, -30);
  c.lineTo(8, 6);
  c.stroke();
  c.fillStyle = vertical(c, -70, -26, ['#ffffff', '#dde3ea']);
  c.beginPath();
  c.moveTo(-46, -36);
  c.quadraticCurveTo(-10, -76, 24, -60);
  c.quadraticCurveTo(32, -38, 10, -28);
  c.quadraticCurveTo(-20, -22, -46, -36);
  c.fill();
  c.fillStyle = '#2c2a33';
  c.beginPath();
  c.moveTo(-56, -30);
  c.quadraticCurveTo(-30, -48, -4, -46);
  c.quadraticCurveTo(-18, -28, -56, -30);
  c.fill();
  c.strokeStyle = '#ffffff';
  c.lineWidth = 13;
  c.beginPath();
  c.moveTo(18, -54);
  const head = clatter ? [2, -112] : [28, -104];
  c.quadraticCurveTo(clatter ? 26 : 34, -82, head[0], head[1]);
  c.stroke();
  blob(c, head[0] + 2, head[1] - 4, 11, 10, 0, '#ffffff', '#e2e6ec');
  c.strokeStyle = '#d8402c';
  c.lineWidth = 5;
  c.beginPath();
  if (clatter) {
    c.moveTo(head[0] + 2, head[1] - 12);
    c.lineTo(head[0] - 14, head[1] - 48);
    c.moveTo(head[0] + 5, head[1] - 12);
    c.lineTo(head[0] - 1, head[1] - 50);
  } else {
    c.moveTo(head[0] + 11, head[1] - 3);
    c.lineTo(head[0] + 48, head[1] + 7);
  }
  c.stroke();
  eye(c, head[0] + 5, head[1] - 6, 2.6);
  c.restore();
  // the nest of twigs
  c.lineWidth = 4;
  for (let i = 0; i < 46; i++) {
    const u = (i * 0.618) % 1 * 2 - 1;
    c.strokeStyle = ['#8a6340', '#6d4a2e', '#a57a4c'][i % 3];
    c.beginPath();
    c.moveTo(u * 50 - 18, -20 + (i % 5) * 6);
    c.lineTo(u * 50 + 18, -23 + ((i * 3) % 5) * 6);
    c.stroke();
  }
}

/** A pelican in flight, about 150 wide. @param {number} lift  -1…1 the beat of the wings */
export function paintPelican(c, lift) {
  c.fillStyle = '#eef2f6';
  c.beginPath();
  c.moveTo(-6, -4);
  c.quadraticCurveTo(-34, -44 * lift - 14, -76, -46 * lift + 4);
  c.quadraticCurveTo(-34, -12 * lift + 4, 16, 6);
  c.fill();
  blob(c, 0, 0, 34, 12, 0.05, '#ffffff', '#cfd9e4');
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.moveTo(-4, -4);
  c.quadraticCurveTo(4, -50 * lift - 12, -34, -62 * lift - 2);
  c.quadraticCurveTo(-8, -20 * lift, 22, 2);
  c.fill();
  c.fillStyle = '#4b4a55';
  c.beginPath();
  c.moveTo(-34, -62 * lift - 2);
  c.lineTo(-20, -44 * lift - 4);
  c.lineTo(-27, -34 * lift - 2);
  c.fill();
  blob(c, 38, -8, 10, 9, 0, '#ffffff', '#dfe6ee');
  c.fillStyle = '#f5a93c';
  c.beginPath();
  c.moveTo(44, -12);
  c.lineTo(82, -2);
  c.quadraticCurveTo(62, 12, 42, -1);
  c.fill();
  eye(c, 41, -11, 2.4);
}

/** A butterfly, about 40 wide. */
export function paintButterfly(c, colour) {
  for (const s of [-1, 1]) {
    blob(c, s * 10, -7, 11, 8, s * -0.6, mix(colour, '#ffffff', 0.5), colour);
    blob(c, s * 8, 5, 8, 6, s * 0.6, mix(colour, '#ffffff', 0.5), colour);
  }
  c.fillStyle = ink;
  c.beginPath();
  c.ellipse(0, 0, 2.4, 10, 0, 0, TAU);
  c.fill();
}

/** A lamb, about 110 long and 95 tall; looks to the right. @param {CanvasRenderingContext2D} c @param {boolean} [dark] */
export function paintLamb(c, dark = false) {
  const wool = dark ? ['#8a7a78', '#4a3c40'] : ['#ffffff', '#d9d0d0'];
  const skin = dark ? '#5a4a4c' : '#f0d2bc';
  c.lineCap = 'round';
  for (const [x, k] of [[-22, 0.2], [20, 0.2], [-10, 0], [30, 0]]) {
    c.strokeStyle = mix(skin, '#2a1820', k + 0.2);
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(x, -34);
    c.lineTo(x + 1, -4);
    c.stroke();
  }
  blob(c, -44, -52, 9, 13, 0.6, wool[0], wool[1]);
  for (const [x, y, r] of [[-30, -48, 19], [-12, -58, 22], [10, -60, 22], [28, -50, 19], [-14, -40, 20], [12, -40, 21]]) blob(c, x, y, r, r * 0.92, 0, wool[0], wool[1]);
  blob(c, 30, -76, 9, 5, 0.5, skin, mix(skin, '#8a5a4a', 0.4));
  blob(c, 46, -74, 18, 16, 0.2, mix(skin, '#ffffff', 0.4), skin);
  blob(c, 42, -88, 13, 9, 0, wool[0], wool[1]);
  blob(c, 61, -72, 5, 4, 0, '#d08a86', '#a85a5a');
  eye(c, 50, -78, 4);
}

/** A hen, or a rooster, about 90 tall. @param {CanvasRenderingContext2D} c @param {boolean} [rooster] */
export function paintHen(c, rooster = false) {
  const [light, dark] = rooster ? ['#e08a3c', '#8a3a1c'] : ['#fff3dc', '#d9b48a'];
  c.lineCap = 'round';
  c.strokeStyle = '#d99a2e';
  c.lineWidth = 5;
  for (const x of [-4, 10]) {
    c.beginPath();
    c.moveTo(x, -20);
    c.lineTo(x, -3);
    c.lineTo(x + 9, -1);
    c.stroke();
  }
  const tail = rooster ? ['#1f5f4a', '#2f7a9c', '#23355c'] : [dark, light, dark];
  tail.forEach((colour, i) => {
    c.strokeStyle = colour;
    c.lineWidth = rooster ? 10 : 12;
    c.beginPath();
    c.moveTo(-22, -38);
    c.quadraticCurveTo(-48, -64 - i * (rooster ? 12 : 3), -56 + i * 9, -40 - i * (rooster ? 14 : 8));
    c.stroke();
  });
  blob(c, 0, -38, 33, 24, -0.1, light, dark);
  blob(c, -6, -38, 18, 12, 0.3, mix(light, '#ffffff', 0.2), mix(dark, light, 0.4));
  blob(c, 25, -60, 13, 20, 0.35, light, dark);
  blob(c, 31, -76, 12, 11, 0, light, dark);
  c.fillStyle = '#d2303a';
  c.beginPath();
  for (const [x, y, r] of rooster ? [[22, -89, 7], [31, -93, 8], [40, -88, 6]] : [[26, -87, 5], [33, -88, 5]]) {
    c.moveTo(x + r, y);
    c.arc(x, y, r, 0, TAU);
  }
  c.moveTo(42, -66);
  c.arc(39, -64, rooster ? 7 : 4.5, 0, TAU);
  c.fill();
  c.fillStyle = '#f0b02e';
  c.beginPath();
  c.moveTo(41, -80);
  c.lineTo(55, -74);
  c.lineTo(41, -70);
  c.fill();
  eye(c, 35, -79, 3.4);
}

/** A hare sitting up, about 100 tall. */
export function paintHare(c) {
  const [l, d] = ['#c9a27c', '#8a6446'];
  blob(c, -26, -14, 9, 9, 0, '#ffffff', '#e0d6d0');
  blob(c, -2, -28, 26, 28, -0.2, l, d);
  blob(c, -8, -9, 22, 9, 0, l, d);
  blob(c, 16, -4, 13, 5, 0, l, d);
  for (const [x, a] of [[8, -0.28], [20, 0.05]]) {
    blob(c, x, -92, 6.5, 24, a, l, d);
    blob(c, x, -90, 3, 17, a, '#f0c4b4', '#d9a294');
  }
  blob(c, 15, -62, 18, 16, 0, l, d);
  blob(c, 29, -56, 7, 6, 0, '#f6e6d6', '#d9bfa6');
  blob(c, 34, -58, 2.8, 2.2, 0, '#a85a5a', '#7a3a3a');
  eye(c, 20, -66, 4);
}

/** A grey donkey, about 190 long, looks to the right. @param {CanvasRenderingContext2D} c @param {string} [cloth] */
export function paintDonkey(c, cloth) {
  const coat = '#a39a98';
  const dark = '#6f6668';
  c.lineCap = 'round';
  for (const [x0, x1, colour] of [[-48, -56, dark], [44, 54, dark], [-36, -30, coat], [32, 26, coat]]) {
    c.strokeStyle = colour;
    c.lineWidth = 15;
    c.beginPath();
    c.moveTo(x0, -66);
    c.lineTo(x1, -8);
    c.stroke();
    blob(c, x1 + 2, -4, 9, 6, 0, '#5a4e52', '#3a3034');
  }
  c.strokeStyle = dark;
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(-64, -92);
  c.quadraticCurveTo(-88, -76, -82, -44);
  c.stroke();
  blob(c, 0, -84, 70, 32, 0, '#c2bab6', dark);
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(34, -104);
  c.quadraticCurveTo(58, -134, 70, -154);
  c.lineTo(100, -132);
  c.quadraticCurveTo(76, -110, 66, -76);
  c.fill();
  for (const [x, a] of [[72, -0.25], [88, 0.1]]) {
    blob(c, x, -178, 8, 25, a, coat, dark);
    blob(c, x, -176, 4, 17, a, '#e3b8ae', '#c99a90');
  }
  blob(c, 100, -142, 32, 18, 0.5, '#c2bab6', '#968c8a');
  blob(c, 120, -130, 16, 14, 0.4, '#f3ebe4', '#d9ccc4');
  eye(c, 94, -150, 5);
  if (!cloth) return;
  c.fillStyle = cloth;
  c.beginPath();
  c.moveTo(-34, -114);
  c.quadraticCurveTo(0, -124, 30, -114);
  c.lineTo(34, -62);
  c.quadraticCurveTo(0, -52, -38, -62);
  c.fill();
  c.strokeStyle = '#f0c04a';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(-36, -70);
  c.quadraticCurveTo(0, -60, 32, -70);
  c.stroke();
}
