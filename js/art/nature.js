/**
 * @file Sky, water, grass, trees and reeds. Everything grows upwards from
 * (x, y); `h` is its height. All of it is painted once.
 */

import { TAU } from '../core/math.js';
import { between, rngFor } from '../core/random.js';
import { ball, fade, mix, vertical } from './colour.js';
import { paintBlossom } from './kids.js';

/** The light of the day: colours shared by the whole picture. */
export const LIGHTS = {
  day: { sky: ['#8ecdf0', '#c9e9f5', '#fff2d8'], water: ['#bfe4ea', '#6fbccd', '#3f8fae'], grass: ['#b9d873', '#8cbf55', '#5f9a43'], hill: ['#b7d3b4', '#a4cc93'], cloud: '#ffffff', sun: '#fff6c8' },
  evening: { sky: ['#7f8fd0', '#f0b6a8', '#ffe0a6'], water: ['#ffd9ae', '#c99aa8', '#6a78ab'], grass: ['#c9c46a', '#8fa653', '#5c8048'], hill: ['#b9a8bf', '#a3a88f'], cloud: '#ffe7dc', sun: '#ffe9a8' },
};

/**
 * The sky with soft clouds, from the top of the view down to the horizon.
 * @param {CanvasRenderingContext2D} c
 * @param {{left: number, right: number, top: number}} v
 * @param {number} horizon
 * @param {typeof LIGHTS.day} light
 * @param {{sunX?: number, sunY?: number}} [o]
 */
export function paintSky(c, v, horizon, light, o = {}) {
  c.fillStyle = vertical(c, v.top, horizon, light.sky);
  c.fillRect(v.left, v.top, v.right - v.left, horizon - v.top + 4);
  const w = v.right - v.left;
  const h = horizon - v.top;
  const sx = v.left + w * (o.sunX === undefined ? 0.8 : o.sunX);
  const sy = v.top + h * (o.sunY === undefined ? 0.36 : o.sunY);
  const g = c.createRadialGradient(sx, sy, 10, sx, sy, 330);
  g.addColorStop(0, fade(light.sun, 1));
  g.addColorStop(0.14, fade(light.sun, 0.95));
  g.addColorStop(0.17, fade(light.sun, 0.45));
  g.addColorStop(1, fade(light.sun, 0));
  c.fillStyle = g;
  c.fillRect(sx - 330, sy - 330, 660, Math.min(660, horizon - sy + 330));
  const rng = rngFor('clouds');
  const n = Math.round(3 + w * h / 330000);
  for (let i = 0; i < n; i++) {
    cloud(c, v.left + w * ((i * 0.37 + 0.12) % 1), v.top + h * (0.12 + 0.6 * ((i * 0.61) % 1)), between(rng, 60, 125), light.cloud, rng);
  }
}

function cloud(c, x, y, r, colour, rng) {
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < 7; i++) {
      const u = i / 6 - 0.5;
      const size = r * (0.62 - Math.abs(u) * 0.75) * between(rng, 0.85, 1.1);
      const cx = x + u * r * 2.5;
      const cy = y - size * 0.35 + pass * -4;
      const g = c.createRadialGradient(cx, cy - size * 0.3, size * 0.1, cx, cy, size);
      g.addColorStop(0, fade(colour, 0.95));
      g.addColorStop(0.65, fade(colour, 0.6));
      g.addColorStop(1, fade(colour, 0));
      c.fillStyle = g;
      c.fillRect(cx - size, cy - size, size * 2, size * 1.7);
    }
  }
}

/**
 * A band of rolling hills.
 * @param {CanvasRenderingContext2D} c
 * @param {{left: number, right: number}} v
 * @param {number} base     where the band ends
 * @param {number} height
 * @param {string} colour
 * @param {string} key      the seed
 */
export function paintHills(c, v, base, height, colour, key) {
  const rng = rngFor(key);
  const a = between(rng, 0, 6);
  const b = between(rng, 0, 6);
  c.fillStyle = vertical(c, base - height, base, [mix(colour, '#ffffff', 0.25), colour]);
  c.beginPath();
  c.moveTo(v.left - 5, base + 2);
  for (let x = v.left - 5; x <= v.right + 20; x += 20) {
    c.lineTo(x, base - height * (0.55 + 0.27 * Math.sin(x / 260 + a) + 0.18 * Math.sin(x / 117 + b)));
  }
  c.lineTo(v.right + 20, base + 2);
  c.fill();
}

/**
 * Water with long, calm ripples, finer towards the horizon.
 * @param {CanvasRenderingContext2D} c
 * @param {{left: number, right: number}} v
 * @param {number} y0
 * @param {number} y1
 * @param {typeof LIGHTS.day} light
 * @param {boolean} [flat]  seen from above: the ripples are the same size everywhere
 */
export function paintWater(c, v, y0, y1, light, flat = false) {
  c.fillStyle = vertical(c, y0, y1, flat ? [mix(light.water[0], light.water[1], 0.5), light.water[1], mix(light.water[1], light.water[2], 0.6)] : light.water);
  c.fillRect(v.left, y0, v.right - v.left, y1 - y0);
  const rng = rngFor('water');
  const w = v.right - v.left;
  const n = Math.round(w * (y1 - y0) / 5200);
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const u = rng();
    const y = y0 + 4 + (y1 - y0 - 8) * (flat ? u : u * u);
    const k = flat ? 0.8 : 0.25 + 0.9 * (y - y0) / (y1 - y0);
    const x = v.left + rng() * w;
    const len = between(rng, 22, 80) * k;
    c.strokeStyle = i % 3 ? `rgba(255,255,255,${between(rng, 0.14, 0.4)})` : fade(light.water[2], 0.3);
    c.lineWidth = 3.6 * k;
    c.beginPath();
    c.moveTo(x - len, y);
    c.quadraticCurveTo(x - len / 2, y - 4 * k, x, y);
    c.quadraticCurveTo(x + len / 2, y + 4 * k, x + len, y);
    c.stroke();
  }
}

/** A tuft of grass. */
export function paintTuft(c, x, y, h, colour) {
  c.strokeStyle = colour;
  c.lineWidth = Math.max(1.6, h * 0.11);
  c.lineCap = 'round';
  c.beginPath();
  for (let i = -2; i <= 2; i++) {
    c.moveTo(x + i * h * 0.12, y);
    c.quadraticCurveTo(x + i * h * 0.16, y - h * 0.6, x + i * h * 0.36, y - h * (1 - Math.abs(i) * 0.18));
  }
  c.stroke();
}

/**
 * Tufts and little flowers over a meadow, bigger towards the front.
 * @param {CanvasRenderingContext2D} c
 * @param {{x0: number, y0: number, x1: number, y1: number}} box
 * @param {number} n
 * @param {typeof LIGHTS.day} light
 * @param {string} key
 * @param {(x: number, y: number) => boolean} [allowed]
 */
export function paintMeadow(c, box, n, light, key, allowed = () => true) {
  const rng = rngFor(key);
  const spots = [];
  for (let i = 0; i < n; i++) spots.push([box.x0 + rng() * (box.x1 - box.x0), box.y0 + rng() * (box.y1 - box.y0), rng(), rng()]);
  spots.sort((p, q) => p[1] - q[1]);
  for (const [x, y, a, b] of spots) {
    if (!allowed(x, y)) continue;
    const k = 0.55 + 0.6 * (y - box.y0) / Math.max(1, box.y1 - box.y0);
    if (a < 0.62) {
      paintTuft(c, x, y, (15 + b * 15) * k, b < 0.5 ? fade(light.grass[2], 0.75) : fade(mix(light.grass[0], '#ffffff', 0.15), 0.9));
    } else {
      const colour = ['#ffffff', '#ffffff', '#ffd84a', '#ef5a4e', '#a98be0'][Math.floor(b * 5)];
      c.strokeStyle = fade(light.grass[2], 0.9);
      c.lineWidth = 2.2 * k;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y - 13 * k);
      c.stroke();
      paintBlossom(c, x, y - 15 * k, 9 * k, colour, colour === '#ffd84a' ? '#e08a1e' : '#f6b51e');
    }
  }
}

/**
 * A thicket of reeds with brown cattails.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {string} key
 */
export function paintReeds(c, x, y, w, h, key) {
  const rng = rngFor('reeds' + key);
  const n = Math.max(6, Math.round(w / 6));
  c.fillStyle = 'rgba(28,80,86,.28)';
  c.beginPath();
  c.ellipse(x, y, w * 0.56, Math.max(7, w * 0.13), 0, 0, TAU);
  c.fill();
  c.lineCap = 'round';
  for (let row = 0; row < 3; row++) {
    const dark = 0.34 - row * 0.17;
    for (let i = 0; i < n; i++) {
      const u = (i + rng()) / n * 2 - 1;
      const px = x + u * w * 0.5;
      const py = y + (row - 1) * w * 0.05 * Math.sqrt(1 - u * u) + 2;
      const tall = h * between(rng, 0.62, 1) * (1 - 0.3 * u * u);
      const lean = u * 16 + between(rng, -9, 9);
      const green = mix(['#a3b84e', '#86a845', '#c4bd62'][Math.floor(rng() * 3)], '#274f3a', dark);
      c.strokeStyle = green;
      c.lineWidth = Math.max(2.2, h * 0.026);
      c.beginPath();
      c.moveTo(px, py);
      c.quadraticCurveTo(px + lean * 0.2, py - tall * 0.6, px + lean, py - tall);
      c.stroke();
      if (rng() < 0.6) {
        // a long leaf that bends over
        const side = rng() < 0.5 ? -1 : 1;
        c.lineWidth = Math.max(1.8, h * 0.02);
        c.beginPath();
        c.moveTo(px + lean * 0.15, py - tall * 0.35);
        c.quadraticCurveTo(px + lean * 0.4 + side * 10, py - tall * 0.75, px + lean * 0.4 + side * h * 0.2, py - tall * 0.62);
        c.stroke();
      }
      if (rng() < 0.3) {
        c.strokeStyle = mix('#8a5a34', '#3c2418', dark);
        c.lineWidth = Math.max(4.5, h * 0.062);
        c.beginPath();
        c.moveTo(px + lean * 0.8, py - tall * 0.86);
        c.lineTo(px + lean * 0.98, py - tall * 1.02);
        c.stroke();
      }
    }
  }
}

/**
 * A weeping willow in its first leaves.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} h
 * @param {string} key
 */
export function paintWillow(c, x, y, h, key) {
  const rng = rngFor('willow' + key);
  const lean = between(rng, -0.08, 0.08) * h;
  c.fillStyle = 'rgba(30,70,40,.22)';
  c.beginPath();
  c.ellipse(x, y, h * 0.34, h * 0.055, 0, 0, TAU);
  c.fill();
  // the trunk
  c.fillStyle = vertical(c, y - h * 0.6, y, ['#9a7a58', '#6d4e38']);
  c.beginPath();
  c.moveTo(x - h * 0.075, y);
  c.quadraticCurveTo(x - h * 0.03, y - h * 0.2, x + lean - h * 0.05, y - h * 0.62);
  c.lineTo(x + lean + h * 0.045, y - h * 0.62);
  c.quadraticCurveTo(x + h * 0.035, y - h * 0.2, x + h * 0.08, y);
  c.quadraticCurveTo(x, y - h * 0.03, x - h * 0.075, y);
  c.fill();
  const cx = x + lean;
  const cy = y - h * 0.7;
  // hanging branches, the dark ones behind
  c.lineCap = 'round';
  for (let pass = 0; pass < 3; pass++) {
    const colours = [['#5f8f45', '#6d9c4c'], ['#86b553', '#94c05a'], ['#b5d873', '#cbe58c']][pass];
    if (pass < 2) {
      // the crown, made of many soft tufts
      for (let i = 0; i < 26; i++) {
        const t = Math.PI * (1.02 + 0.96 * i / 25);
        const d = between(rng, 0.35, 1);
        const px = cx + Math.cos(t) * h * 0.27 * d;
        const py = cy + Math.sin(t) * h * 0.2 * d + pass * h * 0.02;
        const r = h * between(rng, 0.06, 0.1);
        c.fillStyle = ball(c, px, py, r, colours[1], colours[0]);
        c.beginPath();
        c.arc(px, py, r, 0, TAU);
        c.fill();
      }
    }
    const n = 26;
    for (let i = 0; i < n; i++) {
      const u = (i + rng() * 0.8) / n * 2 - 1;
      const top = cy - Math.sqrt(1 - u * u) * h * 0.2;
      const x0 = cx + u * h * 0.25;
      const x1 = cx + u * h * between(rng, 0.4, 0.5);
      const y1 = y - h * between(rng, 0.12, 0.42) - (1 - Math.abs(u)) * h * 0.08;
      c.strokeStyle = colours[i & 1];
      c.lineWidth = Math.max(2, h * 0.013);
      c.beginPath();
      c.moveTo(x0, top + h * 0.05);
      c.quadraticCurveTo(x1, top, x1, y1);
      c.stroke();
      // leaves along it
      const steps = 6;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const m = 1 - t;
        const lx = m * m * x0 + 2 * m * t * x1 + t * t * x1;
        const ly = m * m * (top + h * 0.05) + 2 * m * t * top + t * t * y1;
        c.fillStyle = colours[(i + s) & 1];
        c.beginPath();
        c.ellipse(lx + (s & 1 ? 1 : -1) * h * 0.012, ly, h * 0.008, h * 0.027, s & 1 ? -0.4 : 0.4, 0, TAU);
        c.fill();
      }
    }
  }
}

/**
 * A willow branch with catkins, as taken to church at Florii; it lies along
 * the x axis from (0, 0).
 * @param {CanvasRenderingContext2D} c
 * @param {number} length
 */
export function paintBranch(c, length) {
  c.lineCap = 'round';
  c.strokeStyle = '#8a5b34';
  c.lineWidth = length * 0.045;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(length * 0.5, -length * 0.12, length, 0);
  c.stroke();
  for (let i = 1; i < 7; i++) {
    const t = i / 7;
    const x = length * t;
    const y = -length * 0.24 * t * (1 - t);
    const s = i & 1 ? -1 : 1;
    c.save();
    c.translate(x, y);
    c.rotate(s * 0.75);
    c.fillStyle = '#8fc255';
    c.beginPath();
    c.ellipse(length * 0.1, 0, length * 0.1, length * 0.032, 0, 0, TAU);
    c.fill();
    c.restore();
    c.fillStyle = ball(c, x, y - s * length * 0.045, length * 0.07, '#fffbe4', '#d8cf9c');
    c.beginPath();
    c.ellipse(x + length * 0.02, y - s * length * 0.05, length * 0.062, length * 0.042, -s * 0.6, 0, TAU);
    c.fill();
  }
}

/** A lily pad, with a flower or without. */
export function paintLily(c, x, y, r, flower) {
  c.fillStyle = ball(c, x, y, r, '#9ccf6a', '#4f8f4c');
  c.beginPath();
  c.ellipse(x, y, r, r * 0.42, 0, 0.35, TAU - 0.1);
  c.lineTo(x, y);
  c.fill();
  if (!flower) return;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + i * Math.PI / 6;
    c.fillStyle = i & 1 ? '#ffffff' : '#ffe3ee';
    c.beginPath();
    c.ellipse(x + Math.cos(a) * r * 0.26, y - r * 0.12 + Math.sin(a) * r * 0.3, r * 0.26, r * 0.12, a, 0, TAU);
    c.fill();
  }
  c.fillStyle = '#ffd34d';
  c.beginPath();
  c.arc(x, y - r * 0.16, r * 0.12, 0, TAU);
  c.fill();
}
