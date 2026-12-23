/**
 * @file The pictures on the story egg of Florii, in the manner of the icons
 * painted on glass in the villages: a golden ground, flat robes, red
 * borders. Each is {@link PAGE_W} wide and {@link PAGE_H} tall.
 */

import { TAU } from '../core/math.js';
import { ball, mix, vertical } from './colour.js';
import { paintBranch, paintWillow } from './nature.js';
import { paintKid } from './kids.js';
import { paintChurch } from './village.js';

export const PAGE_W = 420;
export const PAGE_H = 560;

function round(c, x, y, rx, ry, colour, turn = 0) {
  c.fillStyle = colour;
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, TAU);
  c.fill();
}

/**
 * A figure in a long robe, `h` tall, feet on (x, y).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} h
 * @param {{robe: string, cloak: string, hair: string, beard?: boolean, halo?: boolean | 'cross', scarf?: string, flip?: number, sits?: boolean, arm?: number}} o
 */
function figure(c, x, y, h, o) {
  const k = h / 200;
  c.save();
  c.translate(x, y);
  c.scale(k * (o.flip || 1), k);
  if (o.halo) {
    round(c, 0, -170, 34, 34, '#b8322c');
    round(c, 0, -170, 30, 30, ball(c, 0, -170, 34, '#fff0a8', '#f0b52e'));
    if (o.halo === 'cross') {
      c.strokeStyle = '#b8322c';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-29, -170);
      c.lineTo(29, -170);
      c.moveTo(0, -199);
      c.lineTo(0, -170);
      c.stroke();
    }
  }
  const dark = colour => mix(colour, '#1c0c18', 0.32);
  const bottom = o.sits ? -46 : 0;
  // the robe
  c.fillStyle = vertical(c, -146, bottom, [mix(o.robe, '#ffffff', 0.18), o.robe, dark(o.robe)]);
  c.beginPath();
  c.moveTo(-17, -146);
  c.quadraticCurveTo(-34, -80, o.sits ? -30 : -36, bottom);
  c.quadraticCurveTo(0, bottom + 8, o.sits ? 34 : 36, bottom);
  c.quadraticCurveTo(34, -80, 17, -146);
  c.fill();
  if (o.sits) {
    // the legs hang at the side of the donkey
    c.beginPath();
    c.moveTo(-14, -60);
    c.quadraticCurveTo(26, -58, 34, 4);
    c.lineTo(8, 10);
    c.quadraticCurveTo(-4, -24, -26, -40);
    c.fill();
    round(c, 24, 10, 13, 6, '#8c5a38');
  } else {
    for (const s of [-1, 1]) round(c, s * 13, 1, 11, 5, '#8c5a38');
  }
  // the cloak over one shoulder
  c.fillStyle = vertical(c, -148, bottom, [mix(o.cloak, '#ffffff', 0.2), o.cloak, dark(o.cloak)]);
  c.beginPath();
  c.moveTo(-18, -148);
  c.quadraticCurveTo(-42, -90, -36, bottom - 12);
  c.quadraticCurveTo(-20, bottom - 2, -4, bottom - 18);
  c.quadraticCurveTo(10, -70, 20, -112);
  c.quadraticCurveTo(12, -146, -18, -148);
  c.fill();
  c.strokeStyle = 'rgba(255,240,200,.5)';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(-26, -112);
  c.quadraticCurveTo(-22, -60, -24, bottom - 14);
  c.moveTo(-10, -124);
  c.quadraticCurveTo(-8, -76, -12, bottom - 16);
  c.stroke();
  // an arm
  const a = o.arm === undefined ? 0.5 : o.arm;
  const hx = 17 + Math.sin(a) * 42;
  const hy = -128 + Math.cos(a) * 42;
  c.strokeStyle = o.robe;
  c.lineWidth = 16;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(14, -130);
  c.lineTo(hx, hy);
  c.stroke();
  round(c, hx + Math.sin(a) * 9, hy + Math.cos(a) * 9, 7, 7, '#eebd92');
  // the head
  round(c, 0, -172, 21, 24, o.hair);
  if (!o.scarf) {
    c.fillStyle = o.hair;
    c.beginPath();
    c.moveTo(-20, -172);
    c.quadraticCurveTo(-24, -146, -16, -138);
    c.lineTo(16, -138);
    c.quadraticCurveTo(24, -146, 20, -172);
    c.fill();
  }
  round(c, 0, -166, 15, 19, ball(c, -3, -170, 24, '#fbdcb8', '#e2a878'));
  if (o.beard) {
    c.fillStyle = o.hair;
    c.beginPath();
    c.moveTo(-14, -160);
    c.quadraticCurveTo(-12, -138, 0, -134);
    c.quadraticCurveTo(12, -138, 14, -160);
    c.quadraticCurveTo(0, -152, -14, -160);
    c.fill();
  }
  if (o.scarf) {
    c.fillStyle = o.scarf;
    c.beginPath();
    c.arc(0, -170, 23, Math.PI * 0.9, Math.PI * 2.1);
    c.quadraticCurveTo(28, -146, 18, -138);
    c.lineTo(14, -158);
    c.quadraticCurveTo(10, -184, 0, -184);
    c.quadraticCurveTo(-10, -184, -14, -158);
    c.lineTo(-18, -138);
    c.quadraticCurveTo(-28, -146, -21, -162);
    c.fill();
  }
  c.fillStyle = '#3a2228';
  for (const s of [-1, 1]) {
    c.beginPath();
    c.ellipse(s * 6, -168, 2, 2.6, 0, 0, TAU);
    c.fill();
  }
  c.strokeStyle = '#6b4030';
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(-10, -174);
  c.quadraticCurveTo(-6, -177, -2.5, -174);
  c.moveTo(10, -174);
  c.quadraticCurveTo(6, -177, 2.5, -174);
  c.moveTo(0, -168);
  c.lineTo(-1.5, -161);
  c.lineTo(1, -161);
  c.stroke();
  c.strokeStyle = '#b0503f';
  c.beginPath();
  c.moveTo(-4, -156);
  c.quadraticCurveTo(0, -154, 4, -156);
  c.stroke();
  c.restore();
}

/** A grey donkey, about 190 long, walking to the right. */
function donkey(c, x, y, k) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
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
    round(c, x1 + 2, -4, 9, 6, '#463c40');
  }
  c.strokeStyle = dark;
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(-64, -92);
  c.quadraticCurveTo(-88, -76, -82, -44);
  c.stroke();
  round(c, 0, -84, 70, 32, vertical(c, -118, -50, ['#c2bab6', coat, dark]));
  c.fillStyle = vertical(c, -160, -80, ['#c2bab6', coat]);
  c.beginPath();
  c.moveTo(34, -104);
  c.quadraticCurveTo(58, -134, 70, -154);
  c.lineTo(100, -132);
  c.quadraticCurveTo(76, -110, 66, -76);
  c.fill();
  for (const [ex, ey, turn] of [[72, -178, -0.25], [88, -178, 0.1]]) {
    round(c, ex, ey, 8, 25, coat, turn);
    round(c, ex, ey + 2, 4, 17, '#e3b8ae', turn);
  }
  round(c, 100, -142, 32, 18, '#b4aba8', 0.5);
  round(c, 120, -130, 16, 14, '#efe6de', 0.4);
  round(c, 94, -150, 4, 5, '#2b2026');
  round(c, 126, -134, 2.6, 2.6, '#6b5450');
  c.strokeStyle = dark;
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(62, -160);
  c.quadraticCurveTo(48, -134, 34, -112);
  c.stroke();
  // the cloth on its back
  c.fillStyle = '#c42b3a';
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
  c.restore();
}

/** A palm tree. */
function palm(c, x, y, h) {
  c.strokeStyle = '#9a7048';
  c.lineWidth = h * 0.07;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + h * 0.07, y - h * 0.5, x + h * 0.02, y - h * 0.85);
  c.stroke();
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI * (0.02 + 0.96 * i / 7);
    const ex = x + h * 0.02 + Math.cos(a) * h * 0.4;
    const ey = y - h * 0.85 + Math.sin(a) * h * 0.26 + h * 0.08;
    c.strokeStyle = i % 2 ? '#4f8f45' : '#74ad50';
    c.lineWidth = h * 0.055;
    c.beginPath();
    c.moveTo(x + h * 0.02, y - h * 0.85);
    c.quadraticCurveTo((x + ex) / 2, ey - h * 0.16, ex, ey);
    c.stroke();
  }
}

/** The walls, the gate and the domes of the city. */
function city(c, x, y, w, h) {
  const wall = ['#fff0cf', '#eed3a0', '#cfa468'];
  for (const [u, bw, bh, dome] of [[0.12, 0.24, 0.86, '#3f7f9c'], [0.42, 0.28, 1.12, '#c89a3a'], [0.72, 0.24, 0.94, '#3f7f9c'], [0.95, 0.2, 0.76, '#b85a45']]) {
    const bx = x + w * (u - bw / 2);
    c.fillStyle = vertical(c, y - h * bh, y, wall);
    c.fillRect(bx, y - h * bh, w * bw, h * bh);
    c.fillStyle = ball(c, bx + w * bw / 2, y - h * bh - w * bw * 0.2, w * bw * 0.7, mix(dome, '#ffffff', 0.45), dome);
    c.beginPath();
    c.arc(bx + w * bw / 2, y - h * bh, w * bw * 0.42, Math.PI, 0);
    c.fill();
    for (let i = 0; i < 2; i++) round(c, bx + w * bw * (0.33 + i * 0.34), y - h * bh * 0.8, w * 0.018, h * 0.055, '#5b3a4a');
  }
  c.fillStyle = vertical(c, y - h * 0.6, y, ['#f8e2b4', '#dcb679', '#b98c52']);
  c.fillRect(x, y - h * 0.58, w, h * 0.58);
  for (let i = 0; i < 9; i++) c.fillRect(x + i * w / 9 + w * 0.02, y - h * 0.66, w * 0.07, h * 0.1);
  c.strokeStyle = 'rgba(120,76,40,.32)';
  c.lineWidth = 2;
  for (let r = 0; r < 5; r++) {
    c.beginPath();
    c.moveTo(x, y - h * (0.1 + r * 0.1));
    c.lineTo(x + w, y - h * (0.1 + r * 0.1));
    c.stroke();
  }
  c.fillStyle = '#5a3324';
  c.beginPath();
  c.moveTo(x + w * 0.4, y);
  c.lineTo(x + w * 0.4, y - h * 0.26);
  c.arc(x + w * 0.52, y - h * 0.26, w * 0.12, Math.PI, 0);
  c.lineTo(x + w * 0.64, y);
  c.fill();
}

function ground(c, y, colours) {
  c.fillStyle = vertical(c, y, PAGE_H, colours);
  c.beginPath();
  c.moveTo(0, y + 14);
  c.quadraticCurveTo(PAGE_W * 0.3, y - 22, PAGE_W * 0.62, y + 6);
  c.quadraticCurveTo(PAGE_W * 0.85, y + 22, PAGE_W, y + 14);
  c.lineTo(PAGE_W, PAGE_H);
  c.lineTo(0, PAGE_H);
  c.fill();
}

const JESUS = { robe: '#a02c38', cloak: '#2a5b96', hair: '#5a3826', beard: true, halo: 'cross' };

const PAINTINGS = [
  // on the road to Jerusalem
  c => {
    city(c, 230, 262, 176, 112);
    ground(c, 250, ['#c9c27a', '#a8a656', '#7d8440']);
    c.fillStyle = 'rgba(247,226,170,.95)';
    c.beginPath();
    c.moveTo(306, 262);
    c.bezierCurveTo(360, 330, 170, 350, 90, 470);
    c.lineTo(340, 470);
    c.bezierCurveTo(330, 390, 400, 330, 326, 262);
    c.fill();
    palm(c, 52, 300, 150);
    figure(c, 112, 440, 178, { robe: '#4f7a4a', cloak: '#d0903a', hair: '#8f8a88', beard: true, halo: true });
    figure(c, 316, 440, 178, { robe: '#6b4a86', cloak: '#c9b27a', hair: '#4a3024', halo: true, flip: -1 });
    figure(c, 206, 462, 208, Object.assign({ arm: 2.5 }, JESUS));
  },
  // the donkey
  c => {
    ground(c, 270, ['#c9c27a', '#a8a656', '#7d8440']);
    c.fillStyle = vertical(c, 150, 300, ['#fff0cf', '#eed3a0', '#cfa468']);
    c.fillRect(20, 160, 150, 140);
    c.fillStyle = '#b85a45';
    c.beginPath();
    c.moveTo(6, 164);
    c.lineTo(95, 108);
    c.lineTo(184, 164);
    c.fill();
    c.fillStyle = '#5a3324';
    c.fillRect(66, 214, 52, 86);
    palm(c, 366, 310, 190);
    donkey(c, 196, 446, 1.02);
    figure(c, 80, 456, 184, { robe: '#4f7a4a', cloak: '#d0903a', hair: '#8f8a88', beard: true, halo: true, arm: 1.4 });
    figure(c, 352, 456, 184, { robe: '#6b4a86', cloak: '#c9b27a', hair: '#4a3024', halo: true, flip: -1, arm: 1.2 });
  },
  // Osana!
  c => {
    city(c, 232, 268, 184, 124);
    ground(c, 256, ['#c9c27a', '#a8a656', '#7d8440']);
    palm(c, 46, 280, 170);
    figure(c, 66, 372, 150, { robe: '#c9783a', cloak: '#3f7f6c', hair: '#3a2430', scarf: '#f3e3c0', arm: 2.4 });
    figure(c, 362, 380, 156, { robe: '#3f7f9c', cloak: '#c9563f', hair: '#4a3024', beard: true, flip: -1, arm: 2.5 });
    // clothes and branches on the road
    for (const [x, y, colour, turn] of [[120, 480, '#c42b3a', 0.1], [214, 492, '#2f77b8', -0.08], [316, 482, '#e0a22c', 0.12]]) {
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.fillStyle = colour;
      c.fillRect(-50, -11, 100, 24);
      c.fillStyle = 'rgba(255,245,215,.75)';
      for (const s of [-40, 34]) c.fillRect(s, -11, 6, 24);
      c.restore();
    }
    donkey(c, 190, 462, 0.98);
    figure(c, 184, 404, 190, Object.assign({ sits: true, arm: 1.9 }, JESUS));
    for (const [x, y, turn] of [[98, 226, -1.1], [322, 236, -2.0], [72, 498, -0.1], [262, 508, 0.1]]) {
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.scale(0.62, 0.62);
      paintBranch(c, 118);
      c.restore();
    }
    for (const [x, robe, flip] of [[44, '#e9c25a', 1], [382, '#7fae5b', -1]]) figure(c, x, 486, 112, { robe, cloak: mix(robe, '#7a3a2a', 0.35), hair: '#5a3826', flip, arm: 2.6 });
  },
  // the willow of today
  c => {
    ground(c, 300, ['#b9d873', '#8cbf55', '#5f9a43']);
    c.save();
    c.translate(246, 330);
    c.scale(0.66, 0.66);
    paintChurch(c);
    c.restore();
    paintWillow(c, 74, 340, 210, 'gospel');
    [['dora', 92, 482, 'stand'], ['luca', 210, 496, 'glad'], ['nina', 328, 482, 'stand']].forEach(([who, x, y, pose]) => {
      c.save();
      c.translate(x, y);
      c.scale(0.52, 0.52);
      paintKid(c, who, pose);
      c.restore();
    });
    for (const [x, y, turn] of [[118, 440, -1.3], [246, 366, -1.2], [354, 440, -1.3], [178, 366, -1.9]]) {
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.scale(0.6, 0.6);
      paintBranch(c, 118);
      c.restore();
    }
  },
];

/**
 * One page of the egg.
 * @param {CanvasRenderingContext2D} c
 * @param {number} i
 */
export function paintPage(c, i) {
  c.fillStyle = vertical(c, 0, PAGE_H, i === 3 ? ['#bfe3f2', '#fff0c8'] : ['#f0bd45', '#ffe08c', '#f6c95c']);
  c.fillRect(0, 0, PAGE_W, PAGE_H);
  if (i < 3) {
    // rays of gold
    c.fillStyle = 'rgba(255,246,196,.4)';
    for (let r = 0; r < 12; r++) {
      const a = Math.PI + r * Math.PI / 11;
      c.beginPath();
      c.moveTo(210, 250);
      c.lineTo(210 + Math.cos(a) * 520, 250 + Math.sin(a) * 520);
      c.lineTo(210 + Math.cos(a + 0.12) * 520, 250 + Math.sin(a + 0.12) * 520);
      c.fill();
    }
  }
  PAINTINGS[i](c);
  // the border between two pages, painted like a carpet
  for (const x of [0, PAGE_W - 13]) {
    c.fillStyle = '#a02c38';
    c.fillRect(x, 0, 13, PAGE_H);
    c.fillStyle = '#ffe9b0';
    for (let y = 8; y < PAGE_H; y += 24) {
      c.beginPath();
      c.moveTo(x + 6.5, y);
      c.lineTo(x + 11, y + 8);
      c.lineTo(x + 6.5, y + 16);
      c.lineTo(x + 2, y + 8);
      c.fill();
    }
  }
}

export const PAGES = PAINTINGS.length;
