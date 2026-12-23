/** @file The flowers of the wreaths, seen from the front, about 50 units in radius. They differ in shape too, not only in colour. */

import { TAU } from '../core/math.js';
import { ball, mix } from './colour.js';

function petals(c, n, r, length, width, light, dark, turn = 0) {
  for (let i = 0; i < n; i++) {
    c.save();
    c.rotate(i * TAU / n + turn);
    c.fillStyle = ball(c, r, 0, length, light, dark);
    c.beginPath();
    c.ellipse(r, 0, length, width, 0, 0, TAU);
    c.fill();
    c.restore();
  }
}

function heart(c, r, light, dark) {
  c.fillStyle = ball(c, 0, 0, r, light, dark);
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.fill();
}

/** @type {Record<string, (c: CanvasRenderingContext2D) => void>} */
export const FLOWERS = {
  /** Margareta. */
  daisy(c) {
    petals(c, 14, 29, 19, 7, '#ffffff', '#d9dcec');
    heart(c, 14, '#ffe68a', '#eda11f');
  },
  /** Vioreaua. */
  violet(c) {
    petals(c, 4, 24, 23, 17, '#b493f0', '#6a3fb8', -0.35 - Math.PI / 2 - 0.6);
    c.save();
    c.rotate(Math.PI / 2);
    c.fillStyle = ball(c, 24, 0, 28, '#c6abf5', '#7748c4');
    c.beginPath();
    c.ellipse(24, 0, 24, 23, 0, 0, TAU);
    c.fill();
    c.restore();
    c.strokeStyle = '#4b2590';
    c.lineWidth = 2.5;
    c.lineCap = 'round';
    c.beginPath();
    for (const x of [-9, 0, 9]) {
      c.moveTo(x * 0.4, 8);
      c.lineTo(x, 28);
    }
    c.stroke();
    heart(c, 8, '#fff3b0', '#f2b21e');
  },
  /** Narcisa. */
  narcissus(c) {
    petals(c, 6, 27, 22, 14, '#fff7b8', '#f5cf3c');
    c.fillStyle = '#e8781e';
    c.beginPath();
    for (let i = 0; i < 24; i++) {
      const r = i & 1 ? 21 : 17;
      c.lineTo(Math.cos(i * TAU / 24) * r, Math.sin(i * TAU / 24) * r);
    }
    c.fill();
    heart(c, 13, '#ffb04a', '#c9560f');
  },
  /** Macul. */
  poppy(c) {
    petals(c, 4, 20, 28, 25, '#ff7a5c', '#cf2320', 0.4);
    heart(c, 13, '#5a4a66', '#221626');
    c.fillStyle = '#f2d27a';
    for (let i = 0; i < 10; i++) {
      c.beginPath();
      c.arc(Math.cos(i * TAU / 10) * 18, Math.sin(i * TAU / 10) * 18, 2.6, 0, TAU);
      c.fill();
    }
  },
  /** A sprig of willow leaves. */
  leaf(c) {
    for (const [turn, k] of [[-2.2, 0.9], [-0.95, 0.9], [-1.57, 1.1]]) {
      c.save();
      c.translate(0, 26);
      c.rotate(turn);
      c.scale(k, k);
      c.fillStyle = ball(c, 32, -3, 34, '#c3e57d', '#5b9440');
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(28, -20, 66, 0);
      c.quadraticCurveTo(28, 20, 0, 0);
      c.fill();
      c.strokeStyle = mix('#5b9440', '#234a20', 0.3);
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(2, 0);
      c.lineTo(56, 0);
      c.stroke();
      c.restore();
    }
  },
};

/** A ring of twisted willow twigs, radius 100. */
export function paintTwigRing(c) {
  c.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    c.strokeStyle = ['#6d4a2c', '#8f6539', '#a9804a', '#7e9c46'][k];
    c.lineWidth = 7 - k;
    c.beginPath();
    for (let i = 0; i <= 90; i++) {
      const a = i / 90 * TAU;
      const r = 100 + Math.sin(a * 9 + k * 1.6) * 6;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.stroke();
  }
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * TAU;
    c.save();
    c.rotate(a);
    c.translate(100 + (i & 1 ? 9 : -9), 0);
    c.rotate(i & 1 ? 0.9 : 2.3);
    c.fillStyle = i % 3 ? '#8cbf55' : '#b5d873';
    c.beginPath();
    c.ellipse(9, 0, 13, 4.5, 0, 0, TAU);
    c.fill();
    c.restore();
  }
}
