/**
 * @file The pictures on the story eggs, in the manner of the icons painted on
 * glass in the villages: a golden ground, flat robes, red borders. Each is
 * {@link PAGE_W} wide and {@link PAGE_H} tall; every egg has four, the last
 * one shows the same day in the village now.
 */

import { TAU } from '../core/math.js';
import { ball, mix, vertical } from './colour.js';
import { rngFor } from '../core/random.js';
import { paintDonkey } from './animals.js';
import { paintKid } from './kids.js';
import { paintBranch, paintWillow } from './nature.js';
import { LANDS, paintParish, paintTree } from './regions.js';
import { THINGS, draw } from './things.js';
import { paintChurch } from './village.js';

export const PAGE_W = 420;
export const PAGE_H = 560;

function round(c, x, y, rx, ry, colour, turn = 0) {
  c.fillStyle = colour;
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, TAU);
  c.fill();
}

/** Something painted around (0, 0), put in its place. */
function at(c, x, y, k, paint, turn = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(k, k);
  paint(c);
  c.restore();
}

/**
 * A figure in a long robe, `h` tall, feet on (x, y).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} h
 * @param {{robe: string, cloak: string, hair: string, beard?: boolean, halo?: boolean | 'cross', scarf?: string, flip?: number, sits?: boolean, arm?: number, wings?: boolean, helmet?: boolean, crown?: boolean, sad?: boolean, holds?: string}} o
 */
function figure(c, x, y, h, o) {
  const k = h / 200;
  c.save();
  c.translate(x, y);
  c.scale(k * (o.flip || 1), k);
  if (o.wings) {
    for (const s of [-1, 1]) draw(c, `M${s * 14} -140Q${s * 60} -196 ${s * 74} -120Q${s * 72} -60 ${s * 40} -30Q${s * 34} -90 ${s * 14} -112Z`, vertical(c, -180, -30, ['#ffffff', '#e9e2f0']), '#c9b8d8', 3);
  }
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
  c.quadraticCurveTo(0, o.sad ? -158 : -154, 4, -156);
  c.stroke();
  if (o.helmet) {
    draw(c, 'M-24 -170Q-26 -200 0 -202Q26 -200 24 -170L17 -176Q0 -186 -17 -176Z', vertical(c, -204, -168, ['#e8e4d8', '#8a8a94']));
    draw(c, 'M-20 -198Q0 -222 20 -198', null, '#c42b3a', 8);
  }
  if (o.crown) draw(c, 'M-18 -186L-20 -206L-9 -196L0 -210L9 -196L20 -206L18 -186Z', '#f0c04a', '#a87420', 2);
  if (o.holds) at(c, hx + Math.sin(a) * 14, hy - 10, 0.5, THINGS[o.holds]);
  c.restore();
}

const donkey = (c, x, y, k) => at(c, x, y, k, () => paintDonkey(c, '#c42b3a'));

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

const PETER = { robe: '#4f7a4a', cloak: '#d0903a', hair: '#8f8a88', beard: true, halo: true };
const JOHN = { robe: '#6b4a86', cloak: '#c9b27a', hair: '#4a3024', halo: true };
const MARY = { robe: '#2a4a7a', cloak: '#8f2a3c', hair: '#4a3024', scarf: '#8f2a3c', halo: true };
const WOMAN = { robe: '#3f7f6c', cloak: '#c9783a', hair: '#3a2430', scarf: '#f3e3c0' };
const WOMAN2 = { robe: '#7a4b8a', cloak: '#e0b04a', hair: '#4a3024', scarf: '#d9e3ea' };
const SOLDIER = { robe: '#8f3a2c', cloak: '#7a7a86', hair: '#3a2a24', helmet: true };
const FIELD = ['#c9c27a', '#a8a656', '#7d8440'];
const NIGHT_FIELD = ['#4a5a5e', '#36464c', '#26343a'];

/** A tree with a round crown. */
function tree(c, x, y, h) {
  draw(c, `M${x} ${y}Q${x - 6} ${y - h * 0.3} ${x} ${y - h * 0.55}M${x} ${y - h * 0.4}L${x - h * 0.2} ${y - h * 0.62}M${x} ${y - h * 0.36}L${x + h * 0.2} ${y - h * 0.62}`, null, '#7a5232', h * 0.07);
  for (const [dx, dy, r] of [[-0.24, -0.66, 0.19], [0.24, -0.66, 0.19], [0, -0.84, 0.24], [0, -0.6, 0.2]]) round(c, x + dx * h, y + dy * h, r * h, r * h * 0.86, ball(c, x + dx * h, y + dy * h, r * h, '#b5d37a', '#4f7f3f'));
}

/** Columns and a hanging cloth: indoors. */
function hall(c, colour) {
  c.fillStyle = vertical(c, 60, 330, ['#f8e2b4', '#e3bd7f']);
  c.fillRect(0, 330 - 130, PAGE_W, 150);
  for (const x of [44, 376]) {
    c.fillStyle = vertical(c, 110, 340, ['#fff4d8', '#d2a868']);
    c.fillRect(x - 13, 120, 26, 220);
    c.fillStyle = '#b8322c';
    c.fillRect(x - 20, 112, 40, 13);
    c.fillRect(x - 20, 332, 40, 13);
  }
  draw(c, 'M44 118Q120 190 210 132Q300 190 376 118V104H44Z', colour, '#f0c04a', 4);
  c.fillStyle = vertical(c, 340, PAGE_H, ['#c98f55', '#8f5a34']);
  c.fillRect(0, 340, PAGE_W, PAGE_H - 340);
}

function table(c, y, things) {
  draw(c, `M52 ${y}Q210 ${y - 26} 368 ${y}L380 ${y + 92}Q210 ${y + 70} 40 ${y + 92}Z`, vertical(c, y - 20, y + 90, ['#ffffff', '#e8d8c0']));
  draw(c, `M46 ${y + 62}Q210 ${y + 40} 374 ${y + 62}`, null, '#b8322c', 5);
  for (const [x, name, k] of things) at(c, x, y - 4 - Math.abs(210 - x) * -0.05, k, THINGS[name]);
}

/** A cave cut in the rock. @param {boolean} open  the round stone is rolled away */
function cave(c, x, y, open) {
  draw(c, `M${x - 150} ${y}Q${x - 140} ${y - 120} ${x - 60} ${y - 150}Q${x} ${y - 190} ${x + 70} ${y - 146}Q${x + 150} ${y - 110} ${x + 150} ${y}Z`, vertical(c, y - 170, y, ['#d9c8a8', '#a8957a', '#7a6a58']));
  draw(c, `M${x - 48} ${y}V${y - 62}Q${x} ${y - 124} ${x + 48} ${y - 62}V${y}Z`, open ? vertical(c, y - 100, y, ['#fff3b0', '#ffe07a']) : '#2a2028');
  const sx = open ? x + 98 : x;
  round(c, sx, y - 44, 58, 56, ball(c, sx, y - 44, 70, '#efe2c8', '#9a8870'));
  draw(c, `M${sx - 26} ${y - 64}Q${sx} ${y - 78} ${sx + 24} ${y - 62}`, null, 'rgba(90,70,50,.5)', 4);
}

const crossShape = (x, y, h) => `M${x} ${y}V${y - h}M${x - h * 0.3} ${y - h * 0.7}H${x + h * 0.3}M${x - h * 0.13} ${y - h * 0.9}H${x + h * 0.13}M${x - h * 0.15} ${y - h * 0.32}L${x + h * 0.15} ${y - h * 0.24}`;

/** People in the light of a halo of rays. */
function rays(c, x, y, colour) {
  c.fillStyle = colour;
  for (let r = 0; r < 18; r++) {
    const a = r * TAU / 18;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * 420, y + Math.sin(a) * 420);
    c.lineTo(x + Math.cos(a + 0.16) * 420, y + Math.sin(a + 0.16) * 420);
    c.fill();
  }
}

/** The skies the pictures are painted on. */
const GROUNDS = {
  gold: ['#f0bd45', '#ffe08c', '#f6c95c'],
  night: ['#1c2350', '#3a4580', '#6a6a9c'],
  dusk: ['#6a5570', '#b8806a', '#e8b070'],
  dawn: ['#f7a86a', '#ffd98a', '#fff3c4'],
  today: ['#bfe3f2', '#fff0c8'],
};

/** The first three pages of every egg. @type {Record<string, Array<{sky?: keyof typeof GROUNDS, paint: (c: CanvasRenderingContext2D) => void}>>} */
const PAGES_OF = {
  dobrogea: [
    // on the road to Jerusalem
    { paint: c => {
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
    } },
    // the donkey
    { paint: c => {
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
    } },
    // Osana!
    { paint: c => {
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
    } },
  ],
  muntenia: [
    // Joseph and his brothers
    { paint: c => {
      ground(c, 262, FIELD);
      palm(c, 60, 300, 170);
      draw(c, 'M262 306L330 190L404 306Z', '#d9c6a0', '#a87a4a', 4);
      draw(c, 'M318 306L330 214L346 306Z', '#7a4a34');
      figure(c, 92, 430, 170, { robe: '#5f6a4a', cloak: '#8a5a3a', hair: '#3a2a24', beard: true, arm: 1.3 });
      figure(c, 154, 412, 160, { robe: '#7a4a4a', cloak: '#4a5a6a', hair: '#5a3a24', beard: true, arm: 1.2 });
      figure(c, 236, 456, 186, { robe: '#e0a02c', cloak: '#c42b3a', hair: '#4a3024', halo: true, sad: true });
      for (const [x, colour] of [[-26, '#2f77b8'], [-6, '#4f8a4a'], [14, '#8f4a9c']]) draw(c, `M${236 + x} 380L${230 + x} 448`, null, colour, 9);
      figure(c, 340, 446, 176, { robe: '#c98f3a', cloak: '#6a3a5a', hair: '#2a1c1a', beard: true, scarf: '#fff3e0', flip: -1, holds: 'coin', arm: 1.1 });
    } },
    // Joseph forgives
    { paint: c => {
      draw(c, 'M20 268L110 150L200 268Z', vertical(c, 150, 268, ['#f3d79a', '#c99a55']));
      draw(c, 'M270 268L330 190L392 268Z', vertical(c, 190, 268, ['#f3d79a', '#c99a55']));
      ground(c, 256, ['#e3cb8a', '#cfa95e', '#a87c40']);
      for (const [x, y] of [[66, 470], [112, 486], [350, 480]]) {
        round(c, x, y, 34, 30, ball(c, x, y, 40, '#f3e0b0', '#b08850'));
        draw(c, `M${x - 9} ${y - 28}L${x} ${y - 16}L${x + 10} ${y - 30}`, null, '#7a5a30', 5);
      }
      figure(c, 176, 452, 204, { robe: '#f6f0e0', cloak: '#c42b3a', hair: '#3a2a24', crown: true, halo: true, arm: 1.5 });
      figure(c, 286, 462, 164, { robe: '#5f6a4a', cloak: '#8a5a3a', hair: '#3a2a24', beard: true, flip: -1, arm: 1.6 });
      figure(c, 350, 444, 154, { robe: '#7a4a4a', cloak: '#4a5a6a', hair: '#5a3a24', beard: true, flip: -1, arm: 0.9 });
      at(c, 232, 398, 0.42, THINGS.cozonac);
    } },
    // the fig tree
    { paint: c => {
      ground(c, 262, FIELD);
      tree(c, 300, 430, 270);
      figure(c, 134, 458, 208, Object.assign({}, JESUS, { arm: 1.8 }));
      figure(c, 62, 430, 170, PETER);
    } },
  ],
  oltenia: [
    // the ten maidens
    { sky: 'night', paint: c => {
      ground(c, 270, NIGHT_FIELD);
      draw(c, 'M250 300V170Q318 100 386 170V300Z', '#8a5a4a', '#f0c04a', 5);
      draw(c, 'M282 300V206Q318 160 354 206V300Z', '#ffe08a');
      [[70, 390], [132, 420], [196, 440], [262, 440], [330, 424]].forEach(([x, y], i) => figure(c, x, y, 150, { robe: ['#e9d9f0', '#f3d2c0', '#d0e3ea', '#f6e6b8', '#d8ecc8'][i], cloak: ['#7a4b8a', '#c9563f', '#2f77b8', '#c98f2c', '#4f8a4a'][i], hair: '#4a3024', scarf: '#fff8ec', arm: 1.3, holds: 'lamp' }));
    } },
    // five without oil
    { sky: 'night', paint: c => {
      ground(c, 270, NIGHT_FIELD);
      draw(c, 'M150 330V150Q210 90 270 150V330Z', '#ffe08a', '#f0c04a', 6);
      figure(c, 128, 440, 170, { robe: '#d0e3ea', cloak: '#2f77b8', hair: '#4a3024', scarf: '#fff8ec', arm: 1.3, holds: 'lamp' });
      figure(c, 212, 452, 176, { robe: '#f6e6b8', cloak: '#c98f2c', hair: '#4a3024', scarf: '#fff8ec', arm: 1.3, holds: 'lamp' });
      for (const [x, y, colour] of [[302, 446, '#6a5a7a'], [356, 420, '#7a5a5a']]) {
        figure(c, x, y, 160, { robe: '#b8b0c0', cloak: colour, hair: '#4a3024', scarf: '#c9c0cc', arm: 0.5, sad: true });
        draw(c, `M${x + 20} ${y - 62}h22q-2 20 -11 20q-9 0 -11 -20Z`, '#7a4a3a');
      }
    } },
    // the talents
    { paint: c => {
      hall(c, '#2a5b96');
      figure(c, 210, 408, 206, { robe: '#8f2a3c', cloak: '#e0b04a', hair: '#8f8a88', beard: true, crown: true, arm: 0.9 });
      figure(c, 98, 462, 168, { robe: '#4f7a4a', cloak: '#c9b27a', hair: '#4a3024', arm: 1.4, holds: 'coin' });
      figure(c, 320, 462, 168, { robe: '#5a5a6a', cloak: '#8a7a6a', hair: '#3a2a24', beard: true, flip: -1, sad: true });
      for (const [x, y] of [[60, 470], [82, 480], [128, 480], [150, 472], [106, 490]]) at(c, x, y, 0.36, THINGS.coin);
      round(c, 330, 482, 40, 11, '#5a3a24');
      at(c, 330, 478, 0.3, THINGS.coin);
    } },
  ],
  banat: [
    // the myrrh
    { paint: c => {
      hall(c, '#4f7a4a');
      figure(c, 236, 440, 210, Object.assign({}, JESUS, { arm: 0.6 }));
      figure(c, 330, 424, 166, Object.assign({ flip: -1 }, PETER));
      figure(c, 120, 478, 150, { robe: '#d9843a', cloak: '#7a3a6a', hair: '#5a2f1c', arm: 1.7, holds: 'jug', sad: true });
      draw(c, 'M176 400Q204 410 206 440', null, '#f6e08a', 7);
    } },
    // forgiveness
    { paint: c => {
      hall(c, '#8f4a9c');
      rays(c, 176, 250, 'rgba(255,250,210,.2)');
      figure(c, 170, 456, 214, Object.assign({}, JESUS, { arm: 2 }));
      figure(c, 286, 462, 168, { robe: '#d9843a', cloak: '#7a3a6a', hair: '#5a2f1c', halo: true, flip: -1, arm: 1.5 });
      at(c, 230, 210, 0.42, THINGS.heart);
    } },
    // Judas
    { sky: 'dusk', paint: c => {
      hall(c, '#5a3a5a');
      figure(c, 120, 456, 190, { robe: '#7a7a4a', cloak: '#5a4a3a', hair: '#2a1c1a', beard: true, arm: 1.4, sad: true });
      figure(c, 262, 448, 200, { robe: '#3a3a5a', cloak: '#c9a04a', hair: '#8f8a88', beard: true, scarf: '#f3e3c0', flip: -1, arm: 1.5 });
      figure(c, 338, 432, 180, { robe: '#5a2f3a', cloak: '#6a7a8a', hair: '#5a4a44', beard: true, scarf: '#d9e3ea', flip: -1 });
      for (const [x, y] of [[190, 366], [178, 392], [200, 402], [184, 424], [168, 462], [186, 470], [204, 464], [194, 456], [178, 454], [214, 474]]) at(c, x, y, 0.2, THINGS.coin);
    } },
  ],
  crisana: [
    // the washing of the feet
    { paint: c => {
      hall(c, '#2a5b96');
      draw(c, 'M252 470V372H352V470M352 372V300', null, '#8a5a34', 11);
      figure(c, 300, 446, 190, Object.assign({ flip: -1 }, PETER));
      figure(c, 150, 484, 178, Object.assign({}, JESUS, { cloak: '#f6f0e0', arm: 1.2 }));
      draw(c, 'M206 470H290Q284 500 248 500Q212 500 206 470Z', vertical(c, 470, 500, ['#e0a85a', '#8f5a2c']));
      round(c, 248, 470, 42, 9, '#9fd8ea');
    } },
    // the last supper
    { paint: c => {
      hall(c, '#8f2a3c');
      [[78, PETER], [126, JOHN], [294, Object.assign({}, PETER, { robe: '#7a4a4a', cloak: '#4f7a8a' })], [342, Object.assign({}, JOHN, { robe: '#4f7a4a', cloak: '#c9563f' })]].forEach(([x, who]) => figure(c, x, 420, 176, Object.assign({ flip: x > 210 ? -1 : 1 }, who)));
      figure(c, 210, 420, 216, Object.assign({}, JESUS, { arm: 1.9 }));
      table(c, 384, [[210, 'pasca', 0.62], [130, 'jug', 0.5], [290, 'bowl', 0.42], [92, 'bowl', 0.34], [330, 'cozonac', 0.34]]);
      draw(c, 'M160 352H186Q186 376 173 378Q160 376 160 352ZM173 378V392M162 394H184', '#e0a83a', '#a87420', 3);
    } },
    // the garden
    { sky: 'night', paint: c => {
      ground(c, 280, NIGHT_FIELD);
      tree(c, 74, 380, 210);
      tree(c, 356, 350, 170);
      const g = c.createRadialGradient(250, 130, 6, 250, 130, 190);
      g.addColorStop(0, 'rgba(255,240,180,.85)');
      g.addColorStop(1, 'rgba(255,240,180,0)');
      c.fillStyle = g;
      c.fillRect(60, 0, 360, 330);
      draw(c, 'M232 480Q240 400 290 396Q350 392 372 480Z', vertical(c, 396, 480, ['#8f8a94', '#55505e']));
      figure(c, 198, 476, 178, Object.assign({}, JESUS, { arm: 2 }));
      for (const x of [104, 134]) figure(c, x - 40, 470, 96, x === 104 ? PETER : JOHN);
    } },
  ],
  maramures: [
    // the way of the Cross
    { sky: 'dusk', paint: c => {
      ground(c, 300, ['#b8a070', '#8f7a50', '#6a5a3c']);
      draw(c, 'M250 320Q330 190 404 300V330H250Z', '#a08c60');
      draw(c, crossShape(330, 252, 60), null, '#5f3a20', 6);
      figure(c, 96, 440, 160, Object.assign({ sad: true }, MARY));
      c.save();
      c.translate(236, 380);
      c.rotate(0.9);
      draw(c, 'M-110 0H150M-60 -62V62', null, '#7a4a26', 19);
      c.restore();
      figure(c, 206, 468, 206, Object.assign({}, JESUS, { arm: 2.2, sad: true }));
      figure(c, 352, 444, 170, Object.assign({ flip: -1 }, SOLDIER));
    } },
    // on Golgotha
    { sky: 'dusk', paint: c => {
      ground(c, 330, ['#8f7a5a', '#6a5a44', '#4a4036']);
      const g = c.createRadialGradient(210, 220, 20, 210, 220, 230);
      g.addColorStop(0, 'rgba(255,236,170,.9)');
      g.addColorStop(1, 'rgba(255,226,150,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, PAGE_W, PAGE_H);
      draw(c, crossShape(210, 440, 320), null, '#5f3a20', 24);
      draw(c, crossShape(210, 440, 320), null, '#8a5a34', 13);
      figure(c, 106, 466, 186, Object.assign({ sad: true, arm: 1.4 }, MARY));
      figure(c, 316, 466, 186, Object.assign({ sad: true, flip: -1, arm: 1.4 }, JOHN));
    } },
    // the tomb
    { sky: 'dusk', paint: c => {
      ground(c, 330, ['#8f8a5a', '#6a6a44', '#4a4a36']);
      cave(c, 210, 400, false);
      figure(c, 84, 470, 180, { robe: '#3a3a5a', cloak: '#c9a04a', hair: '#8f8a88', beard: true, halo: true, sad: true });
      figure(c, 336, 470, 172, Object.assign({ sad: true, flip: -1, holds: 'candle', arm: 1.2 }, MARY));
      figure(c, 280, 482, 150, Object.assign({ sad: true, flip: -1, holds: 'jug' }, WOMAN));
    } },
  ],
  bucovina: [
    // the great stone
    { sky: 'night', paint: c => {
      ground(c, 320, NIGHT_FIELD);
      cave(c, 210, 408, false);
      for (const [x, f] of [[74, 1], [346, -1]]) {
        draw(c, `M${x + f * 40} 470V220`, null, '#8a6a44', 6);
        draw(c, `M${x + f * 40 - 9} 226L${x + f * 40} 196L${x + f * 40 + 9} 226Z`, '#d9dde4');
        figure(c, x, 474, 184, Object.assign({ flip: f, arm: 1.2 }, SOLDIER));
      }
    } },
    // the day of waiting
    { sky: 'dusk', paint: c => {
      hall(c, '#4a4a6a');
      figure(c, 100, 434, 176, Object.assign({ sad: true }, PETER));
      figure(c, 210, 420, 180, Object.assign({ sad: true }, MARY));
      figure(c, 318, 434, 176, Object.assign({ sad: true, flip: -1 }, JOHN));
      table(c, 414, [[210, 'candle', 0.8]]);
    } },
    // the light
    { sky: 'night', paint: c => {
      ground(c, 380, ['#3a3450', '#2a2440', '#1c1830']);
      rays(c, 210, 280, 'rgba(255,240,170,.35)');
      round(c, 210, 300, 118, 168, 'rgba(255,248,214,.55)');
      figure(c, 210, 452, 236, Object.assign({}, JESUS, { robe: '#fffaf0', cloak: '#f0d27a', arm: 1.5 }));
      figure(c, 86, 474, 156, { robe: '#8a7a9a', cloak: '#5a6a8a', hair: '#d9d4d0', beard: true, arm: 2 });
      figure(c, 336, 474, 150, { robe: '#a8606a', cloak: '#7a4a6a', hair: '#8f8a88', scarf: '#e0c0b0', flip: -1, arm: 2 });
    } },
  ],
  moldova: [
    // the myrrh-bearing women
    { sky: 'dawn', paint: c => {
      ground(c, 300, ['#c9d27a', '#a0b656', '#6f9440']);
      cave(c, 262, 380, true);
      figure(c, 70, 462, 178, Object.assign({ holds: 'jug', arm: 1.1 }, MARY));
      figure(c, 146, 474, 170, Object.assign({ holds: 'jug', arm: 1.1 }, WOMAN));
      figure(c, 216, 480, 160, Object.assign({ holds: 'jug', arm: 1.1 }, WOMAN2));
    } },
    // the angel
    { sky: 'dawn', paint: c => {
      ground(c, 300, ['#c9d27a', '#a0b656', '#6f9440']);
      cave(c, 180, 390, true);
      rays(c, 276, 280, 'rgba(255,255,240,.3)');
      figure(c, 278, 400, 196, { robe: '#ffffff', cloak: '#f6ecc8', hair: '#c98a3e', halo: true, wings: true, flip: -1, arm: 2 });
      figure(c, 92, 478, 166, Object.assign({ arm: 1.2 }, MARY));
      figure(c, 160, 488, 156, Object.assign({ arm: 1.6 }, WOMAN));
    } },
    // Christ is risen
    { sky: 'dawn', paint: c => {
      ground(c, 340, ['#c9d27a', '#a0b656', '#6f9440']);
      rays(c, 210, 260, 'rgba(255,255,240,.55)');
      round(c, 210, 290, 112, 160, 'rgba(255,253,236,.7)');
      figure(c, 210, 452, 244, Object.assign({}, JESUS, { robe: '#ffffff', cloak: '#f0c04a', arm: 2.4 }));
      figure(c, 86, 480, 160, Object.assign({ arm: 2 }, WOMAN2));
      figure(c, 336, 480, 164, Object.assign({ flip: -1, arm: 2.2 }, PETER));
      for (const x of [30, 140, 282, 392]) at(c, x, 490, 0.4, THINGS.blossom);
    } },
  ],
  transilvania: [
    // on the road to Emmaus
    { sky: 'dusk', paint: c => {
      ground(c, 270, FIELD);
      city(c, 268, 282, 130, 80);
      draw(c, 'M320 286C380 340 200 360 110 480H350C340 400 390 340 334 286Z', '#ecd8a0');
      tree(c, 52, 330, 170);
      figure(c, 104, 452, 178, { robe: '#4f7a4a', cloak: '#d0903a', hair: '#5a4a44', beard: true, sad: true });
      figure(c, 206, 464, 206, Object.assign({}, JESUS, { arm: 1.5 }));
      figure(c, 308, 452, 178, Object.assign({ flip: -1, sad: true }, JOHN));
    } },
    // the bread
    { paint: c => {
      hall(c, '#4f7a4a');
      rays(c, 210, 230, 'rgba(255,255,230,.28)');
      figure(c, 96, 424, 178, { robe: '#4f7a4a', cloak: '#d0903a', hair: '#5a4a44', beard: true, arm: 2 });
      figure(c, 324, 424, 178, Object.assign({ flip: -1, arm: 2 }, JOHN));
      figure(c, 210, 420, 214, Object.assign({}, JESUS, { arm: 1.3 }));
      table(c, 388, [[178, 'cozonac', 0.42], [246, 'cozonac', 0.42], [112, 'jug', 0.5], [312, 'bowl', 0.4]]);
    } },
    // the good news
    { sky: 'dawn', paint: c => {
      city(c, 120, 282, 190, 120);
      ground(c, 270, ['#c9d27a', '#a0b656', '#6f9440']);
      figure(c, 70, 452, 172, Object.assign({ arm: 2.4 }, PETER));
      figure(c, 146, 474, 180, Object.assign({ arm: 2.5 }, JOHN));
      figure(c, 268, 470, 166, Object.assign({ arm: 2.4, flip: -1 }, WOMAN));
      figure(c, 338, 456, 172, Object.assign({ arm: 2.4, flip: -1 }, WOMAN2));
      for (const [x, y, f] of [[90, 170, 1], [300, 140, -1], [210, 110, 1]]) at(c, x, y, 0.5 * f, cc => { cc.scale(1, f); THINGS.bird(cc); });
    } },
  ],
};

/** The same day in the village now: the children there and what they have with them. */
const TODAY = {
  dobrogea: { kids: ['dora', 'luca', 'nina'] },
  muntenia: { kids: ['stanca', 'ilinca', 'radu'], things: ['bucket', 'broom', 'brush'] },
  oltenia: { kids: ['lenuta', 'ghita', 'dinu'], things: ['lamp', 'jug', 'lamp'] },
  banat: { kids: ['iva', 'sava', 'petru'], things: ['log', 'heart', 'log'] },
  crisana: { kids: ['lia', 'florica', 'traian'], things: ['egg', 'toaca', 'egg'] },
  maramures: { kids: ['ileana', 'ionut', 'vasile'], things: ['candle', 'candle', 'candle'], sky: 'dusk' },
  bucovina: { kids: ['domnica', 'ana', 'casian'], things: ['candle', 'candle', 'candle'], sky: 'night' },
  moldova: { kids: ['catinca', 'mariuca', 'costache'], things: ['egg', 'pasca', 'egg'] },
  transilvania: { kids: ['crina', 'matei', 'horia'], things: ['egg', 'flask', 'egg'] },
};

function paintToday(c, region) {
  const { kids, things, sky } = TODAY[region];
  const dark = sky === 'night';
  ground(c, 300, dark ? NIGHT_FIELD : ['#b9d873', '#8cbf55', '#5f9a43']);
  at(c, 246, 330, 0.66, cc => (region === 'dobrogea' ? paintChurch(cc) : paintParish(cc, region)));
  if (region === 'dobrogea') paintWillow(c, 74, 340, 210, 'gospel');
  else paintTree(c, LANDS[region].tree, 70, 344, 200, 'gospel');
  kids.forEach((who, i) => at(c, [92, 210, 328][i], i === 1 ? 496 : 482, 0.52, cc => paintKid(cc, who, i === 1 ? 'glad' : 'stand')));
  if (things) things.forEach((name, i) => at(c, [134, 254, 372][i], i === 1 ? 396 : 446, 0.44, THINGS[name]));
  else for (const [x, y, turn] of [[118, 440, -1.3], [246, 366, -1.2], [354, 440, -1.3], [178, 366, -1.9]]) at(c, x, y, 0.6, cc => paintBranch(cc, 118), turn);
}

/**
 * One page of an egg.
 * @param {CanvasRenderingContext2D} c
 * @param {string} region
 * @param {number} i
 */
export function paintPage(c, region, i) {
  const page = PAGES_OF[region][i];
  const sky = page ? page.sky || 'gold' : TODAY[region].sky || 'today';
  c.fillStyle = vertical(c, 0, PAGE_H, GROUNDS[sky]);
  c.fillRect(0, 0, PAGE_W, PAGE_H);
  if (sky === 'gold') {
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
  } else if (sky === 'night') {
    const rng = rngFor(region + i);
    for (let n = 0; n < 34; n++) round(c, rng() * PAGE_W, 60 + rng() * 220, 1.4 + rng() * 1.8, 1.4 + rng() * 1.8, '#ffe9a8');
  }
  if (page) page.paint(c);
  else paintToday(c, region);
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

export const PAGES = 4;
