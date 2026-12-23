/**
 * @file The look of every region: the hills behind, the houses, the church,
 * the trees. The houses and the churches are built from the same parts, with
 * the proportions, the materials and the colours of the place.
 */

import { TAU } from '../core/math.js';
import { between, rngFor } from '../core/random.js';
import { ball, fade, mix, vertical } from './colour.js';
import { LIGHTS, paintHills, paintMeadow, paintSky, paintWillow } from './nature.js';
import { THINGS, draw } from './things.js';
import { paintChurch, paintHouse } from './village.js';

Object.assign(LIGHTS, {
  // a grey, quiet Friday
  cloudy: { sky: ['#9fb0bd', '#c6d0d4', '#e6e4da'], water: ['#c9d6da', '#8ea6b0', '#647f8c'], grass: ['#a9bd80', '#7fa062', '#587c4a'], hill: ['#a9b8b2', '#8fa695'], cloud: '#eef0ee', sun: '#f4f1e2' },
  night: { sky: ['#141a3c', '#26305e', '#4a4a78'], water: ['#4a5688', '#2c3766', '#1c2348'], grass: ['#3a5058', '#2c4149', '#1d2e38'], hill: ['#2c3560', '#273450'], cloud: '#3a4470', sun: '#f6eecb' },
  dawn: { sky: ['#8fb8e8', '#f6cfc0', '#ffe9b4'], water: ['#ffe2bc', '#b9b6cc', '#7f93bd'], grass: ['#c6d677', '#93bd58', '#639a45'], hill: ['#c4bfc8', '#adc59a'], cloud: '#fff1e8', sun: '#fff3b8' },
});

/**
 * @typedef {object} HouseStyle
 * @property {string} wall
 * @property {boolean} [logs]
 * @property {string} [base]      the painted belt at the foot
 * @property {string} roof
 * @property {'shingle' | 'tile'} [cover]
 * @property {number} rise        how tall the roof is
 * @property {boolean} [gable]    the narrow side looks at the street
 * @property {boolean} [porch]    wooden posts in front
 * @property {string} frame       doors and windows
 *
 * @typedef {object} ChurchStyle
 * @property {string} wall
 * @property {boolean} [logs]
 * @property {boolean} [painted]  painted outside, like the monasteries of Bucovina
 * @property {string} roof
 * @property {number} rise
 * @property {'spire' | 'onion' | 'cone'} top
 * @property {number} tower       its height
 *
 * @typedef {object} Land
 * @property {HouseStyle} house
 * @property {ChurchStyle} church
 * @property {[number, number]} hills   heights of the two rows of hills
 * @property {boolean} [mountains]
 * @property {'round' | 'blossom' | 'fir' | 'poplar'} tree
 */

/** @type {Record<string, Land>} */
export const LANDS = {
  dobrogea: { hills: [92, 46], tree: 'round', house: null, church: null },
  muntenia: {
    hills: [70, 40], tree: 'poplar',
    house: { wall: '#fdf6ea', base: '#3f7fb0', roof: '#a5673f', cover: 'shingle', rise: 92, porch: true, frame: '#3f7fb0' },
    church: { wall: '#fbf3e4', roof: '#7a8a96', rise: 46, top: 'cone', tower: 118 },
  },
  oltenia: {
    hills: [120, 70], tree: 'blossom',
    house: { wall: '#fbf4e8', base: '#8f3f2c', roof: '#7a5638', cover: 'shingle', rise: 104, porch: true, frame: '#7a4a2a' },
    church: { wall: '#fff8ec', roof: '#8a5a3c', rise: 58, top: 'cone', tower: 104 },
  },
  banat: {
    hills: [130, 84], tree: 'round',
    house: { wall: '#f6dca0', base: '#a8794a', roof: '#b5533a', cover: 'tile', rise: 118, gable: true, frame: '#5a7a4a' },
    church: { wall: '#f8e2ae', roof: '#a84f38', rise: 62, top: 'onion', tower: 168 },
  },
  crisana: {
    hills: [96, 60], tree: 'blossom',
    house: { wall: '#eaf0f2', base: '#5a86a8', roof: '#8a5a3a', cover: 'tile', rise: 112, porch: true, frame: '#8a3a34' },
    church: { wall: '#8d6240', logs: true, roof: '#5f4634', rise: 84, top: 'spire', tower: 190 },
  },
  maramures: {
    hills: [170, 110], mountains: true, tree: 'fir',
    house: { wall: '#9a6e46', logs: true, base: '#7a6a5c', roof: '#5f4a3a', cover: 'shingle', rise: 146, porch: true, frame: '#5a3a24' },
    church: { wall: '#8a5f3c', logs: true, roof: '#4f3c30', rise: 108, top: 'spire', tower: 270 },
  },
  bucovina: {
    hills: [150, 100], mountains: true, tree: 'fir',
    house: { wall: '#fdf8f0', base: '#4a7a5a', roof: '#6d5140', cover: 'shingle', rise: 122, frame: '#4a7a5a' },
    church: { wall: '#4a82b4', painted: true, roof: '#6a5244', rise: 78, top: 'cone', tower: 124 },
  },
  moldova: {
    hills: [104, 64], tree: 'blossom',
    house: { wall: '#fffaf2', base: '#3f6fa8', roof: '#a5563c', cover: 'tile', rise: 98, porch: true, frame: '#3f6fa8' },
    church: { wall: '#f6efe2', roof: '#5f6e64', rise: 66, top: 'cone', tower: 150 },
  },
  transilvania: {
    hills: [140, 92], mountains: true, tree: 'round',
    house: { wall: '#8fb6cc', base: '#5a7486', roof: '#b04f38', cover: 'tile', rise: 140, gable: true, frame: '#f6efe0' },
    church: { wall: '#f3ead8', roof: '#a5482f', rise: 92, top: 'spire', tower: 176 },
  },
};

/** Beams laid one over another. */
function beams(c, x, y, w, h, colour) {
  c.fillStyle = vertical(c, y, y + h, [mix(colour, '#ffffff', 0.12), colour]);
  c.fillRect(x, y, w, h);
  for (let i = 0; i * 17 < h; i++) {
    c.fillStyle = 'rgba(40,20,10,.34)';
    c.fillRect(x, y + i * 17 + 14, w, 3);
    c.fillStyle = 'rgba(255,230,180,.16)';
    c.fillRect(x, y + i * 17 + 1, w, 3);
  }
  for (const s of [0, 1]) {
    for (let i = 0; i * 17 < h; i++) {
      c.fillStyle = ball(c, x + s * w, y + i * 17 + 7, 9, mix(colour, '#ffe0b0', 0.5), mix(colour, '#2a1408', 0.2));
      c.beginPath();
      c.arc(x + s * w, y + i * 17 + 7, 7.5, 0, TAU);
      c.fill();
    }
  }
}

/** A roof with its rows of shingles or tiles, between two outlines. @param {string} d */
function roof(c, d, y0, y1, half, colour, cover, key) {
  const path = new Path2D(d);
  c.fillStyle = vertical(c, y0, y1, [mix(colour, '#ffffff', 0.24), colour, mix(colour, '#1c0c10', 0.24)]);
  c.fill(path);
  c.save();
  c.clip(path);
  const rng = rngFor('roof' + key);
  const step = cover === 'tile' ? 13 : 11;
  c.lineWidth = 2;
  for (let y = y0, row = 0; y < y1; y += step, row++) {
    c.strokeStyle = 'rgba(30,10,10,.26)';
    c.beginPath();
    for (let x = -half + (row % 2 ? 6 : 0); x < half; x += 12) {
      if (cover === 'tile') c.arc(x + 6, y, 6, 0, Math.PI);
      else {
        c.moveTo(x, y);
        c.lineTo(x, y + step);
        c.lineTo(x + 12, y + step);
      }
    }
    c.stroke();
    for (let i = 0; i < half / 26; i++) {
      c.fillStyle = rng() < 0.5 ? 'rgba(255,230,200,.14)' : 'rgba(30,10,10,.12)';
      c.fillRect(-half + Math.floor(rng() * half / 6) * 12, y, 12, step);
    }
  }
  c.restore();
}

function pane(c, x, y, w, h, frame) {
  c.fillStyle = frame;
  c.fillRect(x - w / 2 - 6, y - 6, w + 12, h + 12);
  c.fillStyle = vertical(c, y, y + h, ['#8fc0dc', '#e8f3f2']);
  c.fillRect(x - w / 2, y, w, h);
  c.fillStyle = 'rgba(255,255,255,.85)';
  c.beginPath();
  c.moveTo(x - w / 2, y);
  c.quadraticCurveTo(x - w * 0.1, y + h * 0.3, x - w / 2, y + h * 0.8);
  c.moveTo(x + w / 2, y);
  c.quadraticCurveTo(x + w * 0.1, y + h * 0.3, x + w / 2, y + h * 0.8);
  c.fill();
  c.fillStyle = frame;
  c.fillRect(x - 2, y, 4, h);
  c.fillRect(x - w / 2, y + h * 0.42, w, 4);
  // flowers in the window
  c.fillStyle = '#7a4a2a';
  c.fillRect(x - w / 2 - 3, y + h + 4, w + 6, 8);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#e4607a' : '#d2303a';
    c.beginPath();
    c.arc(x - w * 0.4 + i * w * 0.2, y + h + 1, 5, 0, TAU);
    c.fill();
  }
}

/** The house of a region, about 300 wide, feet on (0, 0). */
export function paintHome(c, region, key = 'a') {
  const s = LANDS[region].house;
  if (!s) {
    paintHouse(c, key);
    return;
  }
  const half = s.gable ? 104 : 142;
  const top = -118;
  c.fillStyle = 'rgba(40,70,40,.2)';
  c.beginPath();
  c.ellipse(8, 2, half * 1.2, 13, 0, 0, TAU);
  c.fill();
  if (s.logs) beams(c, -half, top, half * 2, 118, s.wall);
  else {
    c.fillStyle = vertical(c, top, 0, [mix(s.wall, '#ffffff', 0.4), s.wall, mix(s.wall, '#6a4a4a', 0.16)]);
    c.fillRect(-half, top, half * 2, 118);
  }
  c.fillStyle = s.base;
  c.fillRect(-half - (s.logs ? 5 : 0), -17, half * 2 + (s.logs ? 10 : 0), 17);
  const door = s.gable ? 62 : 0;
  draw(c, `M${door - 23} 0V-92H${door + 23}V0Z`, vertical(c, -92, 0, [mix(s.frame, '#ffffff', 0.15), mix(s.frame, '#1c0c10', 0.3)]));
  draw(c, `M${door - 15} -84H${door + 15}V-52H${door - 15}ZM${door - 15} -44H${door + 15}V-8H${door - 15}Z`, null, 'rgba(255,240,210,.45)', 2.5);
  for (const x of s.gable ? [-62, -8] : [-88, 88]) pane(c, x, -86, s.gable ? 30 : 38, 42, s.frame);
  // the chimney
  c.fillStyle = '#efe2d0';
  c.fillRect(half * 0.36, top - s.rise * 0.86, 26, s.rise * 0.6);
  c.fillStyle = '#9a5a44';
  c.fillRect(half * 0.36 - 4, top - s.rise * 0.86 - 7, 34, 9);
  const e = half + 24;
  if (s.gable) {
    // the triangle of the wall, then the two slopes over it
    draw(c, `M${-half} ${top}L0 ${top - s.rise}L${half} ${top}Z`, vertical(c, top - s.rise, top, [mix(s.wall, '#ffffff', 0.3), s.wall]));
    draw(c, `M0 ${top - s.rise * 0.62}V${top - s.rise * 0.28}M-12 ${top - s.rise * 0.42}H12`, null, s.frame, 5);
    for (const d of [-1, 1]) roof(c, `M0 ${top - s.rise - 16}L${d * e} ${top + 8}L${d * (e - 26)} ${top + 12}L0 ${top - s.rise + 16}Z`, top - s.rise - 16, top + 12, e, s.roof, s.cover, key);
  } else {
    roof(c, `M${-e} ${top + 10}Q${-half * 0.86} ${top - s.rise * 0.5} ${-half * 0.62} ${top - s.rise}H${half * 0.62}Q${half * 0.86} ${top - s.rise * 0.5} ${e} ${top + 10}Q0 ${top + 17} ${-e} ${top + 10}Z`, top - s.rise, top + 14, e, s.roof, s.cover, key);
  }
  if (s.porch) {
    const wood = s.logs ? mix(s.wall, '#2a1408', 0.25) : '#8a5a34';
    for (const x of [-half + 6, -half * 0.36, half * 0.36, half - 6]) {
      c.fillStyle = vertical(c, top, 0, [mix(wood, '#ffffff', 0.25), wood]);
      c.fillRect(x - 5, top + 8, 10, 110);
      draw(c, `M${x - 17} ${top + 10}Q${x - 6} ${top + 14} ${x - 5} ${top + 30}H${x + 5}Q${x + 6} ${top + 14} ${x + 17} ${top + 10}Z`, wood);
    }
    for (const d of [-1, 1]) {
      for (let x = half * 0.36 + 10; x < half - 10; x += 11) {
        c.fillStyle = wood;
        c.fillRect(d * x - 2, -40, 4, 28);
      }
      c.fillRect(d > 0 ? half * 0.36 : -half, -44, half * 0.64, 6);
    }
  }
}

function cross(c, x, y, k = 1) {
  draw(c, `M${x} ${y}V${y - 34 * k}M${x - 10 * k} ${y - 22 * k}H${x + 10 * k}M${x - 6 * k} ${y - 29 * k}H${x + 6 * k}`, null, '#e3ab35', 5 * k);
}

/** The church of a region, about 300 wide, feet on (0, 0). The belfry is on the left. */
export function paintParish(c, region) {
  const s = LANDS[region].church;
  if (!s) {
    paintChurch(c);
    return;
  }
  c.fillStyle = 'rgba(40,60,40,.22)';
  c.beginPath();
  c.ellipse(6, 2, 176, 15, 0, 0, TAU);
  c.fill();
  const wall = (x, y, w, h) => {
    if (s.logs) beams(c, x, y, w, h, s.wall);
    else {
      c.fillStyle = vertical(c, y, y + h, [mix(s.wall, '#ffffff', 0.45), s.wall, mix(s.wall, '#5a4048', 0.2)]);
      c.fillRect(x, y, w, h);
    }
  };
  wall(-66, -132, 206, 132);
  if (s.painted) {
    // rows of small saints on a blue ground
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 8; i++) {
        const x = -48 + i * 24;
        const y = -112 + row * 56;
        draw(c, `M${x - 9} ${y + 44}V${y + 6}Q${x} ${y - 8} ${x + 9} ${y + 6}V${y + 44}Z`, row ? '#2f5f8a' : '#3a6f9c');
        c.fillStyle = '#f3c860';
        c.beginPath();
        c.arc(x, y + 9, 6, 0, TAU);
        c.fill();
        draw(c, `M${x - 6} ${y + 42}Q${x} ${y + 6} ${x + 6} ${y + 42}Z`, ['#a8323c', '#d9a03a', '#f0e2c4', '#5f8a4a'][(i + row) % 4]);
      }
      draw(c, `M-66 ${-62 + row * 54}H140`, null, '#e5b04a', 3);
    }
  }
  roof(c, `M-92 -124Q-60 ${-136 - s.rise * 0.5} -44 ${-132 - s.rise}H112Q134 ${-136 - s.rise * 0.5} 166 -124Q40 -114 -92 -124Z`, -132 - s.rise, -118, 170, s.roof, 'shingle', region);
  cross(c, 104, -130 - s.rise, 0.9);
  // the belfry
  const h = s.tower;
  const y = -132 - h * 0.62;
  wall(-122, y, 74, -y);
  c.fillStyle = '#3a4658';
  for (const x of s.logs ? [-104, -85, -66] : [-85]) {
    const w = s.logs ? 7 : 17;
    c.beginPath();
    c.moveTo(x - w, y + 52);
    c.lineTo(x - w, y + 26);
    c.arc(x, y + 26, w, Math.PI, 0);
    c.lineTo(x + w, y + 52);
    c.fill();
  }
  draw(c, `M-98 ${y + 48}Q-93 ${y + 42} -93 ${y + 34}Q-85 ${y + 22} -77 ${y + 34}Q-77 ${y + 42} -72 ${y + 48}Z`, '#e0a83a');
  draw(c, `M-128 ${y + 62}H-42`, null, mix(s.roof, '#ffffff', 0.12), 7);
  const tip = y - h * (s.top === 'spire' ? 0.86 : s.top === 'onion' ? 0.5 : 0.46);
  if (s.top === 'onion') {
    c.fillStyle = vertical(c, tip, y, [mix(s.roof, '#ffffff', 0.35), s.roof, mix(s.roof, '#1c0c10', 0.2)]);
    c.fill(new Path2D(`M-130 ${y + 6}Q-104 ${y - 8} -112 ${y - 30}Q-116 ${y - 54} -85 ${tip}Q-54 ${y - 54} -58 ${y - 30}Q-66 ${y - 8} -40 ${y + 6}Z`));
  } else {
    const bend = s.top === 'spire' ? 13 : 30;
    roof(c, `M-138 ${y + 8}Q${-85 - bend} ${y - 12} -85 ${tip}Q${-85 + bend} ${y - 12} -32 ${y + 8}Z`, tip, y + 8, 150, s.roof, 'shingle', region + 't');
  }
  cross(c, -85, tip + 3);
  // the door and the windows
  const frame = s.logs ? '#3f2a1a' : '#8a5a34';
  draw(c, 'M-107 0V-52Q-107 -74 -85 -74Q-63 -74 -63 -52V0Z', vertical(c, -74, 0, ['#8c5a38', '#4f2e1c']), '#d9a54a', 4);
  if (!s.painted) {
    for (const x of [-22, 36, 94]) {
      draw(c, `M${x - 12} -36V-78Q${x - 12} -90 ${x} -90Q${x + 12} -90 ${x + 12} -78V-36Z`, vertical(c, -90, -36, ['#5a7f9c', '#ffe2a0']), frame, 4);
    }
  }
}

/** A tree of the region, `h` tall, the foot on (x, y). */
export function paintTree(c, kind, x, y, h, key) {
  const rng = rngFor('tree' + key);
  c.save();
  c.translate(x, y);
  c.scale(h / 300, h / 300);
  c.fillStyle = 'rgba(40,70,40,.2)';
  c.beginPath();
  c.ellipse(0, 0, kind === 'poplar' ? 60 : 96, 13, 0, 0, TAU);
  c.fill();
  if (kind === 'fir') {
    c.fillStyle = '#6a4a34';
    c.fillRect(-10, -46, 20, 46);
    for (let i = 0; i < 6; i++) {
      const yy = -28 - i * 42;
      const w = 92 - i * 14;
      draw(c, `M${-w} ${yy}Q${-w * 0.6} ${yy - 8} ${-w * 0.5} ${yy + 6}Q${-w * 0.2} ${yy - 4} 0 ${yy + 10}Q${w * 0.2} ${yy - 4} ${w * 0.5} ${yy + 6}Q${w * 0.6} ${yy - 8} ${w} ${yy}Q${w * 0.3} ${yy - 34} 0 ${yy - 72}Q${-w * 0.3} ${yy - 34} ${-w} ${yy}Z`,
        vertical(c, yy - 72, yy + 8, ['#6fa070', '#3f7850', '#28563c']));
    }
  } else {
    draw(c, 'M-13 0Q-6 -60 -12 -130L-46 -180M12 0Q4 -70 6 -130L44 -186M0 -110V-190', '#7a5638', '#7a5638', 13);
    draw(c, 'M-13 0Q-4 -70 -10 -140H8Q2 -70 13 0Z', vertical(c, -140, 0, ['#8a6444', '#5f4230']));
    const [light, mid, dark] = kind === 'blossom' ? ['#ffffff', '#fbdce6', '#dfa9c0'] : ['#cbe58a', '#8cbf55', '#4f8a3f'];
    const n = kind === 'poplar' ? 26 : 34;
    for (let i = 0; i < n; i++) {
      const a = rng() * TAU;
      const u = Math.sqrt(rng());
      const px = Math.cos(a) * u * (kind === 'poplar' ? 34 : 92);
      const py = (kind === 'poplar' ? -172 : -198) + Math.sin(a) * u * (kind === 'poplar' ? 118 : 74);
      const r = between(rng, 26, 42) * (kind === 'poplar' ? 0.8 : 1);
      c.fillStyle = ball(c, px, py, r, mix(mid, light, i / n), mix(dark, mid, i / n));
      c.beginPath();
      c.arc(px, py, r, 0, TAU);
      c.fill();
    }
    if (kind === 'blossom') {
      for (let i = 0; i < 70; i++) {
        const a = rng() * TAU;
        const u = Math.sqrt(rng());
        c.fillStyle = ['#ffffff', '#ffc9da', '#a8d06a'][i % 3];
        c.beginPath();
        c.arc(Math.cos(a) * u * 112, -198 + Math.sin(a) * u * 92, between(rng, 4, 7.5), 0, TAU);
        c.fill();
      }
    }
  }
  c.restore();
}

/** Mountains far away. */
function paintMountains(c, v, base, height, colour, key) {
  const rng = rngFor(key);
  const w = v.right - v.left;
  for (let i = 0; i < 6; i++) {
    const x = v.left + w * (i + between(rng, -0.2, 0.2)) / 5;
    const h = height * between(rng, 0.7, 1.15);
    const half = h * between(rng, 1.3, 1.8);
    c.fillStyle = vertical(c, base - h, base, [mix(colour, '#ffffff', 0.32), mix(colour, '#ffffff', 0.08)]);
    c.beginPath();
    c.moveTo(x - half, base + 2);
    c.quadraticCurveTo(x - half * 0.3, base - h * 0.5, x, base - h);
    c.quadraticCurveTo(x + half * 0.34, base - h * 0.55, x + half, base + 2);
    c.fill();
  }
}

/**
 * The wide view of a region: sky, mountains, hills with trees, grass.
 * @param {CanvasRenderingContext2D} c
 * @param {{left: number, right: number, top: number, bottom: number}} v
 * @param {{region: string, horizon: number, light?: typeof LIGHTS.day, sunX?: number, sunY?: number, far?: boolean, flowers?: number}} o  far: with a small village on the hills
 */
export function paintLand(c, v, o) {
  const light = o.light || LIGHTS.day;
  const land = LANDS[o.region];
  const { horizon } = o;
  const w = v.right - v.left;
  paintSky(c, v, horizon, light, o);
  if (land.mountains) paintMountains(c, v, horizon + 6, land.hills[0] * 1.35, mix(light.hill[0], '#6f86b4', 0.45), o.region);
  paintHills(c, v, horizon + 24, land.hills[0], light.hill[0], o.region);
  if (o.far) {
    // the next village, far away
    for (const [t, k] of [[0.18, 0.17], [0.23, 0.15], [0.86, 0.16]]) {
      c.save();
      c.translate(v.left + w * t, horizon - land.hills[0] * 0.42);
      c.scale(k, k);
      paintHome(c, o.region, 'far' + t);
      c.restore();
    }
  }
  paintHills(c, v, horizon + 24, land.hills[1], light.hill[1], o.region + '2');
  const n = Math.round(w / 95);
  for (let i = 0; i < n; i++) {
    const t = ((i * 0.618 + 0.09) % 1);
    c.globalAlpha = light === LIGHTS.night ? 0.35 : 0.9;
    paintTree(c, land.tree, v.left + w * t, horizon + 6 + (i % 3) * 4, 62 + (i % 4) * 13, o.region + i);
    c.globalAlpha = 1;
  }
  c.fillStyle = vertical(c, horizon, v.bottom, light.grass);
  c.beginPath();
  c.moveTo(v.left - 5, v.bottom + 5);
  for (let x = v.left - 5; x <= v.right + 20; x += 18) c.lineTo(x, horizon + 12 + Math.sin(x / 150) * 6 + Math.sin(x / 61) * 2);
  c.lineTo(v.right + 20, v.bottom + 5);
  c.fill();
  if (o.flowers !== 0) paintMeadow(c, { x0: v.left, y0: horizon + 26, x1: v.right, y1: v.bottom }, Math.round(w * (v.bottom - horizon) / 5400 * (o.flowers || (light === LIGHTS.night ? 0.3 : 1))), light, o.region);
}

/** The stars of a night sky. */
export function paintStars(c, v, horizon, n = 90) {
  const rng = rngFor('stars');
  for (let i = 0; i < n; i++) {
    c.fillStyle = fade(rng() < 0.3 ? '#ffe9a8' : '#ffffff', between(rng, 0.4, 1));
    c.beginPath();
    c.arc(v.left + rng() * (v.right - v.left), v.top + rng() * (horizon - v.top) * 0.86, between(rng, 1.2, 3), 0, TAU);
    c.fill();
  }
}

/** A tree of the region, or a willow where it belongs. */
export function plant(c, region, x, y, h, key) {
  if (region === 'dobrogea') paintWillow(c, x, y, h, key);
  else paintTree(c, LANDS[region].tree, x, y, h, key);
}

/** A window with an orchard in bloom behind it, its middle at (x, y). */
export function paintWindow(c, x, y, w, h, night = false) {
  draw(c, `M${x - w / 2 - 15} ${y - h / 2 - 15}H${x + w / 2 + 15}V${y + h / 2 + 15}H${x - w / 2 - 15}Z`, '#8a5a34');
  c.fillStyle = vertical(c, y - h / 2, y + h / 2, night ? ['#1c2350', '#3a4580', '#4a5a6e'] : ['#9bd2ef', '#e6f4ee', '#a9d47c']);
  c.fillRect(x - w / 2, y - h / 2, w, h);
  const rng = rngFor('garden' + Math.round(w));
  for (let i = 0; i < 26; i++) {
    c.fillStyle = night ? '#ffe9a8' : ['#ffffff', '#ffd3e0', '#ffc0d2'][i % 3];
    c.beginPath();
    c.arc(x - w / 2 + 12 + rng() * (w - 24), y - h * (night ? 0.45 : 0.12) + rng() * h * 0.5, night ? 2 : 5 + rng() * 8, 0, TAU);
    c.fill();
  }
  draw(c, `M${x} ${y - h / 2}V${y + h / 2}M${x - w / 2} ${y - h * 0.1}H${x + w / 2}`, null, '#8a5a34', 10);
  // curtains sewn by hand
  for (const s of [-1, 1]) draw(c, `M${x} ${y - h / 2 - 8}Q${x + s * w * 0.2} ${y - h * 0.1} ${x + s * (w / 2 + 12)} ${y + h * 0.3}V${y - h / 2 - 8}Z`, 'rgba(255,255,255,.86)', '#c9303c', 3);
}

/** Small things in their places: [name, x, y, size]. @param {Array<[string, number, number, number]>} list */
export function furnish(c, list) {
  for (const [name, x, y, k] of list) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    THINGS[name](c);
    c.restore();
  }
}

/**
 * The room of a village house: a lime-washed wall with beams, a woven band
 * along it, a floor. `floor`: where the wall ends.
 * @param {{wall?: string, weave?: boolean}} [o]
 */
export function paintRoom(c, v, floor, o = {}) {
  const wall = o.wall || '#f3e6d0';
  c.fillStyle = vertical(c, v.top, floor, [mix(wall, '#6a4a5a', 0.12), wall, mix(wall, '#ffffff', 0.3)]);
  c.fillRect(v.left, v.top, v.right - v.left, floor - v.top + 4);
  c.fillStyle = vertical(c, floor, v.bottom, ['#b98658', '#8f6040']);
  c.fillRect(v.left, floor, v.right - v.left, v.bottom - floor + 5);
  // the ends of the beams under the ceiling
  c.fillStyle = '#7a5232';
  c.fillRect(v.left, v.top, v.right - v.left, 34);
  for (let x = Math.floor(v.left / 190) * 190 + 60; x < v.right; x += 190) {
    c.fillStyle = vertical(c, v.top, v.top + 62, ['#6e4526', '#9a6a3c']);
    c.fillRect(x - 21, v.top, 42, 62);
  }
  c.strokeStyle = 'rgba(70,36,16,.35)';
  c.lineWidth = 3;
  for (let i = 1; i < 9; i++) {
    const y = floor + (v.bottom - floor) * (i / 9) ** 1.5;
    c.beginPath();
    c.moveTo(v.left, y);
    c.lineTo(v.right, y);
    c.stroke();
  }
  if (o.weave !== false) {
    // the long carpet that keeps the wall warm
    c.fillStyle = vertical(c, floor - 112, floor - 12, ['#a8323c', '#8b2430']);
    c.fillRect(v.left, floor - 112, v.right - v.left, 100);
    for (const [y, h, colour] of [[-108, 5, '#f0c04a'], [-98, 4, '#23355c'], [-30, 4, '#23355c'], [-22, 5, '#f0c04a']]) {
      c.fillStyle = colour;
      c.fillRect(v.left, floor + y, v.right - v.left, h);
    }
    for (let x = Math.floor(v.left / 84) * 84, i = 0; x < v.right + 84; x += 84, i++) {
      draw(c, `M${x - 32} ${floor - 61}L${x} ${floor - 90}L${x + 32} ${floor - 61}L${x} ${floor - 32}Z`, ['#23355c', '#5f8a4a', '#c9702c'][((i % 3) + 3) % 3], '#fff3dc', 4);
      draw(c, `M${x - 11} ${floor - 61}L${x} ${floor - 71}L${x + 11} ${floor - 61}L${x} ${floor - 51}Z`, '#f0c04a');
      draw(c, `M${x + 42} ${floor - 72}L${x + 49} ${floor - 61}L${x + 42} ${floor - 50}L${x + 35} ${floor - 61}Z`, '#fff3dc');
    }
  }
  c.fillStyle = '#8a5a34';
  c.fillRect(v.left, floor - 12, v.right - v.left, 14);
  c.fillStyle = 'rgba(255,230,190,.35)';
  c.fillRect(v.left, floor - 12, v.right - v.left, 4);
}

/** A strong table seen from the front; its top is at y, from x0 to x1. */
export function paintTable(c, x0, x1, y, drop, cloth = false) {
  for (const x of [x0 + 34, x1 - 34]) {
    c.fillStyle = vertical(c, y, y + drop, ['#8a5a34', '#5f3a20']);
    c.fillRect(x - 14, y + 20, 28, drop - 20);
  }
  c.fillStyle = vertical(c, y - 16, y + 30, ['#d0a066', '#a8733f', '#7a4e2a']);
  c.fillRect(x0, y - 14, x1 - x0, 38);
  if (!cloth) return;
  c.fillStyle = vertical(c, y - 18, y + 66, ['#fffdf6', '#f0e4d0']);
  c.fillRect(x0 + 16, y - 17, x1 - x0 - 32, 82);
  for (let x = x0 + 32; x < x1 - 26; x += 24) draw(c, `M${x - 8} ${y + 44}L${x} ${y + 36}L${x + 8} ${y + 44}L${x} ${y + 52}Z`, '#c42b3a');
  draw(c, `M${x0 + 20} ${y + 30}H${x1 - 20}M${x0 + 20} ${y + 58}H${x1 - 20}`, null, '#23355c', 3);
}
