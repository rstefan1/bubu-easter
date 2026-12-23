/** @file The wide view behind the scenes of Dobrogea: sky, hills, water, the meadow of the shore. */

import { vertical } from './colour.js';
import { LIGHTS, paintHills, paintReeds, paintSky, paintWater } from './nature.js';
import { paintMill } from './village.js';

/** Where the windmill stands, so its sails can be drawn over it. */
export const millAt = (v, horizon) => ({ x: v.left + (v.right - v.left) * 0.62, y: horizon - 26, k: 0.62 });

/**
 * @param {CanvasRenderingContext2D} c
 * @param {{left: number, right: number, top: number, bottom: number}} v
 * @param {{horizon: number, shore: number, light?: typeof LIGHTS.day, mill?: boolean, sunX?: number, sunY?: number}} o
 */
export function paintDelta(c, v, o) {
  const light = o.light || LIGHTS.day;
  paintSky(c, v, o.horizon, light, o);
  paintHills(c, v, o.horizon + 6, 92, light.hill[0], 'far');
  if (o.mill) {
    const m = millAt(v, o.horizon);
    c.save();
    c.translate(m.x, m.y);
    c.scale(m.k, m.k);
    paintMill(c);
    c.restore();
  }
  paintHills(c, v, o.horizon + 6, 46, light.hill[1], 'near');
  paintWater(c, v, o.horizon, o.shore + 30, light);
  // reeds on the far bank
  const w = v.right - v.left;
  for (let i = 0; i < 9; i++) {
    const x = v.left + w * ((i * 0.618 + 0.05) % 1);
    paintReeds(c, x, o.horizon + 8 + (i % 3) * 5, 70 + (i % 4) * 22, 32 + (i % 3) * 8, 'far' + i);
  }
  c.fillStyle = vertical(c, o.shore, v.bottom, light.grass);
  c.beginPath();
  c.moveTo(v.left - 5, v.bottom + 5);
  for (let x = v.left - 5; x <= v.right + 20; x += 18) c.lineTo(x, o.shore + Math.sin(x / 130) * 9 + Math.sin(x / 47) * 3);
  c.lineTo(v.right + 20, v.bottom + 5);
  c.fill();
  // the wet edge
  c.strokeStyle = 'rgba(255,255,255,.55)';
  c.lineWidth = 4;
  c.beginPath();
  for (let x = v.left - 5; x <= v.right + 20; x += 18) c.lineTo(x, o.shore - 4 + Math.sin(x / 130) * 9 + Math.sin(x / 47) * 3);
  c.stroke();
}
