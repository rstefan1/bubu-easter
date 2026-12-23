/**
 * @file The children, in the clothes of their region.
 *
 * A child stands with the feet on (0, 0) and is about 300 units tall. The
 * painter is slow and careful; the game paints every child it needs once
 * into sprites (see actors.js) and only copies them while playing.
 */

import { TAU } from '../core/math.js';
import { ball, fade, mix, vertical } from './colour.js';

/**
 * @typedef {object} Look
 * @property {boolean} [girl]
 * @property {string} skin
 * @property {string} hair
 * @property {'braids' | 'bob' | 'short' | 'curls' | 'long'} style
 * @property {string} trim       colour of the embroidery
 * @property {string} [vest]
 * @property {string} [skirt]    the apron over the white dress
 * @property {string} [stripes]  its second colour
 * @property {string} [trousers]
 * @property {string} [belt]
 * @property {string} [scarf]    a headscarf
 * @property {'straw' | 'cap' | 'felt' | 'clop'} [hat]   clop: the small straw hat of Maramureș
 * @property {string} [flower]   a flower in the hair
 */

/** @type {Record<string, Look>} */
export const LOOKS = {
  // Dobrogea
  luca: { skin: '#f6c7a2', hair: '#6b3f24', style: 'short', trim: '#2f6db3', vest: '#28527f', trousers: '#6a5443', belt: '#c9303c', hat: 'straw' },
  margareta: { girl: true, skin: '#fbd3b4', hair: '#e2ab4f', style: 'braids', trim: '#c9303c', skirt: '#23355c', stripes: '#e9b93c', flower: '#ffffff' },
  toma: { skin: '#eab58c', hair: '#2e2029', style: 'curls', trim: '#2c8a5b', vest: '#8a3b2a', trousers: '#efe6d6', belt: '#2c6a52' },
  viorica: { girl: true, skin: '#f9ccab', hair: '#4a2a20', style: 'long', trim: '#7a4bb0', skirt: '#6b2f63', stripes: '#f0a6c8', flower: '#8b5fd0' },
  narcis: { skin: '#f8cda9', hair: '#c9803a', style: 'short', trim: '#d99a1e', vest: '#4f7a3a', trousers: '#7a6250', belt: '#d99a1e' },
  dora: { girl: true, skin: '#f4c39d', hair: '#7b3f22', style: 'braids', trim: '#c9303c', skirt: '#a02c38', stripes: '#ffffff', scarf: '#f2bf3f' },
  sofia: { girl: true, skin: '#fcd8bc', hair: '#3a2430', style: 'bob', trim: '#2f86a8', skirt: '#1f6f86', stripes: '#ffd66b' },
  ilie: { skin: '#e9b48a', hair: '#4a2f22', style: 'short', trim: '#9b3a3a', vest: '#5b4636', trousers: '#4b5a78', belt: '#9b3a3a', hat: 'cap' },
  nina: { girl: true, skin: '#f7c9a6', hair: '#a8562c', style: 'curls', trim: '#3f8f4a', skirt: '#2f6b3b', stripes: '#ff9d8a', scarf: '#e4607a' },
  mitrut: { skin: '#fbd2b0', hair: '#e0a040', style: 'curls', trim: '#2f6db3', vest: '#b8443c', trousers: '#efe6d6', belt: '#2f6db3' },
  // Muntenia
  ilinca: { girl: true, skin: '#f8cba8', hair: '#5a3422', style: 'braids', trim: '#c9303c', skirt: '#2a2536', stripes: '#c9303c', scarf: '#fff3e0' },
  radu: { skin: '#f0bd94', hair: '#3a2620', style: 'short', trim: '#c9303c', vest: '#f0e4d0', trousers: '#f3ece0', belt: '#c9303c', hat: 'cap' },
  stanca: { girl: true, skin: '#fbd5b8', hair: '#c98a3e', style: 'bob', trim: '#a8323c', skirt: '#8a2a3a', stripes: '#f0c04a', flower: '#ef5a4e' },
  // Oltenia
  ghita: { skin: '#e9b48c', hair: '#5a3018', style: 'curls', trim: '#23355c', vest: '#23355c', trousers: '#f3ece0', belt: '#c9303c', hat: 'straw' },
  lenuta: { girl: true, skin: '#f8cfae', hair: '#3a2430', style: 'braids', trim: '#c9303c', skirt: '#a02430', stripes: '#23355c', flower: '#ffd23f' },
  dinu: { skin: '#f6c7a2', hair: '#8a4a24', style: 'short', trim: '#2f6db3', vest: '#6a3a2a', trousers: '#efe6d6', belt: '#23355c' },
  // Banat
  sava: { skin: '#eab88e', hair: '#2a1c20', style: 'short', trim: '#d99a1e', vest: '#2a2536', trousers: '#f3ece0', belt: '#d99a1e', hat: 'felt' },
  iva: { girl: true, skin: '#fbd3b4', hair: '#a8562c', style: 'braids', trim: '#d99a1e', skirt: '#7a1f38', stripes: '#f0c04a', flower: '#ffffff' },
  petru: { skin: '#f4c39d', hair: '#c9803a', style: 'curls', trim: '#9b3a3a', vest: '#4f5f3a', trousers: '#6a5443', belt: '#9b3a3a' },
  // Crișana
  florica: { girl: true, skin: '#fcd8bc', hair: '#d99a4a', style: 'long', trim: '#2f86a8', skirt: '#1f4f6b', stripes: '#ffffff', flower: '#e4607a' },
  traian: { skin: '#f0bd94', hair: '#4a2a20', style: 'short', trim: '#2c6a52', vest: '#2c6a52', trousers: '#f3ece0', belt: '#8a3b2a', hat: 'cap' },
  lia: { girl: true, skin: '#f9ccab', hair: '#2e2029', style: 'bob', trim: '#c9303c', skirt: '#3f6f3a', stripes: '#ffd66b', scarf: '#4a93cf' },
  // Maramureș
  ionut: { skin: '#f8cda9', hair: '#c98a3e', style: 'short', trim: '#23355c', vest: '#efe2cc', trousers: '#fbf6ea', belt: '#6a3a24', hat: 'clop' },
  ileana: { girl: true, skin: '#fbd3b4', hair: '#6b3f24', style: 'braids', trim: '#c9303c', skirt: '#c42b3a', stripes: '#1c1a24', scarf: '#c42b3a' },
  vasile: { skin: '#eab58c', hair: '#3a2620', style: 'curls', trim: '#c9303c', vest: '#8a3b2a', trousers: '#fbf6ea', belt: '#6a3a24', hat: 'clop' },
  // Bucovina
  ana: { girl: true, skin: '#fcd8bc', hair: '#7b3f22', style: 'braids', trim: '#2c6a52', skirt: '#2a2536', stripes: '#c9303c', vest: '#efe2cc' },
  casian: { skin: '#f6c7a2', hair: '#4a2f22', style: 'short', trim: '#2c6a52', vest: '#f0e4d0', trousers: '#f3ece0', belt: '#2c6a52', hat: 'cap' },
  domnica: { girl: true, skin: '#f4c39d', hair: '#3a2430', style: 'long', trim: '#7a4bb0', skirt: '#3a2a4a', stripes: '#e9b93c', vest: '#d9c4a4', flower: '#a98be0' },
  // Moldova
  mariuca: { girl: true, skin: '#fbd5b8', hair: '#e0a040', style: 'braids', trim: '#c9303c', skirt: '#23355c', stripes: '#ef5a4e', scarf: '#ffd66b' },
  costache: { skin: '#e9b48a', hair: '#2e2029', style: 'curls', trim: '#c9303c', vest: '#5b4636', trousers: '#efe6d6', belt: '#c9303c' },
  catinca: { girl: true, skin: '#f7c9a6', hair: '#5a3422', style: 'bob', trim: '#2f6db3', skirt: '#a8323c', stripes: '#ffffff', flower: '#ffd23f' },
  // Transilvania
  matei: { skin: '#f8cda9', hair: '#8a5a30', style: 'short', trim: '#1c1a24', vest: '#1c2438', trousers: '#fbf6ea', belt: '#7a3a24', hat: 'felt' },
  crina: { girl: true, skin: '#fcd8bc', hair: '#c9803a', style: 'long', trim: '#1c1a24', skirt: '#1c1a24', stripes: '#c42b3a', vest: '#1c2438', flower: '#ffffff' },
  horia: { skin: '#f0bd94', hair: '#6b3f24', style: 'curls', trim: '#2f6db3', vest: '#8a3a34', trousers: '#fbf6ea', belt: '#2f6db3' },
};

/**
 * @typedef {object} Pose
 * @property {number} [left]    angle of the arm on the left, 0 hangs down, about 2.4 is raised
 * @property {number} [right]
 * @property {number} [step]    -1…1, legs apart
 * @property {'calm' | 'blink' | 'glad' | 'shy' | 'wow'} [mood]
 * @property {boolean} [covers]  hands over the eyes (counting at hide and seek)
 */

/** @type {Record<string, Pose>} */
export const POSES = {
  stand: { left: 0.28, right: 0.28, mood: 'calm' },
  blink: { left: 0.28, right: 0.28, mood: 'blink' },
  shy: { left: 0.12, right: 0.12, mood: 'shy' },
  glad: { left: 2.35, right: 2.35, mood: 'glad' },
  wave: { left: 0.3, right: 2.5, mood: 'glad' },
  hold: { left: 0.95, right: 0.95, mood: 'calm' },
  stepA: { left: 0.6, right: 0.05, step: 1, mood: 'calm' },
  stepB: { left: 0.05, right: 0.6, step: -1, mood: 'calm' },
  count: { covers: true, mood: 'glad' },
  row: { left: 1.1, right: 1.1, mood: 'calm' },
  wow: { left: 0.5, right: 0.5, mood: 'wow' },
};

/** A thick line with round ends. */
function limb(c, points, width, colour) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(points[0], points[1]);
  if (points.length > 4) c.quadraticCurveTo(points[2], points[3], points[4], points[5]);
  else c.lineTo(points[2], points[3]);
  c.stroke();
}

/** A row of small crosses and diamonds, the way shirts are embroidered. */
function embroidery(c, x0, y0, x1, y1, n, size, colour) {
  c.fillStyle = colour;
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.5 : i / (n - 1);
    const x = x0 + (x1 - x0) * u;
    const y = y0 + (y1 - y0) * u;
    const s = i % 2 ? size * 0.6 : size;
    c.beginPath();
    c.moveTo(x - s, y);
    c.lineTo(x, y - s);
    c.lineTo(x + s, y);
    c.lineTo(x, y + s);
    c.fill();
  }
}

/** @param {CanvasRenderingContext2D} c @param {Look} look @param {Pose} pose */
function legs(c, look, pose) {
  const step = pose.step || 0;
  for (const s of [-1, 1]) {
    const lift = Math.max(0, step * s) * 14;
    const x = s * 19 + step * s * 3;
    if (look.girl) {
      limb(c, [s * 17, -60, x, -20 - lift], 17, '#fff8ee');
      limb(c, [x - 6, -30 - lift, x + 7, -26 - lift], 3.5, look.trim);
      limb(c, [x - 6, -23 - lift, x + 7, -19 - lift], 3.5, look.trim);
    } else {
      limb(c, [s * 17, -76, x, -24 - lift], 28, mix(look.trousers, '#2a1a20', s < 0 ? 0.12 : 0));
      limb(c, [x - 9, -24 - lift, x + 9, -20 - lift], 4, mix(look.trousers, '#2a1a20', 0.45));
    }
    // soft leather shoes with a turned-up tip
    c.fillStyle = ball(c, x, -12 - lift, 24, '#a87148', '#5e3820');
    c.beginPath();
    c.moveTo(x - 15, -16 - lift);
    c.quadraticCurveTo(x - 20, 1 - lift, x - 3, 1 - lift);
    c.lineTo(x + 13, 1 - lift);
    c.quadraticCurveTo(x + 24, -1 - lift, x + 20, -10 - lift);
    c.quadraticCurveTo(x + 12, -8 - lift, x + 10, -17 - lift);
    c.fill();
  }
}

/** The embroidered waistcoat, open in front. */
function vest(c, look, bottom) {
  const pale = look.vest[1] > 'c';
  for (const s of [-1, 1]) {
    c.fillStyle = vertical(c, -170, bottom, [mix(look.vest, '#ffffff', 0.2), look.vest, mix(look.vest, '#170c16', pale ? 0.12 : 0.3)]);
    c.beginPath();
    c.moveTo(s * 13, -172);
    c.lineTo(s * 36, -167);
    c.quadraticCurveTo(s * 41, -136, s * (look.girl ? 34 : 39), bottom - 2);
    c.lineTo(s * 15, bottom + 1);
    c.quadraticCurveTo(s * 22, (bottom - 176) / 2, s * 13, -172);
    c.fill();
    limb(c, [s * 15, -168, s * 23, (bottom - 172) / 2, s * 17, bottom - 2], 3.4, pale ? look.trim : '#f2c35a');
    embroidery(c, s * 31, -156, s * 30, bottom - 12, 3, 4, pale ? look.trim : '#f2c35a');
  }
}

/** @param {CanvasRenderingContext2D} c @param {Look} look */
function body(c, look) {
  const white = ['#ffffff', '#fbf3ea', '#e6d6d0'];
  if (look.girl) {
    // the long white dress
    c.fillStyle = vertical(c, -172, -44, white);
    c.beginPath();
    c.moveTo(-33, -168);
    c.quadraticCurveTo(0, -178, 33, -168);
    c.quadraticCurveTo(34, -146, 30, -128);
    c.quadraticCurveTo(44, -90, 58, -48);
    c.quadraticCurveTo(0, -36, -58, -48);
    c.quadraticCurveTo(-44, -90, -30, -128);
    c.quadraticCurveTo(-34, -146, -33, -168);
    c.fill();
    embroidery(c, -50, -50, 50, -50, 15, 3.6, look.trim);
    // the apron, woven in bands
    c.save();
    c.beginPath();
    c.moveTo(-30, -130);
    c.lineTo(30, -130);
    c.quadraticCurveTo(42, -96, 52, -62);
    c.quadraticCurveTo(0, -50, -52, -62);
    c.quadraticCurveTo(-42, -96, -30, -130);
    c.clip();
    c.fillStyle = vertical(c, -130, -52, [mix(look.skirt, '#ffffff', 0.14), look.skirt, mix(look.skirt, '#120818', 0.35)]);
    c.fillRect(-60, -132, 120, 84);
    for (const [y, w, colour] of [[-108, 5, look.stripes], [-99, 2.5, look.trim], [-82, 6, look.stripes], [-71, 3, look.trim]]) {
      c.strokeStyle = colour;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(-60, y - 2);
      c.quadraticCurveTo(0, y + 10, 60, y - 2);
      c.stroke();
    }
    c.restore();
    limb(c, [-29, -130, 0, -126, 29, -130], 9, look.trim);
    if (look.vest) vest(c, look, -128);
  } else {
    // the shirt hangs over the trousers and is tied with a wide belt
    c.fillStyle = vertical(c, -172, -76, white);
    c.beginPath();
    c.moveTo(-34, -168);
    c.quadraticCurveTo(0, -178, 34, -168);
    c.quadraticCurveTo(37, -140, 36, -118);
    c.quadraticCurveTo(42, -98, 46, -80);
    c.quadraticCurveTo(0, -70, -46, -80);
    c.quadraticCurveTo(-42, -98, -36, -118);
    c.quadraticCurveTo(-37, -140, -34, -168);
    c.fill();
    embroidery(c, -39, -81, 39, -81, 11, 3.6, look.trim);
    if (look.vest) vest(c, look, -104);
    limb(c, [-33, -112, 0, -106, 33, -112], 13, look.belt);
    embroidery(c, -28, -110, 28, -110, 9, 3, '#fff3d6');
  }
  // the slit of the shirt and its embroidery
  limb(c, [0, -170, 0, -146], 2.4, fade(look.trim, 0.8));
  if (look.girl) {
    embroidery(c, -14, -166, -11, -138, 5, 3.6, look.trim);
    embroidery(c, 14, -166, 11, -138, 5, 3.6, look.trim);
  } else {
    embroidery(c, 0, -164, 0, -148, 3, 3.4, look.trim);
  }
}

/** @param {CanvasRenderingContext2D} c @param {Look} look @param {number} s  -1 left, 1 right @param {number} angle */
function arm(c, look, s, angle) {
  const x = s * 34;
  const y = -156;
  const dx = Math.sin(angle) * s;
  const dy = Math.cos(angle);
  const bend = 9 * s;
  const ex = x + dx * 34 + dy * bend;
  const ey = y + dy * 34;
  const hx = x + dx * 60;
  const hy = y + dy * 60;
  c.fillStyle = ball(c, hx + dx * 9, hy + dy * 9, 14, mix(look.skin, '#ffffff', 0.35), mix(look.skin, '#b0603c', 0.18));
  c.beginPath();
  c.arc(hx + dx * 9, hy + dy * 9, 11, 0, TAU);
  c.fill();
  limb(c, [x, y, ex, ey, hx, hy], look.girl ? 27 : 24, '#eadcd6');
  limb(c, [x - 1, y - 1, ex - 1, ey - 1, hx - 1, hy - 1], look.girl ? 23 : 20, '#fffaf3');
  // the cuff and the band of embroidery on the shoulder
  const cx = hx - dx * 3;
  const cy = hy - dy * 3;
  limb(c, [cx - dy * 8, cy + dx * 8, cx + dy * 8, cy - dx * 8], 6, look.trim);
  embroidery(c, x + dx * 9 - 7, y + dy * 9, x + dx * 9 + 7, y + dy * 9, 3, 4, look.trim);
}

/** @param {CanvasRenderingContext2D} c @param {Look} look */
function hairBehind(c, look) {
  const dark = mix(look.hair, '#1d0c14', 0.28);
  c.fillStyle = dark;
  if (look.style === 'long') {
    c.beginPath();
    c.moveTo(-60, -232);
    c.quadraticCurveTo(-76, -170, -58, -130);
    c.quadraticCurveTo(0, -112, 58, -130);
    c.quadraticCurveTo(76, -170, 60, -232);
    c.fill();
  }
  if (look.style === 'bob') {
    c.beginPath();
    c.ellipse(0, -212, 70, 62, 0, 0, TAU);
    c.fill();
  }
  c.beginPath();
  c.ellipse(0, -228, 63, 62, 0, 0, TAU);
  c.fill();
  if (look.style === 'curls') {
    for (let i = 0; i < 13; i++) {
      const a = Math.PI * (0.92 + 1.16 * i / 12);
      c.beginPath();
      c.arc(Math.cos(a) * 58, -226 + Math.sin(a) * 58, 15, 0, TAU);
      c.fill();
    }
  }
}

/** @param {CanvasRenderingContext2D} c @param {Look} look */
function braids(c, look) {
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = s * (55 + Math.sin(i * 0.7) * 6);
      const y = -192 + i * 15;
      c.fillStyle = ball(c, x, y, 13, mix(look.hair, '#ffffff', 0.3), mix(look.hair, '#2a0e10', 0.22));
      c.beginPath();
      c.ellipse(x, y, 11.5 - i * 0.7, 9.5, s * (i % 2 ? 0.5 : -0.5), 0, TAU);
      c.fill();
    }
    const x = s * 57;
    c.fillStyle = look.trim;
    c.beginPath();
    c.moveTo(x, -119);
    c.quadraticCurveTo(x - 17, -130, x - 15, -112);
    c.quadraticCurveTo(x - 10, -108, x, -117);
    c.quadraticCurveTo(x + 10, -108, x + 15, -112);
    c.quadraticCurveTo(x + 17, -130, x, -119);
    c.fill();
  }
}

/** @param {CanvasRenderingContext2D} c @param {Look} look @param {string} mood */
function face(c, look, mood) {
  if (!look.scarf && !look.girl) {
    for (const s of [-1, 1]) {
      c.fillStyle = mix(look.skin, '#b0603c', 0.14);
      c.beginPath();
      c.ellipse(s * 58, -216, 10, 13, 0, 0, TAU);
      c.fill();
    }
  }
  c.fillStyle = ball(c, -4, -222, 78, mix(look.skin, '#ffffff', 0.45), mix(look.skin, '#c8703f', 0.16));
  c.beginPath();
  c.moveTo(-57, -226);
  c.bezierCurveTo(-60, -192, -34, -168, 0, -167);
  c.bezierCurveTo(34, -168, 60, -192, 57, -226);
  c.bezierCurveTo(56, -292, -56, -292, -57, -226);
  c.fill();
  for (const s of [-1, 1]) {
    c.fillStyle = 'rgba(244,92,96,.32)';
    c.beginPath();
    c.ellipse(s * 35, -199, 12, 8.5, 0, 0, TAU);
    c.fill();
    const ex = s * 23;
    const brow = mood === 'wow' ? -246 : mood === 'shy' ? -238 : -241;
    // worried: the ends by the nose rise
    const [outer, inner] = mood === 'shy' ? [4, -4] : [2, 2];
    limb(c, [ex - 9, brow + (s < 0 ? outer : inner), ex, brow - 4, ex + 9, brow + (s < 0 ? inner : outer)], 3.6, mix(look.hair, '#2a1518', 0.3));
    if (mood === 'glad' || mood === 'blink') {
      const up = mood === 'glad' ? -9 : 5;
      limb(c, [ex - 9, -217, ex, -217 + up * 1.5, ex + 9, -217], 4.6, '#38202b');
    } else {
      const look2 = mood === 'shy' ? 2.5 : 0;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(ex, -218, 11, 12.5, 0, 0, TAU);
      c.fill();
      c.fillStyle = ball(c, ex + look2, -216 + look2, 9, '#7a4a2c', '#2c1720');
      c.beginPath();
      c.ellipse(ex + look2, -217 + look2, 8, mood === 'wow' ? 9 : 10, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(ex - 2.5 + look2, -221 + look2, 3.2, 0, TAU);
      c.fill();
      limb(c, [ex - 11, -224, ex, -233, ex + 11, -224], 3.2, '#38202b');
    }
  }
  c.fillStyle = mix(look.skin, '#c05a3c', 0.42);
  c.beginPath();
  c.ellipse(0, -204, 5.5, 4, 0, 0, TAU);
  c.fill();
  if (mood === 'glad') {
    c.fillStyle = '#9d2c3c';
    c.beginPath();
    c.moveTo(-17, -193);
    c.quadraticCurveTo(0, -188, 17, -193);
    c.quadraticCurveTo(13, -174, 0, -174);
    c.quadraticCurveTo(-13, -174, -17, -193);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(-14, -192);
    c.quadraticCurveTo(0, -188, 14, -192);
    c.quadraticCurveTo(0, -182, -14, -192);
    c.fill();
  } else if (mood === 'wow') {
    c.fillStyle = '#9d2c3c';
    c.beginPath();
    c.ellipse(0, -185, 6.5, 8, 0, 0, TAU);
    c.fill();
  } else {
    const w = mood === 'shy' ? 7 : 12;
    limb(c, [-w, -189, 0, mood === 'shy' ? -186 : -180, w, -189], 3.6, '#a23a44');
  }
}

/** @param {CanvasRenderingContext2D} c @param {Look} look */
function hairFront(c, look) {
  const shine = vertical(c, -292, -216, [mix(look.hair, '#ffffff', 0.32), look.hair, mix(look.hair, '#1d0c14', 0.18)]);
  c.fillStyle = shine;
  if (look.style === 'curls') {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.02 + 0.96 * i / 8);
      const x = Math.cos(a) * 49;
      const y = -230 + Math.sin(a) * 40;
      c.fillStyle = ball(c, x, y, 18, mix(look.hair, '#ffffff', 0.28), look.hair);
      c.beginPath();
      c.arc(x, y, 17, 0, TAU);
      c.fill();
    }
    return;
  }
  c.beginPath();
  if (look.girl) {
    // parted in the middle
    c.moveTo(0, -291);
    c.bezierCurveTo(-62, -296, -72, -232, -59, -204);
    c.bezierCurveTo(-54, -240, -30, -262, 0, -272);
    c.bezierCurveTo(30, -262, 54, -240, 59, -204);
    c.bezierCurveTo(72, -232, 62, -296, 0, -291);
  } else {
    c.moveTo(-60, -212);
    c.bezierCurveTo(-74, -300, 74, -304, 60, -212);
    c.quadraticCurveTo(54, -238, 40, -254);
    c.quadraticCurveTo(26, -240, 14, -256);
    c.quadraticCurveTo(-2, -238, -18, -254);
    c.quadraticCurveTo(-34, -240, -44, -248);
    c.quadraticCurveTo(-54, -234, -60, -212);
  }
  c.fill();
  c.strokeStyle = fade(mix(look.hair, '#ffffff', 0.55), 0.55);
  c.lineWidth = 4;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-36, -272);
  c.quadraticCurveTo(-22, -284, -6, -284);
  c.stroke();
}

/** @param {CanvasRenderingContext2D} c @param {Look} look */
function headwear(c, look) {
  if (look.scarf) {
    const s = look.scarf;
    c.fillStyle = vertical(c, -296, -166, [mix(s, '#ffffff', 0.35), s, mix(s, '#5a1a20', 0.22)]);
    c.beginPath();
    c.moveTo(0, -297);
    c.bezierCurveTo(-82, -298, -84, -196, -36, -168);
    c.quadraticCurveTo(-20, -160, 0, -160);
    c.quadraticCurveTo(20, -160, 36, -168);
    c.bezierCurveTo(84, -196, 82, -298, 0, -297);
    // the face looks out of it
    c.moveTo(0, -266);
    c.bezierCurveTo(50, -264, 60, -206, 30, -180);
    c.quadraticCurveTo(16, -168, 0, -168);
    c.quadraticCurveTo(-16, -168, -30, -180);
    c.bezierCurveTo(-60, -206, -50, -264, 0, -266);
    c.fill('evenodd');
    c.fillStyle = mix(s, '#5a1a20', 0.12);
    c.beginPath();
    c.moveTo(0, -164);
    c.quadraticCurveTo(-26, -160, -22, -138);
    c.quadraticCurveTo(-8, -146, 0, -158);
    c.quadraticCurveTo(8, -146, 22, -138);
    c.quadraticCurveTo(26, -160, 0, -164);
    c.fill();
    for (const [x, y] of [[-38, -270], [-12, -282], [18, -281], [42, -266], [-57, -240], [58, -236], [-56, -205], [56, -203]]) {
      c.fillStyle = '#ffffff';
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.arc(x + Math.cos(i * TAU / 5) * 4, y + Math.sin(i * TAU / 5) * 4, 2.8, 0, TAU);
        c.fill();
      }
      c.fillStyle = look.trim;
      c.beginPath();
      c.arc(x, y, 2.4, 0, TAU);
      c.fill();
    }
  }
  if (look.hat === 'straw') {
    c.fillStyle = ball(c, 0, -262, 100, '#fbe3a0', '#c8923f');
    c.beginPath();
    c.ellipse(0, -258, 90, 19, 0, 0, TAU);
    c.fill();
    c.fillStyle = vertical(c, -316, -258, ['#fdeab0', '#e8c06a']);
    c.beginPath();
    c.moveTo(-50, -260);
    c.bezierCurveTo(-50, -326, 50, -326, 50, -260);
    c.quadraticCurveTo(0, -250, -50, -260);
    c.fill();
    limb(c, [-49, -264, 0, -254, 49, -264], 10, look.belt);
    c.strokeStyle = 'rgba(150,96,30,.35)';
    c.lineWidth = 1.8;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(-46 + i * 3, -276 - i * 9);
      c.quadraticCurveTo(0, -267 - i * 10, 46 - i * 3, -276 - i * 9);
      c.stroke();
    }
    c.beginPath();
    c.ellipse(0, -257, 78, 14, 0, 0.2, Math.PI - 0.2);
    c.stroke();
  }
  if (look.hat === 'cap') {
    c.fillStyle = vertical(c, -318, -248, ['#6e6a70', '#3a363f']);
    c.beginPath();
    c.moveTo(-60, -246);
    c.bezierCurveTo(-66, -300, -30, -322, 6, -320);
    c.bezierCurveTo(44, -318, 66, -296, 60, -246);
    c.quadraticCurveTo(0, -268, -60, -246);
    c.fill();
    limb(c, [-58, -250, 0, -272, 58, -250], 15, '#514c57');
    c.strokeStyle = 'rgba(255,255,255,.22)';
    c.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const x = -48 + (i * 37) % 96;
      const y = -262 - (i * 23) % 44;
      c.beginPath();
      c.arc(x, y, 5, 0.4, 3.4);
      c.stroke();
    }
  }
  if (look.hat === 'felt' || look.hat === 'clop') {
    const small = look.hat === 'clop';
    const [light, dark] = small ? ['#fbe3a0', '#c8923f'] : ['#5a5564', '#201c28'];
    const w = small ? 62 : 80;
    c.fillStyle = ball(c, 0, -268, 90, light, dark);
    c.beginPath();
    c.ellipse(0, -266, w, small ? 12 : 16, 0, 0, TAU);
    c.fill();
    c.fillStyle = vertical(c, -322, -262, [light, dark]);
    c.beginPath();
    c.moveTo(-w * 0.62, -268);
    c.bezierCurveTo(-w * 0.62, -326, w * 0.62, -326, w * 0.62, -268);
    c.quadraticCurveTo(0, -258, -w * 0.62, -268);
    c.fill();
    limb(c, [-w * 0.6, -274, 0, -264, w * 0.6, -274], small ? 13 : 8, look.trim);
    if (small) embroidery(c, -30, -271, 30, -271, 6, 4, '#fff3d6');
    else limb(c, [w * 0.5, -276, w * 0.62, -304, w * 0.56, -320], 6, '#4f8a5a');
  }
  if (look.flower) paintBlossom(c, -44, -262, 19, look.flower);
}

/** A flower with five petals, seen from the front. */
export function paintBlossom(c, x, y, r, colour, heart = '#f6b51e') {
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6 + 0.3;
    c.fillStyle = ball(c, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.6, mix(colour, '#ffffff', 0.4), mix(colour, '#50306a', 0.14));
    c.beginPath();
    c.ellipse(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.46, r * 0.34, a, 0, TAU);
    c.fill();
  }
  c.fillStyle = ball(c, x, y, r * 0.34, mix(heart, '#ffffff', 0.5), heart);
  c.beginPath();
  c.arc(x, y, r * 0.3, 0, TAU);
  c.fill();
}

/**
 * Paints a child.
 * @param {CanvasRenderingContext2D} c
 * @param {string} who
 * @param {keyof typeof POSES} poseName
 */
export function paintKid(c, who, poseName) {
  const look = LOOKS[who];
  const pose = POSES[poseName];
  hairBehind(c, look);
  legs(c, look, pose);
  if (!pose.covers) {
    for (const [s, angle] of [[-1, pose.left], [1, pose.right]]) if (angle < 1.6) arm(c, look, s, angle);
  }
  body(c, look);
  c.fillStyle = 'rgba(120,60,50,.16)';
  c.beginPath();
  c.ellipse(0, -166, 32, 9, 0, 0, TAU);
  c.fill();
  face(c, look, pose.mood);
  if (!look.scarf || look.style === 'braids') hairFront(c, look);
  if (look.style === 'braids') braids(c, look);
  headwear(c, look);
  if (pose.covers) {
    for (const s of [-1, 1]) {
      limb(c, [s * 36, -154, s * 66, -170, s * 25, -212], 24, '#eadcd6');
      limb(c, [s * 36, -155, s * 65, -171, s * 26, -212], 20, '#fffaf3');
      c.fillStyle = ball(c, s * 21, -218, 18, mix(look.skin, '#ffffff', 0.4), mix(look.skin, '#b0603c', 0.34));
      c.beginPath();
      c.ellipse(s * 21, -219, 18, 14, s * -0.3, 0, TAU);
      c.fill();
      c.strokeStyle = mix(look.skin, '#a04c34', 0.5);
      c.lineWidth = 2;
      c.beginPath();
      for (const f of [-5, 0, 5]) {
        c.moveTo(s * 21 - s * 14, -219 + f);
        c.lineTo(s * 21 - s * 3, -218 + f);
      }
      c.stroke();
    }
    return;
  }
  for (const [s, angle] of [[-1, pose.left], [1, pose.right]]) if (angle >= 1.6) arm(c, look, s, angle);
}

/** The box a painted child fits in: x, y, width, height. */
export const KID_BOX = [-112, -334, 224, 342];
