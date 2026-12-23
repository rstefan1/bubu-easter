/**
 * @file The fishing village by the Danube Delta: white houses with roofs of
 * reed and blue woodwork, the church, boats, nets. Everything stands on
 * (0, 0) of the context unless a place is given.
 */

import { TAU } from '../core/math.js';
import { between, rngFor } from '../core/random.js';
import { ball, mix, vertical } from './colour.js';

const BLUE = '#2f77b8';

function box(c, x, y, w, h, colour) {
  c.fillStyle = colour;
  c.fillRect(x, y, w, h);
}

/** A window with a carved blue frame and shutters. */
function windowAt(c, x, y, w, h) {
  box(c, x - w * 0.95, y, w * 0.42, h, mix(BLUE, '#ffffff', 0.12));
  box(c, x + w * 0.53, y, w * 0.42, h, mix(BLUE, '#ffffff', 0.12));
  c.strokeStyle = 'rgba(20,50,90,.4)';
  c.lineWidth = 1.6;
  c.beginPath();
  for (let i = 1; i < 5; i++) {
    c.moveTo(x - w * 0.9, y + h * i / 5);
    c.lineTo(x - w * 0.58, y + h * i / 5);
    c.moveTo(x + w * 0.58, y + h * i / 5);
    c.lineTo(x + w * 0.9, y + h * i / 5);
  }
  c.stroke();
  c.fillStyle = vertical(c, y, y + h, ['#4e6f8e', '#a9cfdf']);
  c.fillRect(x - w / 2, y, w, h);
  c.strokeStyle = BLUE;
  c.lineWidth = 5;
  c.strokeRect(x - w / 2, y, w, h);
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y + h);
  c.moveTo(x - w / 2, y + h * 0.4);
  c.lineTo(x + w / 2, y + h * 0.4);
  c.stroke();
  // the carved crown over it
  c.fillStyle = BLUE;
  c.beginPath();
  c.moveTo(x - w * 0.66, y - 2);
  c.quadraticCurveTo(x - w * 0.3, y - h * 0.1, x, y - h * 0.32);
  c.quadraticCurveTo(x + w * 0.3, y - h * 0.1, x + w * 0.66, y - 2);
  c.fill();
  // flowers on the sill
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i & 1 ? '#ee4f5e' : '#ff8d9a';
    c.beginPath();
    c.arc(x - w * 0.4 + i * w * 0.2, y + h - 2, w * 0.1, 0, TAU);
    c.fill();
  }
  box(c, x - w * 0.6, y + h + 2, w * 1.2, 6, '#8c5a38');
}

/**
 * A house, about 330 wide and 250 tall, its front wall on (0, 0).
 * @param {CanvasRenderingContext2D} c
 * @param {string} key
 */
export function paintHouse(c, key) {
  const rng = rngFor('house' + key);
  const w = 280;
  c.fillStyle = 'rgba(40,70,40,.2)';
  c.beginPath();
  c.ellipse(8, 2, w * 0.6, 13, 0, 0, TAU);
  c.fill();
  c.fillStyle = vertical(c, -118, 0, ['#fffdf6', '#fbf3e6', '#e8dccb']);
  c.fillRect(-w / 2, -118, w, 118);
  box(c, -w / 2, -13, w, 13, '#7fb0d4');
  // the porch with its blue posts
  box(c, -w / 2, -118, w, 12, 'rgba(70,60,80,.18)');
  windowAt(c, -86, -86, 38, 46);
  windowAt(c, 86, -86, 38, 46);
  c.fillStyle = vertical(c, -92, 0, ['#4a93cf', '#2a68a3']);
  c.fillRect(-24, -94, 48, 94);
  c.strokeStyle = 'rgba(255,255,255,.4)';
  c.lineWidth = 2.5;
  c.strokeRect(-17, -87, 34, 32);
  c.strokeRect(-17, -47, 34, 38);
  c.fillStyle = '#f2c35a';
  c.beginPath();
  c.arc(15, -46, 3.4, 0, TAU);
  c.fill();
  box(c, 46, -272, 28, 60, '#f4ead9');
  box(c, 42, -278, 36, 9, '#b5654a');
  // the roof of reed, combed downwards
  c.fillStyle = vertical(c, -232, -108, ['#d9b978', '#b98f52', '#8f6a3c']);
  c.beginPath();
  c.moveTo(-w / 2 - 26, -106);
  c.quadraticCurveTo(-w * 0.42, -190, -w * 0.3, -226);
  c.quadraticCurveTo(0, -240, w * 0.3, -226);
  c.quadraticCurveTo(w * 0.42, -190, w / 2 + 26, -106);
  c.quadraticCurveTo(0, -96, -w / 2 - 26, -106);
  c.fill();
  c.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const u = rng() * 2 - 1;
    const t = rng() * 0.75;
    const at = s => [u * (w * 0.3 + s * (w * 0.2 + 24)), -228 + s * 121 + (1 - s) * u * u * 6];
    const [x0, y0] = at(t);
    const [x1, y1] = at(t + 0.24);
    c.strokeStyle = rng() < 0.5 ? 'rgba(255,240,190,.35)' : 'rgba(90,56,24,.3)';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y1);
    c.stroke();
  }
  // the ridge, tied down
  c.strokeStyle = '#a67c46';
  c.lineWidth = 13;
  c.beginPath();
  c.moveTo(-w * 0.31, -225);
  c.quadraticCurveTo(0, -240, w * 0.31, -225);
  c.stroke();
  c.strokeStyle = '#7d5a31';
  c.lineWidth = 3;
  for (let i = -4; i <= 4; i++) {
    c.beginPath();
    c.moveTo(i * 19 - 4, -240 + i * i * 0.4);
    c.lineTo(i * 19 + 4, -224 + i * i * 0.4);
    c.stroke();
  }
  // the carved board under the eaves
  c.fillStyle = BLUE;
  for (let i = 0; i < 22; i++) {
    c.beginPath();
    c.arc(-w / 2 - 12 + i * 14.4, -103 + Math.abs(i - 10.5) * -0.2, 7, 0, Math.PI);
    c.fill();
  }
}

/**
 * The village church, about 300 wide and 400 tall.
 * @param {CanvasRenderingContext2D} c
 */
export function paintChurch(c) {
  const wall = ['#fffdf8', '#f7efe4', '#dfd2c6'];
  const dome = (x, y, r) => {
    c.fillStyle = vertical(c, y - 26, y + 6, wall);
    c.fillRect(x - r * 0.72, y - 8, r * 1.44, 48);
    box(c, x - 4, y + 4, 8, 22, '#5a7f9c');
    c.fillStyle = ball(c, x, y - r * 0.6, r * 1.5, '#9fd0ee', '#2f6ea6');
    c.beginPath();
    c.moveTo(x - r * 0.86, y - 6);
    c.bezierCurveTo(x - r * 1.35, y - r * 0.9, x - r * 0.4, y - r * 1.3, x, y - r * 1.9);
    c.bezierCurveTo(x + r * 0.4, y - r * 1.3, x + r * 1.35, y - r * 0.9, x + r * 0.86, y - 6);
    c.fill();
    c.strokeStyle = '#e3ab35';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y - r * 1.85);
    c.lineTo(x, y - r * 1.85 - 34);
    c.moveTo(x - 10, y - r * 1.85 - 22);
    c.lineTo(x + 10, y - r * 1.85 - 22);
    c.stroke();
  };
  c.fillStyle = 'rgba(40,70,40,.2)';
  c.beginPath();
  c.ellipse(10, 2, 175, 15, 0, 0, TAU);
  c.fill();
  // the nave
  c.fillStyle = vertical(c, -150, 0, wall);
  c.fillRect(-70, -150, 215, 150);
  c.fillStyle = vertical(c, -190, -146, ['#5b97c9', '#2f6ea6']);
  c.beginPath();
  c.moveTo(-82, -146);
  c.lineTo(-52, -192);
  c.lineTo(128, -192);
  c.lineTo(158, -146);
  c.fill();
  dome(55, -222, 38);
  // the bell tower in front
  c.fillStyle = vertical(c, -270, 0, wall);
  c.fillRect(-124, -262, 92, 262);
  box(c, -132, -268, 108, 11, '#2f6ea6');
  box(c, -130, -152, 104, 8, '#2f6ea6');
  c.fillStyle = '#47607a';
  c.beginPath();
  c.arc(-78, -222, 21, Math.PI, 0);
  c.lineTo(-57, -178);
  c.lineTo(-99, -178);
  c.fill();
  c.fillStyle = ball(c, -78, -205, 17, '#ffe08a', '#a8741f');
  c.beginPath();
  c.moveTo(-94, -190);
  c.quadraticCurveTo(-90, -198, -89, -210);
  c.quadraticCurveTo(-78, -226, -67, -210);
  c.quadraticCurveTo(-66, -198, -62, -190);
  c.fill();
  dome(-78, -284, 34);
  // the door and the windows
  c.fillStyle = vertical(c, -86, 0, ['#8c5a38', '#5f3822']);
  c.beginPath();
  c.moveTo(-104, 0);
  c.lineTo(-104, -58);
  c.arc(-78, -58, 26, Math.PI, 0);
  c.lineTo(-52, 0);
  c.fill();
  c.strokeStyle = '#e3ab35';
  c.lineWidth = 4;
  c.stroke();
  for (const x of [-2, 48, 98]) {
    c.fillStyle = vertical(c, -112, -48, ['#5a7f9c', '#ffe2a0']);
    c.beginPath();
    c.moveTo(x - 13, -46);
    c.lineTo(x - 13, -94);
    c.arc(x, -94, 13, Math.PI, 0);
    c.lineTo(x + 13, -46);
    c.fill();
    c.strokeStyle = '#2f6ea6';
    c.lineWidth = 4;
    c.stroke();
  }
  box(c, -128, -10, 277, 10, '#b9c6cf');
}

/**
 * The fishermen's boat (lotca), pointed at both ends, about 300 long. Its
 * waterline is on y = 0 and it heads to the right.
 * @param {CanvasRenderingContext2D} c
 * @param {string} [rim]
 * @param {'back' | 'front' | 'all'} [part]  the far side and the inside, or the side near us
 */
export function paintBoat(c, rim = '#d2403c', part = 'all') {
  if (part !== 'front') {
    c.fillStyle = vertical(c, -66, -20, ['#7c5638', '#4c3222']);
    c.beginPath();
    c.moveTo(-150, -76);
    c.quadraticCurveTo(-80, -52, 0, -50);
    c.quadraticCurveTo(84, -52, 156, -84);
    c.quadraticCurveTo(90, -24, 0, -20);
    c.quadraticCurveTo(-90, -24, -150, -76);
    c.fill();
    for (const x of [-62, 48]) box(c, x, -50, 26, 22, '#a87a4c');
  }
  if (part === 'back') return;
  c.fillStyle = vertical(c, -60, 8, ['#3d4650', '#262c36', '#151a22']);
  c.beginPath();
  c.moveTo(-154, -80);
  c.quadraticCurveTo(-88, -32, 0, -28);
  c.quadraticCurveTo(90, -32, 160, -88);
  c.quadraticCurveTo(136, -8, 88, 6);
  c.quadraticCurveTo(0, 14, -84, 6);
  c.quadraticCurveTo(-132, -6, -154, -80);
  c.fill();
  c.lineCap = 'round';
  for (const [dy, w, colour] of [[0, 9, rim], [11, 4, '#fff3da'], [27, 2.4, 'rgba(255,255,255,.16)']]) {
    c.strokeStyle = colour;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(-152 + dy * 0.7, -78 + dy);
    c.quadraticCurveTo(-88, -32 + dy, 0, -28 + dy);
    c.quadraticCurveTo(90, -32 + dy, 157 - dy * 0.7, -85 + dy);
    c.stroke();
  }
}

/** The same boat turned over on the shore to dry, about 300 wide, 80 tall. */
export function paintUpturnedBoat(c, rim) {
  c.fillStyle = 'rgba(40,70,40,.25)';
  c.beginPath();
  c.ellipse(0, 0, 160, 12, 0, 0, TAU);
  c.fill();
  c.fillStyle = vertical(c, -96, 0, ['#5a6572', '#323a45', '#1d232c']);
  c.beginPath();
  c.moveTo(-158, 2);
  c.quadraticCurveTo(-110, -88, -10, -94);
  c.quadraticCurveTo(108, -90, 160, 2);
  c.quadraticCurveTo(0, 14, -158, 2);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.18)';
  c.lineWidth = 3;
  for (const k of [0.72, 0.44]) {
    c.beginPath();
    c.moveTo(-150, 0);
    c.quadraticCurveTo(-90 * k, -94 * k * 1.55, 152, 0);
    c.stroke();
  }
  c.strokeStyle = rim;
  c.lineWidth = 10;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-155, 1);
  c.quadraticCurveTo(0, 12, 157, 1);
  c.stroke();
}

/** A barrel for salted fish, about 90 wide, 125 tall. */
export function paintBarrel(c) {
  c.fillStyle = 'rgba(40,70,40,.25)';
  c.beginPath();
  c.ellipse(0, 0, 54, 9, 0, 0, TAU);
  c.fill();
  const g = c.createLinearGradient(-50, 0, 50, 0);
  g.addColorStop(0, '#7b4f2e');
  g.addColorStop(0.35, '#c08a55');
  g.addColorStop(1, '#6b4126');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-38, -122);
  c.quadraticCurveTo(-58, -60, -38, 2);
  c.quadraticCurveTo(0, 12, 38, 2);
  c.quadraticCurveTo(58, -60, 38, -122);
  c.fill();
  c.strokeStyle = 'rgba(60,30,14,.4)';
  c.lineWidth = 2;
  for (const u of [-0.55, -0.2, 0.2, 0.55]) {
    c.beginPath();
    c.moveTo(u * 38, -120);
    c.quadraticCurveTo(u * 56, -60, u * 38, 6);
    c.stroke();
  }
  for (const [y, w] of [[-100, 44], [-24, 44]]) {
    c.strokeStyle = '#59616b';
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(-w, y);
    c.quadraticCurveTo(0, y + 12, w, y);
    c.stroke();
  }
  c.fillStyle = '#d6a670';
  c.beginPath();
  c.ellipse(0, -122, 38, 9, 0, 0, TAU);
  c.fill();
}

/** Sheaves of cut reed standing together, about 170 wide, 200 tall. */
export function paintSheaf(c, key) {
  const rng = rngFor('sheaf' + key);
  c.fillStyle = 'rgba(40,70,40,.25)';
  c.beginPath();
  c.ellipse(0, 0, 92, 12, 0, 0, TAU);
  c.fill();
  c.lineCap = 'round';
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 34; i++) {
      const u = i / 33 * 2 - 1;
      c.strokeStyle = mix(['#e3c67e', '#cfa95c', '#f0d998'][i % 3], '#6b4422', 0.34 - row * 0.16);
      c.lineWidth = 6;
      const top = -200 + Math.abs(u) * 34 + rng() * 26 + (2 - row) * -8;
      c.beginPath();
      c.moveTo(u * 80, 2 - Math.abs(u) * 5);
      c.quadraticCurveTo(u * 44, -90, u * 66 + between(rng, -8, 8), top);
      c.stroke();
    }
  }
  c.strokeStyle = '#a8703a';
  c.lineWidth = 11;
  c.beginPath();
  c.moveTo(-54, -92);
  c.quadraticCurveTo(0, -78, 54, -92);
  c.stroke();
}

/** Nets hung on poles, about 250 wide, 170 tall. */
export function paintNets(c) {
  c.lineCap = 'round';
  c.strokeStyle = '#8c6442';
  c.lineWidth = 9;
  for (const x of [-118, 0, 118]) {
    c.beginPath();
    c.moveTo(x, 4);
    c.lineTo(x + 3, -172);
    c.stroke();
  }
  c.save();
  c.beginPath();
  c.moveTo(-118, -164);
  c.quadraticCurveTo(-58, -142, 0, -164);
  c.quadraticCurveTo(58, -142, 120, -164);
  c.quadraticCurveTo(128, -80, 112, -8);
  c.quadraticCurveTo(0, 8, -114, -8);
  c.quadraticCurveTo(-126, -80, -118, -164);
  c.fillStyle = 'rgba(52,104,112,.72)';
  c.fill();
  c.clip();
  c.strokeStyle = 'rgba(214,240,232,.62)';
  c.lineWidth = 2;
  c.beginPath();
  for (let i = -16; i < 17; i++) {
    c.moveTo(i * 17 - 90, -175);
    c.lineTo(i * 17 + 90, 10);
    c.moveTo(i * 17 + 90, -175);
    c.lineTo(i * 17 - 90, 10);
  }
  c.stroke();
  c.restore();
  for (let i = 0; i < 9; i++) {
    const x = -112 + i * 28;
    c.fillStyle = ball(c, x, -156, 9, '#ffc27a', '#cc5a2c');
    c.beginPath();
    c.arc(x, -155 + (i & 1 ? 7 : 0), 8, 0, TAU);
    c.fill();
  }
}

/** A big wicker basket, about 150 wide, 110 tall. */
export function paintBasket(c, w = 150, h = 104) {
  c.fillStyle = 'rgba(40,70,40,.25)';
  c.beginPath();
  c.ellipse(0, 0, w * 0.5, 9, 0, 0, TAU);
  c.fill();
  c.save();
  c.beginPath();
  c.moveTo(-w * 0.5, -h);
  c.quadraticCurveTo(-w * 0.46, -h * 0.3, -w * 0.36, 0);
  c.quadraticCurveTo(0, h * 0.09, w * 0.36, 0);
  c.quadraticCurveTo(w * 0.46, -h * 0.3, w * 0.5, -h);
  c.clip();
  c.fillStyle = vertical(c, -h, 0, ['#d9a765', '#a3703c']);
  c.fillRect(-w, -h, w * 2, h * 1.2);
  const rows = 7;
  for (let r = 0; r < rows; r++) {
    for (let i = -7; i < 8; i++) {
      c.fillStyle = (i + r) & 1 ? 'rgba(255,226,160,.42)' : 'rgba(96,54,20,.3)';
      c.beginPath();
      c.ellipse(i * w * 0.085, -h + (r + 0.5) * h / rows + 3, w * 0.046, h * 0.06, 0, 0, TAU);
      c.fill();
    }
  }
  c.restore();
  c.strokeStyle = '#b98245';
  c.lineWidth = h * 0.1;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-w * 0.5, -h);
  c.quadraticCurveTo(0, -h * 0.9, w * 0.5, -h);
  c.stroke();
}

/** A fence of reeds between posts, from (0, 0) to (w, 0). */
export function paintFence(c, w, key) {
  const rng = rngFor('fence' + key);
  c.lineCap = 'round';
  const n = Math.round(w / 8);
  for (let i = 0; i <= n; i++) {
    c.strokeStyle = mix(rng() < 0.5 ? '#dcbf7c' : '#c9a55e', '#7a5228', rng() * 0.3);
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(i * w / n, 0);
    c.lineTo(i * w / n + between(rng, -3, 3), -between(rng, 58, 74));
    c.stroke();
  }
  c.strokeStyle = '#8a5f34';
  c.lineWidth = 6;
  for (const y of [-20, -48]) {
    c.beginPath();
    c.moveTo(-4, y);
    c.lineTo(w + 4, y);
    c.stroke();
  }
}

/** A windmill of Dobrogea, about 210 tall; its sails are drawn while playing (see paintSails). */
export function paintMill(c) {
  c.fillStyle = vertical(c, -160, 0, ['#c79c6b', '#8a6240']);
  c.beginPath();
  c.moveTo(-34, 0);
  c.lineTo(-27, -120);
  c.lineTo(27, -120);
  c.lineTo(34, 0);
  c.fill();
  c.strokeStyle = 'rgba(70,40,20,.35)';
  c.lineWidth = 2;
  for (let i = 1; i < 9; i++) {
    c.beginPath();
    c.moveTo(-33 + i * 0.8, -i * 13);
    c.lineTo(33 - i * 0.8, -i * 13);
    c.stroke();
  }
  c.fillStyle = '#7d5a3a';
  c.beginPath();
  c.moveTo(-38, -116);
  c.lineTo(0, -164);
  c.lineTo(38, -116);
  c.fill();
  box(c, -9, -36, 18, 36, '#5f3f28');
}

/** The sails of the windmill, turning around (0, 0). */
export function paintSails(c) {
  for (let i = 0; i < 4; i++) {
    c.save();
    c.rotate(i * TAU / 4);
    c.strokeStyle = '#6b4a30';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -92);
    c.stroke();
    c.fillStyle = 'rgba(255,248,232,.94)';
    c.beginPath();
    c.moveTo(2, -20);
    c.lineTo(22, -26);
    c.lineTo(20, -90);
    c.lineTo(2, -90);
    c.fill();
    c.restore();
  }
}

/** A wooden landing stage seen from the side, from (0, 0) to (w, 0). */
export function paintJetty(c, w, drop = 40) {
  for (let x = 14; x < w; x += 56) box(c, x, -4, 13, drop, '#6a4a31');
  c.fillStyle = vertical(c, -14, 8, ['#c99b68', '#93683f']);
  c.fillRect(0, -13, w, 20);
  c.strokeStyle = 'rgba(70,40,20,.4)';
  c.lineWidth = 2;
  for (let x = 22; x < w; x += 24) {
    c.beginPath();
    c.moveTo(x, -13);
    c.lineTo(x, 7);
    c.stroke();
  }
}
