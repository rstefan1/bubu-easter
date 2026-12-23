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
