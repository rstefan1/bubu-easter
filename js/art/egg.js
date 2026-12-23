/**
 * @file The painted Easter eggs, one for every region. An egg is worked in
 * three bands, and every mission adds one of them.
 */

import { TAU } from '../core/math.js';
import { fade, mix } from './colour.js';

/** The outline of an egg around (0, 0), `h` tall. */
export function eggPath(c, h) {
  const w = h * 0.37;
  c.beginPath();
  c.moveTo(0, -h / 2);
  c.bezierCurveTo(w * 0.86, -h / 2, w * 1.06, -h * 0.02, w, h * 0.16);
  c.bezierCurveTo(w * 0.93, h * 0.4, w * 0.5, h / 2, 0, h / 2);
  c.bezierCurveTo(-w * 0.5, h / 2, -w * 0.93, h * 0.4, -w, h * 0.16);
  c.bezierCurveTo(-w * 1.06, -h * 0.02, -w * 0.86, -h / 2, 0, -h / 2);
  c.closePath();
}

/** A curved line across the egg, like on a round thing. */
function ring(c, y, width, colour) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(-50, y - 5);
  c.quadraticCurveTo(0, y + 7, 50, y - 5);
  c.stroke();
}

/** Places on a ring: x, y and how much they are squeezed near the edge. */
function around(n, y, width, draw) {
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n * Math.PI - Math.PI / 2;
    const u = Math.sin(a);
    draw(u * width, y + 1 - u * u * 6, Math.max(0.3, Math.cos(a)), i);
  }
}

function fish(c, x, y, k, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(x + 9 * k, y);
  c.quadraticCurveTo(x, y - 6.5, x - 6 * k, y);
  c.lineTo(x - 11 * k, y - 4.5);
  c.lineTo(x - 11 * k, y + 4.5);
  c.lineTo(x - 6 * k, y);
  c.quadraticCurveTo(x, y + 6.5, x + 9 * k, y);
  c.fill();
}

/** A row of one shape around the egg. @param {string} d  drawn like in an SVG, about 16 units big */
function row(c, n, y, d, fill, stroke = '', width = 2, wide = 44) {
  const path = new Path2D(d);
  around(n, y, wide, (x, yy, k, i) => {
    c.save();
    c.translate(x, yy);
    c.scale(k, 1);
    if (fill) {
      c.fillStyle = Array.isArray(fill) ? fill[i % fill.length] : fill;
      c.fill(path);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(path);
    }
    c.restore();
  });
}

/** A line that goes up and down around the egg. */
function zigzag(c, y, step, height, colour, width = 3) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineJoin = 'round';
  c.beginPath();
  for (let x = -56, i = 0; x <= 56; x += step, i++) c.lineTo(x, y - x * x * 0.0024 + (i % 2 ? -height : height));
  c.stroke();
}

const DIAMOND = 'M-7 0L0 -9L7 0L0 9Z';
const LEAF = 'M0 9C-8 2 -6 -6 0 -10C6 -6 8 2 0 9Z';
const FLOWER = 'M0 0C-9 -3 -5 -11 0 -6C5 -11 9 -3 0 0C9 3 5 11 0 6C-5 11 -9 3 0 0Z';
const CROSS = 'M-2.5 -9H2.5V-2.5H9V2.5H2.5V9H-2.5V2.5H-9V-2.5H-2.5Z';
const HEART = 'M0 9C-13 0 -8 -10 0 -4C8 -10 13 0 0 9Z';
const TULIP = 'M0 10V2M-7 -8C-8 4 8 4 7 -8L3 -4L0 -10L-3 -4Z';
const FIR = 'M0 -11L8 0H4L9 9H-9L-4 0H-8Z';
const STAR = 'M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z';
const EAR = 'M0 12V-4M0 4L-6 -2M0 4L6 -2M0 -1L-6 -7M0 -1L6 -7M0 -4L0 -11';
const HOOK = 'M-7 7V-7H7V2H-1V-2';

/** The three bands of every region, on an egg 140 tall. @type {Record<string, {ground: string, bands: Array<(c: CanvasRenderingContext2D) => void>}>} */
const REGIONS = {
  // waves, fish and willow leaves
  dobrogea: {
    ground: '#1f5f97',
    bands: [
      c => {
        around(7, -38, 38, (x, y, k, i) => {
          c.fillStyle = i & 1 ? '#f4d35e' : '#ffffff';
          c.beginPath();
          c.ellipse(x, y, 3.6 * k, 9, 0, 0, TAU);
          c.fill();
        });
        ring(c, -24, 3, '#ffffff');
        ring(c, -54, 3, '#f4d35e');
      },
      c => {
        ring(c, 0, 25, '#c8323e');
        around(5, 0, 44, (x, y, k) => fish(c, x, y, k, '#fff6e2'));
        ring(c, -14, 2.6, '#ffffff');
        ring(c, 14, 2.6, '#ffffff');
      },
      c => {
        for (const [y, colour] of [[30, '#ffffff'], [42, '#f4d35e'], [54, '#ffffff']]) {
          c.strokeStyle = colour;
          c.lineWidth = 3.4;
          c.beginPath();
          for (let x = -54; x <= 54; x += 3) {
            const yy = y - x * x * 0.0022 + Math.sin(x * 0.42) * 3.6;
            if (x === -54) c.moveTo(x, yy);
            else c.lineTo(x, yy);
          }
          c.stroke();
        }
      },
    ],
  },
  // wheat and fields
  muntenia: {
    ground: '#a8323c',
    bands: [
      c => { row(c, 7, -38, DIAMOND, ['#ffffff', '#f4c95e'], '', 0, 38); ring(c, -24, 3, '#f4c95e'); ring(c, -54, 3, '#ffffff'); },
      c => { ring(c, 0, 25, '#fff3dc'); row(c, 7, 0, EAR, '', '#b5802a', 2.6); ring(c, -14, 3, '#f4c95e'); ring(c, 14, 3, '#f4c95e'); },
      c => { zigzag(c, 32, 7, 5, '#ffffff'); zigzag(c, 42, 7, 5, '#f4c95e'); ring(c, 55, 4, '#ffffff'); },
    ],
  },
  // the colours of the potters: brown, cream and green
  oltenia: {
    ground: '#5a2f1c',
    bands: [
      c => { row(c, 8, -38, LEAF, ['#7fae4b', '#f3dcae'], '', 0, 38); ring(c, -25, 3, '#f3dcae'); ring(c, -53, 5, '#c9702c'); },
      c => { ring(c, 0, 26, '#f3dcae'); row(c, 5, 0, HOOK, '', '#8f3f22', 3); ring(c, -15, 3, '#4f7a3a'); ring(c, 15, 3, '#4f7a3a'); },
      c => { row(c, 9, 34, 'M0 -5A5 5 0 1 0 0.1 -5Z', ['#f3dcae', '#c9702c'], '', 0, 42); ring(c, 46, 3, '#7fae4b'); zigzag(c, 56, 6, 3, '#f3dcae'); },
    ],
  },
  // gold thread on dark red
  banat: {
    ground: '#7a1f38',
    bands: [
      c => { zigzag(c, -40, 6, 7, '#f0c04a', 2.6); zigzag(c, -40, 6, -7, '#f0c04a', 2.6); ring(c, -25, 3, '#fff3dc'); ring(c, -56, 3, '#fff3dc'); },
      c => { ring(c, 0, 25, '#2a1626'); row(c, 5, 0, HEART, ['#f0c04a', '#ef8a5a']); ring(c, -14, 2.6, '#f0c04a'); ring(c, 14, 2.6, '#f0c04a'); },
      c => { row(c, 7, 38, DIAMOND, '#f0c04a', '#fff3dc', 1.6, 42); ring(c, 26, 2.6, '#fff3dc'); ring(c, 52, 4, '#f0c04a'); },
    ],
  },
  // leaves pressed on the shell
  crisana: {
    ground: '#2c6a52',
    bands: [
      c => { row(c, 7, -39, FLOWER, ['#ffffff', '#ffd66b'], '', 0, 38); ring(c, -24, 3, '#ffffff'); ring(c, -55, 3, '#ffd66b'); },
      c => { ring(c, 0, 26, '#f6efe0'); row(c, 6, 0, LEAF, ['#4f8a3f', '#c8323e']); ring(c, -15, 3, '#c8323e'); ring(c, 15, 3, '#c8323e'); },
      c => { row(c, 8, 34, LEAF, '#cfe59a', '', 0, 42); ring(c, 47, 3, '#ffd66b'); row(c, 6, 57, 'M0 -4A4 4 0 1 0 0.1 -4Z', '#ffffff', '', 0, 30); },
    ],
  },
  // rope, sun and fir trees, like on the gates
  maramures: {
    ground: '#1f1a22',
    bands: [
      c => { row(c, 9, -39, 'M-5 8Q-6 -6 5 -8Q6 4 -5 8Z', ['#e9d9b8', '#c42b3a'], '', 0, 38); ring(c, -25, 2.6, '#e9d9b8'); ring(c, -54, 2.6, '#e9d9b8'); },
      c => { ring(c, 0, 26, '#c42b3a'); row(c, 5, 0, STAR, '#fff3dc'); ring(c, -15, 3, '#e9d9b8'); ring(c, 15, 3, '#e9d9b8'); },
      c => { row(c, 7, 36, FIR, ['#e9d9b8', '#7fae6a'], '', 0, 42); ring(c, 50, 3, '#c42b3a'); ring(c, 58, 2.6, '#e9d9b8'); },
    ],
  },
  // fine wax lines: the lost way, stars, crosses
  bucovina: {
    ground: '#2a2230',
    bands: [
      c => { row(c, 6, -39, STAR, ['#f4c95e', '#ffffff'], '#c42b3a', 1.4, 38); ring(c, -25, 2, '#ffffff'); ring(c, -54, 2, '#ffffff'); },
      c => { row(c, 7, 0, HOOK, '', '#f4c95e', 2.6); ring(c, -14, 2.4, '#ffffff'); ring(c, 14, 2.4, '#ffffff'); ring(c, -17, 2.4, '#d2403c'); ring(c, 17, 2.4, '#d2403c'); },
      c => { row(c, 7, 36, CROSS, ['#d2403c', '#f4c95e'], '', 0, 42); zigzag(c, 52, 5, 3, '#ffffff', 2.2); },
    ],
  },
  // the red egg of the great Sunday
  moldova: {
    ground: '#c42b3a',
    bands: [
      c => { row(c, 7, -38, LEAF, '#ffffff', '', 0, 38); ring(c, -24, 3, '#ffd66b'); ring(c, -54, 3, '#ffffff'); },
      c => { ring(c, 0, 27, '#8f1a2a'); row(c, 5, 0, CROSS, '#ffffff'); row(c, 5, 0, 'M0 -2.4A2.4 2.4 0 1 0 0.1 -2.4Z', '#ffd66b'); ring(c, -15, 3, '#ffffff'); ring(c, 15, 3, '#ffffff'); },
      c => { row(c, 7, 36, FLOWER, ['#ffffff', '#ffd66b'], '', 0, 42); ring(c, 49, 3, '#ffffff'); zigzag(c, 57, 6, 3, '#ffd66b'); },
    ],
  },
  // tulips and hearts, like on the painted chests
  transilvania: {
    ground: '#23457c',
    bands: [
      c => { row(c, 7, -38, HEART, ['#ffffff', '#ef6a5a'], '', 0, 38); ring(c, -24, 3, '#ffffff'); ring(c, -54, 3, '#ffffff'); },
      c => { ring(c, 0, 27, '#fff8ec'); row(c, 5, 0, TULIP, ['#d2403c', '#2f77b8'], '#2f6b3b', 1.8); ring(c, -15, 3, '#d2403c'); ring(c, 15, 3, '#d2403c'); },
      c => { zigzag(c, 32, 7, 5, '#ffffff'); row(c, 7, 46, DIAMOND, ['#ef6a5a', '#ffffff'], '', 0, 38); ring(c, 60, 4, '#ffffff'); },
    ],
  },
};

/** Where one band ends and the next begins, for an egg 140 tall. */
const EDGES = [-72, -19, 21, 74];

/**
 * Paints an egg around (0, 0), 140 units tall.
 * @param {CanvasRenderingContext2D} c
 * @param {string} region
 * @param {ReadonlyArray<boolean>} bands  which of the three are painted
 */
export function paintEgg(c, region, bands) {
  const { ground, bands: painters } = REGIONS[region] || REGIONS.dobrogea;
  c.save();
  eggPath(c, 140);
  c.fillStyle = '#f3e2cd';
  c.fill();
  c.clip();
  bands.forEach((done, i) => {
    c.save();
    c.beginPath();
    c.moveTo(-60, EDGES[i] - 5);
    c.quadraticCurveTo(0, EDGES[i] + 7, 60, EDGES[i] - 5);
    c.lineTo(60, EDGES[i + 1] - 5);
    c.quadraticCurveTo(0, EDGES[i + 1] + 7, -60, EDGES[i + 1] - 5);
    c.clip();
    if (done) {
      c.fillStyle = ground;
      c.fillRect(-60, -80, 120, 160);
      c.lineCap = 'round';
      painters[i](c);
    }
    c.restore();
  });
  // the pencil lines of the bands still to be painted
  c.setLineDash([5, 5]);
  if (!bands[0] || !bands[1]) ring(c, EDGES[1], 1.6, 'rgba(140,90,50,.6)');
  if (!bands[1] || !bands[2]) ring(c, EDGES[2], 1.6, 'rgba(140,90,50,.6)');
  c.setLineDash([]);
  shade(c, 140);
  c.restore();
}

/** The roundness and the shine over an egg `h` tall (inside its clip). */
export function shade(c, h) {
  const g = c.createRadialGradient(-h * 0.13, -h * 0.2, h * 0.05, 0, 0, h * 0.56);
  g.addColorStop(0, 'rgba(255,255,255,.5)');
  g.addColorStop(0.25, 'rgba(255,255,255,.1)');
  g.addColorStop(0.62, 'rgba(60,20,40,0)');
  g.addColorStop(1, 'rgba(60,20,40,.42)');
  c.fillStyle = g;
  c.fillRect(-h / 2, -h / 2 - 2, h, h + 4);
}

/** An egg of one colour, 140 tall: the golden one, the red ones. */
export function paintPlainEgg(c, colour) {
  c.save();
  eggPath(c, 140);
  c.fillStyle = colour;
  c.fill();
  c.clip();
  shade(c, 140);
  c.restore();
}

/** A place in the basket for an egg not won yet. */
export function paintEggPlace(c) {
  eggPath(c, 140);
  c.fillStyle = fade(mix('#e8cfae', '#ffffff', 0.4), 0.6);
  c.fill();
  c.setLineDash([9, 8]);
  c.strokeStyle = '#b98f62';
  c.lineWidth = 4;
  c.stroke();
  c.setLineDash([]);
}
