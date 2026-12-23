/**
 * @file Small things of the house and of the feast, each around (0, 0) in a
 * square of about 100 units: used on signs, on tables, in the baskets.
 */

import { TAU } from '../core/math.js';
import { paintPlainEgg } from './egg.js';
import { ball, mix, vertical } from './colour.js';

/** Fills and strokes an outline written like in an SVG. */
export function draw(c, d, fill, stroke, width = 3) {
  const path = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(path);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.lineCap = c.lineJoin = 'round';
    c.stroke(path);
  }
}

const oval = (c, x, y, rx, ry, fill, turn = 0) => {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, TAU);
  c.fill();
};
/** Three shades of a colour, from top to bottom. */
const shades = (c, y0, y1, colour) => vertical(c, y0, y1, [mix(colour, '#ffffff', 0.35), colour, mix(colour, '#2a1018', 0.28)]);
const diamonds = (c, x0, x1, y, step, s, colour) => {
  for (let x = x0; x <= x1; x += step) draw(c, `M${x - s} ${y}L${x} ${y - s}L${x + s} ${y}L${x} ${y + s}Z`, colour);
};
const flame = (c, x, y, k = 1) => {
  const g = c.createRadialGradient(x, y, 2, x, y, 34 * k);
  g.addColorStop(0, 'rgba(255,230,130,.9)');
  g.addColorStop(1, 'rgba(255,200,90,0)');
  oval(c, x, y, 34 * k, 34 * k, g);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  draw(c, 'M0 -20C11 -6 9 12 0 12C-9 12 -11 -6 0 -20Z', '#ffb32e');
  draw(c, 'M0 -8C5 0 5 10 0 10C-5 10 -5 0 0 -8Z', '#fff3b0');
  c.restore();
};

/** @type {Record<string, (c: CanvasRenderingContext2D) => void>} */
export const THINGS = {
  egg(c) {
    c.save();
    c.scale(0.62, 0.62);
    paintPlainEgg(c, '#cf2b35');
    c.restore();
  },
  whiteEgg(c) {
    c.save();
    c.scale(0.62, 0.62);
    paintPlainEgg(c, '#fbf3e6');
    c.restore();
  },
  // the round Easter bread with cheese and a braided cross
  pasca(c) {
    oval(c, 0, 8, 48, 36, '#8f5220');
    oval(c, 0, 2, 48, 36, ball(c, 0, 0, 60, '#f3bd62', '#b5702a'));
    oval(c, 0, 1, 34, 24, ball(c, 0, 0, 40, '#fff6cf', '#f1d27c'));
    draw(c, 'M0 -24V26M-33 1H33', null, '#c9812f', 9);
    draw(c, 'M0 -24V26M-33 1H33', null, '#f0b45c', 5);
    for (let i = 0; i < 16; i++) oval(c, Math.cos(i * TAU / 16) * 41, 2 + Math.sin(i * TAU / 16) * 30, 8, 6, i % 2 ? '#e8a84c' : '#d18c36', i * TAU / 16);
  },
  cozonac(c) {
    draw(c, 'M-46 24C-50 -6 -40 -26 -20 -24C-10 -36 10 -36 20 -24C40 -26 50 -6 46 24Q0 34 -46 24Z', shades(c, -34, 30, '#a9612a'));
    draw(c, 'M-30 -18Q-18 0 -34 20M-6 -28Q8 -4 -8 26M20 -22Q34 0 20 24', null, '#7a3f17', 4);
    draw(c, 'M-22 -20Q-10 -4 -20 6M6 -28Q18 -10 8 4', null, '#efbd76', 4);
  },
  salt(c) {
    draw(c, 'M-34 -8H34Q32 32 0 32Q-32 32 -34 -8Z', shades(c, -8, 32, '#a8703c'));
    oval(c, 0, -8, 34, 10, '#6f4522');
    draw(c, 'M-28 -10Q-10 -34 4 -26Q20 -28 28 -10Q0 0 -28 -10Z', '#ffffff');
    diamonds(c, -20, 20, 12, 13, 4, '#f0d6a2');
  },
  candle(c) {
    draw(c, 'M-10 -18H10V38H-10Z', vertical(c, -18, 38, ['#fff6d6', '#f3d68a']));
    draw(c, 'M-10 -12Q-4 -2 -6 8M10 -14Q7 -6 8 2', null, '#fffbe8', 4);
    draw(c, 'M0 -18V-25', null, '#4a3024', 3);
    oval(c, 0, 40, 26, 8, '#9a6a3a');
    flame(c, 0, -33, 0.9);
  },
  basil(c) {
    for (const [a, h] of [[-0.6, 50], [-0.3, 60], [0, 66], [0.3, 60], [0.6, 50]]) {
      c.save();
      c.translate(0, 34);
      c.rotate(a);
      draw(c, `M0 0V${-h}`, null, '#4f7f35', 3);
      for (let y = 14; y < h; y += 11) for (const s of [-1, 1]) oval(c, s * 8, -y, 9, 5, s > 0 ? '#6fa845' : '#8ac25a', -s * 0.6);
      oval(c, 0, -h, 5, 8, '#c9b2e8');
      c.restore();
    }
    draw(c, 'M-9 22H9V30H-9Z', '#c9303c');
  },
  cheese(c) {
    draw(c, 'M-44 10L10 -28L44 2V26L-44 32Z', shades(c, -28, 32, '#fbeec4'));
    draw(c, 'M-44 10L10 -28L44 2Z', '#fff9e2');
    for (const [x, y] of [[-20, 20], [4, 16], [26, 17]]) oval(c, x, y, 5, 3, '#dcc88c');
  },
  towel(c) {
    draw(c, 'M-30 -40H30V40H-30Z', shades(c, -40, 60, '#fff8ea'));
    for (const y of [-26, 22]) {
      draw(c, `M-30 ${y - 8}H30M-30 ${y + 8}H30`, null, '#23355c', 2.5);
      diamonds(c, -22, 22, y, 11, 5, '#c9303c');
    }
    draw(c, 'M-26 40V46M-16 40V46M-6 40V46M4 40V46M14 40V46M24 40V46', null, '#e9dcc6', 3);
  },
  jug(c) {
    draw(c, 'M20 -26Q48 -24 38 4Q34 14 26 14', null, '#8a4a22', 8);
    draw(c, 'M-14 -42H16L13 -24Q36 -6 30 18Q26 38 0 38Q-26 38 -30 18Q-36 -6 -12 -24Z', shades(c, -42, 40, '#c06a32'));
    draw(c, 'M-29 4Q0 14 30 4M-27 16Q0 26 28 16', null, '#fbe3b8', 4);
    diamonds(c, -16, 18, 14, 11, 3.5, '#4f7a3a');
  },
  pot(c) {
    draw(c, 'M-32 -14Q-50 -12 -40 6M32 -14Q50 -12 40 6', null, '#7a3f1f', 7);
    draw(c, 'M-30 -26H30Q42 0 26 32Q0 40 -26 32Q-42 0 -30 -26Z', shades(c, -26, 38, '#a9572b'));
    oval(c, 0, -26, 31, 8, '#5f2f18');
    draw(c, 'M-35 -4Q0 6 35 -4', null, '#f3dcae', 4);
    draw(c, 'M-33 10l8 -7l8 7l8 -7l8 7l8 -7l8 7l8 -7l8 7', null, '#f3dcae', 3);
  },
  // a painted plate, like those of Horezu
  bowl(c) {
    oval(c, 0, 3, 46, 44, '#7a3f1f');
    oval(c, 0, 0, 46, 44, ball(c, 0, 0, 56, '#fff6e0', '#e6cfa4'));
    for (const [r, colour, w] of [[39, '#8f3f22', 5], [31, '#3f7a4a', 3], [13, '#8f3f22', 4]]) {
      c.strokeStyle = colour;
      c.lineWidth = w;
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.stroke();
    }
    for (let i = 0; i < 10; i++) oval(c, Math.cos(i * TAU / 10) * 22, Math.sin(i * TAU / 10) * 22, 5, 3, i % 2 ? '#c9303c' : '#2f6db3', i * TAU / 10);
    oval(c, 0, 0, 6, 6, '#e5a72e');
  },
  lamp(c) {
    draw(c, 'M0 -50L-24 -4M0 -50L24 -4M0 -50V-10', null, '#c99430', 3);
    draw(c, 'M-28 -6H28Q24 30 6 34L0 44L-6 34Q-24 30 -28 -6Z', shades(c, -6, 44, '#c03240'));
    oval(c, 0, -6, 28, 8, '#f6d27a');
    flame(c, 0, -18, 0.8);
  },
  lantern(c) {
    draw(c, 'M-14 -34Q0 -58 14 -34', null, '#3f3540', 4);
    draw(c, 'M-26 -24L-14 -36H14L26 -24Z', '#4d4150');
    draw(c, 'M-22 -24H22V28H-22Z', 'rgba(255,226,140,.65)', '#4d4150', 5);
    flame(c, 0, 8, 0.95);
    draw(c, 'M-28 28H28V38H-28Z', '#4d4150');
  },
  log(c) {
    c.save();
    c.rotate(-0.25);
    draw(c, 'M-42 -15H34V15H-42Z', shades(c, -15, 15, '#8d6240'));
    draw(c, 'M-34 -6H4M-20 4H22M-38 9H-10', null, '#6a4529', 2.5);
    oval(c, -42, 0, 8, 15, '#7a5232');
    oval(c, 34, 0, 9, 15, '#f0d09a');
    oval(c, 34, 0, 5, 9, '#cf9f64');
    c.restore();
  },
  bucket(c) {
    draw(c, 'M-28 -18Q0 -58 28 -18', null, '#6d5a50', 4);
    draw(c, 'M-32 -18H32L24 36H-24Z', shades(c, -18, 36, '#b98a55'));
    draw(c, 'M-30 -4H30M-27 22H27', null, '#6d6a74', 5);
    oval(c, 0, -18, 32, 9, '#ffffff');
  },
  brush(c) {
    c.save();
    c.rotate(0.5);
    draw(c, 'M-4 -48H4V6H-4Z', '#b98a55');
    draw(c, 'M-18 4H18V14H-18Z', '#8a5f34');
    draw(c, 'M-18 14H18L20 40H-20Z', vertical(c, 14, 40, ['#e8cf94', '#ffffff']));
    c.restore();
  },
  broom(c) {
    c.save();
    c.rotate(0.35);
    draw(c, 'M-3 -52H3V8H-3Z', '#a67c46');
    draw(c, 'M-8 4H8L22 44Q0 50 -22 44Z', shades(c, 4, 46, '#dcb55e'));
    draw(c, 'M-10 12H10', null, '#c9303c', 5);
    draw(c, 'M-10 18L-14 42M-3 18L-5 44M4 18L6 44M10 18L15 42', null, '#a67c30', 2);
    c.restore();
  },
  clock(c) {
    draw(c, 'M-26 -20L0 -46L26 -20V20H-26Z', shades(c, -46, 20, '#8a5a34'));
    oval(c, 0, -6, 18, 18, '#fff8e6');
    draw(c, 'M0 -6V-18M0 -6L9 -2', null, '#3a2430', 3.5);
    draw(c, 'M-12 20V38M12 20V32', null, '#c99430', 3);
    oval(c, -12, 42, 5, 7, '#6b4a30');
    oval(c, 12, 36, 5, 7, '#6b4a30');
  },
  icon(c) {
    draw(c, 'M-32 -42H32V42H-32Z', '#7a4a26');
    draw(c, 'M-25 -35H25V35H-25Z', vertical(c, -35, 35, ['#ffe28a', '#e9b13a']));
    oval(c, 0, -10, 15, 15, '#fff0b0');
    draw(c, 'M-20 35Q-18 4 0 2Q18 4 20 35Z', '#8f2a3c');
    draw(c, 'M-10 -8Q-12 -24 0 -24Q12 -24 10 -8Q12 4 0 6Q-12 4 -10 -8Z', '#8f2a3c');
    oval(c, 0, -9, 6.5, 8.5, '#efbf92');
  },
  spoon(c) {
    c.save();
    c.rotate(0.6);
    draw(c, 'M-4 -4H4L6 44H-6Z', '#b98a55');
    oval(c, 0, -22, 15, 20, ball(c, 0, -24, 22, '#e0b983', '#a8733f'));
    diamonds(c, 0, 0, 24, 9, 4, '#6b4020');
    c.restore();
  },
  rug(c) {
    draw(c, 'M-46 -26H46V26H-46Z', '#8f2a3c');
    draw(c, 'M-46 -20H46M-46 20H46', null, '#e5a72e', 4);
    diamonds(c, -30, 30, 0, 30, 14, '#23355c');
    diamonds(c, -30, 30, 0, 30, 7, '#f6e6c8');
  },
  coin(c) {
    oval(c, 0, 3, 28, 28, '#8f6d28');
    oval(c, 0, 0, 28, 28, ball(c, 0, 0, 36, '#ffe79a', '#d59f2c'));
    c.strokeStyle = '#b07f1e';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 21, 0, TAU);
    c.stroke();
    draw(c, 'M0 -13L4 -4L13 -3L6 3L8 12L0 7L-8 12L-6 3L-13 -3L-4 -4Z', '#b07f1e');
  },
  oar(c) {
    c.save();
    c.rotate(0.7);
    draw(c, 'M-4 -48H4V14H-4Z', '#b98a55');
    draw(c, 'M-5 8H5L14 42Q0 54 -14 42Z', shades(c, 8, 48, '#d0a066'));
    c.restore();
    draw(c, 'M-44 34q11 -10 22 0t22 0t22 0t22 0', null, '#5fb0c8', 5);
  },
  clay(c) {
    draw(c, 'M-38 26Q-44 -6 -10 -14Q-2 -34 18 -20Q46 -16 40 26Q0 40 -38 26Z', shades(c, -30, 34, '#b06a40'));
    draw(c, 'M-22 4Q-6 -6 4 8M10 -8Q24 -8 28 6', null, '#8a4a28', 4);
  },
  toaca(c) {
    c.save();
    c.rotate(-0.12);
    draw(c, 'M-48 -8Q0 -16 48 -8V6Q0 -2 -48 6Z', shades(c, -14, 8, '#c08a4c'));
    oval(c, -26, -3, 4, 4, '#5f3a1e');
    oval(c, 26, -3, 4, 4, '#5f3a1e');
    c.restore();
    draw(c, 'M-26 40L-8 8M26 40L8 8', null, '#8a5a30', 5);
    oval(c, -7, 7, 8, 8, '#a8713e');
    oval(c, 7, 7, 8, 8, '#a8713e');
  },
  climb(c) {
    draw(c, 'M4 46Q-4 10 6 -20', null, '#7a5232', 14);
    for (const [x, y, r] of [[-18, -26, 20], [14, -34, 22], [30, -14, 15]]) oval(c, x, y, r, r * 0.9, ball(c, x, y, r, '#c0e080', '#63a04a'));
    draw(c, 'M-34 40V-10M-18 40V-10M-34 28H-18M-34 14H-18M-34 0H-18', null, '#c99a5c', 5);
  },
  gap(c) {
    for (const x of [-38, -20, 20, 38]) draw(c, `M${x} 34V-20L${x + 1} -28`, null, '#b98a55', 10);
    draw(c, 'M-44 -8H44M-44 20H-14M14 20H44', null, '#8a5f34', 6);
    draw(c, 'M-10 36Q0 2 10 36Z', '#5f9a43');
  },
  scroll(c) {
    draw(c, 'M-28 -34H28V34H-28Z', vertical(c, -34, 34, ['#fffaf0', '#f3e0b8']));
    draw(c, 'M-34 -38H34M-34 38H34', null, '#a8703c', 9);
    draw(c, 'M-16 -18H16M-16 -6H10M-16 6H16M-16 18H6', null, '#7a4bb0', 4);
  },
  blossom(c) {
    for (let i = 0; i < 5; i++) oval(c, Math.cos(i * TAU / 5 - 1.57) * 21, Math.sin(i * TAU / 5 - 1.57) * 21, 17, 14, i % 2 ? '#ffd9e4' : '#ffeaf0', i * TAU / 5 - 1.57);
    oval(c, 0, 0, 10, 10, '#f2b23a');
  },
  // the plants that dye eggs
  onion(c) {
    draw(c, 'M-2 -46Q2 -28 0 -26Q38 -14 34 12Q28 38 0 38Q-28 38 -34 12Q-38 -14 0 -26', shades(c, -40, 38, '#c4702c'));
    draw(c, 'M0 -26Q-24 0 -8 36M0 -26Q24 0 8 36M0 -26V38', null, '#8f4a18', 2.5);
    draw(c, 'M-6 38L-9 46M0 38V48M6 38L9 46', null, '#d9c08a', 2.5);
  },
  nettle(c) {
    draw(c, 'M0 46V-30', null, '#4f7f35', 5);
    for (const [y, k] of [[26, 1], [4, 0.85], [-16, 0.6]]) {
      for (const s of [-1, 1]) {
        c.save();
        c.translate(0, y);
        c.scale(s * k, k);
        draw(c, 'M0 0L10 -14L14 -10L20 -18L24 -12L32 -18L34 -10L46 -10L36 0L38 6L26 6L22 12L14 8L8 10Z', s > 0 ? '#5f9a43' : '#77b352');
        c.restore();
      }
    }
    oval(c, 0, -34, 8, 12, '#8ac25a');
  },
  cabbage(c) {
    oval(c, 0, 0, 40, 38, ball(c, 0, 0, 50, '#b574c8', '#5f2f7a'));
    draw(c, 'M0 34Q-34 14 -26 -22M0 34Q34 14 26 -22M0 34V-20M-30 8Q-14 -10 0 6M30 8Q14 -10 0 6M-18 -24Q0 -14 18 -24', null, '#e3bdf0', 3);
  },
  sunny(c) {
    draw(c, 'M0 46Q-6 20 0 -4M0 26Q-20 20 -24 8M0 30Q20 24 26 12', null, '#5f9a43', 5);
    for (const [x, y, k] of [[0, -18, 1], [-26, 2, 0.7], [28, 6, 0.7]]) {
      for (let i = 0; i < 5; i++) oval(c, x + Math.cos(i * TAU / 5) * 14 * k, y + Math.sin(i * TAU / 5) * 14 * k, 12 * k, 8 * k, i % 2 ? '#ffd23f' : '#ffc21f', i * TAU / 5);
      oval(c, x, y, 7 * k, 7 * k, '#e0801e');
    }
  },
  beet(c) {
    draw(c, 'M-4 -10Q-22 -44 -14 -48Q0 -40 0 -10Q4 -44 16 -48Q22 -38 6 -10', '#5f9a43');
    draw(c, 'M0 -14Q34 -14 32 10Q26 32 4 36L0 50L-4 36Q-26 32 -32 10Q-34 -14 0 -14Z', shades(c, -14, 46, '#a8245c'));
    draw(c, 'M-20 6Q0 14 20 6M-14 20Q0 26 14 20', null, '#7a1440', 3);
  },
  clover(c) {
    draw(c, 'M0 46Q6 20 0 2', null, '#3f7a34', 5);
    for (const [x, y, a] of [[0, -20, 0], [-22, 6, -2], [22, 6, 2]]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      draw(c, 'M0 18C-30 4 -22 -24 0 -12C22 -24 30 4 0 18Z', '#5f9a43');
      draw(c, 'M-10 -2Q0 6 10 -2', null, '#b9d873', 3);
      c.restore();
    }
  },
  fern(c) {
    draw(c, 'M0 48Q4 0 0 -46', null, '#3f7a34', 4);
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) oval(c, s * (18 - i * 1.7), 34 - i * 11, 18 - i * 1.7, 5, i % 2 ? '#5f9a43' : '#6fae4c', s * -0.45);
  },
  parsley(c) {
    draw(c, 'M0 48V8M0 20L-22 0M0 20L22 0', null, '#3f7a34', 5);
    for (const [x, y] of [[0, -14], [-26, -4], [26, -4]]) for (let i = 0; i < 6; i++) oval(c, x + Math.cos(i * TAU / 6) * 12, y + Math.sin(i * TAU / 6) * 12, 8, 8, i % 2 ? '#5f9a43' : '#77b352');
  },
  flask(c) {
    draw(c, 'M-9 -46H9V-30Q34 -20 30 14Q28 38 0 38Q-28 38 -30 14Q-34 -20 -9 -30Z', shades(c, -46, 38, '#4a93cf'));
    draw(c, 'M-28 0Q0 10 29 0', null, '#ffffff', 4);
    diamonds(c, -14, 14, 16, 14, 5, '#ffffff');
    oval(c, 0, -46, 9, 3, '#c98f55');
  },
  drop(c) {
    draw(c, 'M0 -42C22 -10 30 6 30 14C30 32 16 42 0 42C-16 42 -30 32 -30 14C-30 6 -22 -10 0 -42Z', ball(c, -4, 4, 46, '#d9f3fb', '#3f9cc4'));
    draw(c, 'M-16 14Q-14 28 0 30', null, '#ffffff', 5);
  },
  chair(c) {
    draw(c, 'M-22 -46V44M22 -46V44', null, '#8a5a34', 7);
    draw(c, 'M-22 -40H22V-14H-22Z', '#a8703c');
    draw(c, 'M0 -34C-12 -42 -16 -26 0 -18C16 -26 12 -42 0 -34Z', '#fff3d6');
    draw(c, 'M-28 4H28V14H-28Z', '#c08a4c');
  },
  arrow(c) {
    draw(c, 'M-38 -12H4V-32L42 0L4 32V12H-38Z', shades(c, -32, 32, '#2f77b8'));
  },
  gate(c) {
    draw(c, 'M-36 44V-24M36 44V-24M-12 44V-20M12 44V-20', null, '#8a5a34', 8);
    draw(c, 'M-48 -24L0 -48L48 -24V-14H-48Z', shades(c, -48, -14, '#a8703c'));
    for (const x of [-24, 0, 24]) {
      c.strokeStyle = '#6b4020';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(x, 8, 8, 0, TAU);
      c.stroke();
    }
  },
  fir(c) {
    draw(c, 'M-6 28H6V46H-6Z', '#7a5232');
    for (const [y, w] of [[28, 36], [6, 29], [-14, 21]]) draw(c, `M${-w} ${y}Q0 ${y + 9} ${w} ${y}L0 ${y - 36}Z`, shades(c, y - 36, y + 6, '#3f7a4a'));
  },
  sun(c) {
    for (let i = 0; i < 12; i++) draw(c, `M${Math.cos(i * TAU / 12) * 28} ${Math.sin(i * TAU / 12) * 28}L${Math.cos(i * TAU / 12) * 44} ${Math.sin(i * TAU / 12) * 44}`, null, '#e5a72e', 6);
    oval(c, 0, 0, 24, 24, ball(c, 0, 0, 30, '#fff0a0', '#f0b02e'));
  },
  star(c) {
    draw(c, 'M0 -44L11 -13L44 -12L18 8L27 40L0 21L-27 40L-18 8L-44 -12L-11 -13Z', shades(c, -44, 40, '#f0c04a'));
  },
  moon(c) {
    draw(c, 'M14 -42A42 42 0 1 0 14 42A52 52 0 0 1 14 -42Z', shades(c, -42, 42, '#e8d8a0'));
  },
  bird(c) {
    draw(c, 'M-40 6Q-30 -26 4 -20Q10 -40 28 -36Q42 -32 38 -18L48 -12L36 -8Q34 24 0 26Q-24 26 -40 6Z', shades(c, -38, 26, '#3f7f9c'));
    draw(c, 'M-20 -2Q-4 20 14 -4', null, '#fff3d6', 5);
    oval(c, 28, -24, 3.5, 3.5, '#1c1220');
    draw(c, 'M-4 26V38M8 25V38', null, '#c9703a', 4);
  },
  heart(c) {
    draw(c, 'M0 38C-56 2 -36 -44 0 -18C36 -44 56 2 0 38Z', shades(c, -36, 38, '#d2403c'));
  },
  braid(c) {
    for (let i = 0; i < 6; i++) oval(c, i % 2 ? 9 : -9, -36 + i * 14, 19, 11, ball(c, 0, -36 + i * 14, 26, '#ffe0a0', '#d0933e'), i % 2 ? 0.55 : -0.55);
  },
  shadow(c) {
    oval(c, 0, 0, 44, 44, '#ffd98a');
    draw(c, 'M-26 34Q-30 0 -14 -4L-20 -34L-8 -10L0 -36L6 -6Q26 4 22 34Z', '#4a3340');
  },
  chain(c) {
    for (const x of [-30, 0, 30]) {
      oval(c, x, -16, 10, 11, '#f3c29c');
      draw(c, `M${x - 11} 30Q${x - 12} -4 ${x} -5Q${x + 12} -4 ${x + 11} 30Z`, x ? '#fff8ea' : '#c9303c');
    }
    draw(c, 'M-22 6H22', null, '#8d6240', 10);
  },
  lamb(c) {
    for (const x of [-18, -6, 8, 20]) draw(c, `M${x} 14V36`, null, '#6a5a5a', 6);
    for (const [x, y, r] of [[-18, 4, 15], [-4, -4, 17], [12, -2, 17], [22, 8, 13], [2, 12, 18]]) oval(c, x, y, r, r * 0.9, '#ffffff');
    oval(c, -30, -12, 13, 11, '#f3dcc8');
    oval(c, -26, -24, 9, 7, '#ffffff');
    oval(c, -34, -13, 2.6, 2.6, '#2a1a20');
  },
};
