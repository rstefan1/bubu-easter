/** @file Bigger things of a village yard: the cart, the gate, the toacă on its frame, a bridge, a garland. */

import { TAU } from '../core/math.js';
import { rngFor } from '../core/random.js';
import { ball, vertical } from './colour.js';
import { THINGS, draw } from './things.js';

const WOOD = ['#b98655', '#8a5a34', '#5f3a20'];

function shadow(c, w, y = 0) {
  c.fillStyle = 'rgba(40,60,40,.22)';
  c.beginPath();
  c.ellipse(0, y, w, w * 0.09, 0, 0, TAU);
  c.fill();
}

function wheel(c, x, y, r) {
  c.strokeStyle = '#5f3a20';
  c.lineWidth = r * 0.2;
  c.beginPath();
  c.arc(x, y, r * 0.88, 0, TAU);
  c.stroke();
  c.strokeStyle = '#9a6a3c';
  c.lineWidth = r * 0.12;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(i * TAU / 8) * r * 0.8, y + Math.sin(i * TAU / 8) * r * 0.8);
  }
  c.stroke();
  c.fillStyle = '#5f3a20';
  c.beginPath();
  c.arc(x, y, r * 0.2, 0, TAU);
  c.fill();
}

/** A cart with hay, about 300 wide and 210 tall. @param {boolean} [hay] */
export function paintCart(c, hay = true) {
  shadow(c, 150);
  if (hay) {
    draw(c, 'M-124 -84Q-134 -150 -70 -176Q0 -214 70 -178Q136 -150 124 -84Z', vertical(c, -200, -80, ['#f6dd8c', '#dcb250', '#b0823a']));
    const rng = rngFor('hay');
    c.strokeStyle = 'rgba(150,104,40,.55)';
    c.lineWidth = 3;
    c.beginPath();
    for (let i = 0; i < 60; i++) {
      const x = -108 + rng() * 216;
      const y = -92 - rng() * (86 - Math.abs(x) * 0.45);
      c.moveTo(x, y);
      c.lineTo(x + (rng() - 0.5) * 34, y - rng() * 18);
    }
    c.stroke();
  }
  draw(c, 'M-138 -100H138L126 -56H-126Z', vertical(c, -100, -56, WOOD));
  draw(c, 'M-134 -86H134M-130 -70H130', null, 'rgba(60,30,14,.45)', 3);
  for (const x of [-116, -58, 0, 58, 116]) draw(c, `M${x} -108V-54`, null, '#6e4526', 7);
  draw(c, 'M-126 -52H150L176 -30', null, '#6e4526', 9);
  wheel(c, -78, -40, 40);
  wheel(c, 78, -40, 40);
}

/** A gate with a small roof, 240 wide, 230 tall. @param {number} open  0 closed, 1 open */
export function paintGate(c, open) {
  shadow(c, 124);
  for (const s of [-1, 1]) {
    // the leaves turn on the posts
    c.save();
    c.translate(s * 88, 0);
    c.scale(open ? 0.32 : 1, 1);
    draw(c, `M0 -8V-140Q${-s * 44} -156 ${-s * 86} -128V-8Z`, vertical(c, -150, 0, WOOD));
    for (let i = 1; i < 5; i++) draw(c, `M${-s * i * 17} -10V-140`, null, 'rgba(60,30,14,.4)', 3);
    draw(c, `M0 -40H${-s * 84}M0 -108H${-s * 84}`, null, '#6e4526', 7);
    c.save();
    c.translate(-s * 42, -76);
    sun(c, 22);
    c.restore();
    c.restore();
    draw(c, `M${s * 88 - 13} 0V-196H${s * 88 + 13}V0Z`, vertical(c, -196, 0, WOOD));
    for (let y = -20; y > -180; y -= 22) draw(c, `M${s * 88 - 9} ${y}L${s * 88 + 9} ${y - 12}`, null, 'rgba(255,226,170,.55)', 4);
  }
  if (!open) draw(c, 'M-9 -92H9V-68H-9Z', '#d9a53a', '#7a5320', 3);
  draw(c, 'M-128 -190L-104 -226H104L128 -190Z', vertical(c, -226, -190, ['#8a6044', '#5f4030']));
  for (let x = -112; x < 116; x += 14) draw(c, `M${x} -192V-222`, null, 'rgba(40,20,10,.3)', 2.5);
}

/** The sun carved in wood. @param {number} r */
export function sun(c, r) {
  c.strokeStyle = '#ffe2a0';
  c.lineWidth = r * 0.14;
  c.beginPath();
  c.arc(0, 0, r * 0.45, 0, TAU);
  for (let i = 0; i < 12; i++) {
    c.moveTo(Math.cos(i * TAU / 12) * r * 0.6, Math.sin(i * TAU / 12) * r * 0.6);
    c.lineTo(Math.cos(i * TAU / 12) * r, Math.sin(i * TAU / 12) * r);
  }
  c.stroke();
}

/** The toacă: a long board hung from a frame, 300 wide, 240 tall. */
export function paintToaca(c) {
  shadow(c, 150);
  for (const s of [-1, 1]) {
    draw(c, `M${s * 126} 0V-216M${s * 126} -60L${s * 150} 0`, null, '#7a5232', 16);
    draw(c, `M${s * 76} -204V-150`, null, '#e2c48c', 5);
  }
  draw(c, 'M-142 -212H142', null, '#8f6340', 17);
  draw(c, 'M-116 -154Q-120 -138 -116 -118H-22Q0 -126 22 -118H116Q120 -138 116 -154H22Q0 -146 -22 -154Z', vertical(c, -156, -116, ['#e0b276', '#b98248', '#8a5a30']), '#7a4c26', 3);
  for (const x of [-76, 76]) draw(c, `M${x - 5} -136a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z`, '#5f3a20');
  draw(c, 'M-104 -146H-30M30 -128H104M-96 -128H-50', null, 'rgba(110,66,30,.4)', 2.5);
}

/** A wooden hammer. */
export function paintHammer(c) {
  draw(c, 'M0 0L34 46', null, '#9a6a3c', 9);
  draw(c, 'M-24 6L2 -22L16 -8L-10 20Z', vertical(c, -22, 20, ['#d0a066', '#8a5a30']), '#6e4526', 2.5);
}

/** A thick log lying down, `w` long. @param {boolean} [clay]  held at both ends with clay */
export function paintLog(c, w, clay = false) {
  const h = w / 2;
  draw(c, `M${-h} -34H${h}Q${h + 14} -18 ${h} 0H${-h}Z`, vertical(c, -34, 0, ['#a87a4e', '#7a5232', '#4f3320']));
  c.fillStyle = ball(c, -h, -17, 19, '#f3d9a8', '#cd9c62');
  c.beginPath();
  c.ellipse(-h, -17, 10, 17, 0, 0, TAU);
  c.fill();
  draw(c, `M${-h + 30} -24H${-h + 90}M${-h + 120} -12H${h - 40}M${h - 110} -26H${h - 50}`, null, 'rgba(40,20,10,.35)', 3);
  if (!clay) return;
  for (const s of [-1, 1]) {
    c.save();
    c.translate(s * (h - 16), -2);
    c.scale(0.66, 0.66);
    THINGS.clay(c);
    c.restore();
  }
}

/** Little flags of cloth and eggs on a string, from (-w/2, 0) to (w/2, 0), hanging down. */
export function paintGarland(c, w) {
  const at = t => ({ x: (t - 0.5) * w, y: 4 * 46 * t * (1 - t) });
  c.strokeStyle = '#8f6340';
  c.lineWidth = 4;
  c.beginPath();
  for (let i = 0; i <= 20; i++) {
    const p = at(i / 20);
    c.lineTo(p.x, p.y);
  }
  c.stroke();
  const n = Math.round(w / 50);
  for (let i = 1; i < n; i++) {
    const p = at(i / n);
    if (i % 2) draw(c, `M${p.x - 15} ${p.y}H${p.x + 15}L${p.x} ${p.y + 32}Z`, ['#d2403c', '#2f77b8', '#e8b13a', '#5f9a43'][i % 4]);
    else draw(c, `M${p.x} ${p.y + 2}C${p.x + 19} ${p.y + 14} ${p.x + 14} ${p.y + 40} ${p.x} ${p.y + 40}C${p.x - 14} ${p.y + 40} ${p.x - 19} ${p.y + 14} ${p.x} ${p.y + 2}Z`, ['#ef6a5a', '#7fb24a', '#f3c95a', '#8f6ab8'][i / 2 % 4], '#ffffff', 2.5);
  }
}

/** A pole with a hook, 250 tall. @param {'' | 'dark' | 'lit'} lantern */
export function paintPole(c, lantern) {
  shadow(c, 40);
  draw(c, 'M-8 0L-6 -246H6L8 0Z', vertical(c, -246, 0, WOOD));
  draw(c, 'M0 -232H56V-214M0 -196L30 -232', null, '#6e4526', 8);
  if (!lantern) return;
  c.save();
  c.translate(56, -172);
  c.scale(0.82, 0.82);
  if (lantern === 'lit') THINGS.lantern(c);
  else {
    draw(c, 'M-14 -34Q0 -56 14 -34M-28 -22L-16 -36H16L28 -22Z', '#54485a', '#4a3f52', 4);
    draw(c, 'M-22 -22H22V30H-22Z', '#6f7a96', '#4a3f52', 5);
    draw(c, 'M-28 30H28V40H-28Z', '#4a3f52');
  }
  c.restore();
}

/** A plate leaning a little, 90 wide. @param {boolean} broken */
export function paintPlate(c, broken) {
  c.save();
  c.scale(0.8, 0.52);
  THINGS.bowl(c);
  c.restore();
  if (broken) draw(c, 'M-6 -24L4 -10L-8 2L6 12L-2 25', null, '#3a2020', 5);
}

/** A round hearth with a fire is drawn in two parts: the stones here, the flames move. */
export function paintHearth(c) {
  shadow(c, 74, 4);
  draw(c, 'M-46 0L40 -26M-40 -24L46 2M-8 -34L4 6', null, '#6e4526', 17);
  draw(c, 'M-46 0L40 -26M-40 -24L46 2', null, '#9a6a3c', 6);
  for (let i = 0; i < 9; i++) {
    const a = i * TAU / 9;
    const x = Math.cos(a) * 62;
    const y = Math.sin(a) * 17 + 2;
    c.fillStyle = ball(c, x, y, 17, '#d5cfca', '#7d7674');
    c.beginPath();
    c.ellipse(x, y, 16, 12, 0, 0, TAU);
    c.fill();
  }
}

/** The flames of a fire, about 90 tall; `t` moves them. */
export function drawFire(c, x, y, k, t) {
  const layer = (w, h, colour, phase) => {
    const s = Math.sin(t * 9 + phase);
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(x - w * k, y);
    c.quadraticCurveTo(x - w * 1.1 * k, y - h * 0.5 * k, x + (s * 9 - w * 0.2) * k, y - h * (1 + s * 0.07) * k);
    c.quadraticCurveTo(x + w * 0.25 * k, y - h * 0.62 * k, x + w * 0.5 * k, y - h * (0.72 - s * 0.08) * k);
    c.quadraticCurveTo(x + w * 1.15 * k, y - h * 0.35 * k, x + w * k, y);
    c.fill();
  };
  layer(40, 104, '#f0702a', 0);
  layer(28, 74, '#ffb03a', 1.7);
  layer(15, 44, '#fff0a0', 3.1);
}
