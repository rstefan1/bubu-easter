/** @file The signs over the children's heads that show what they would like to do, and small marks. */

import { TAU } from '../core/math.js';
import { paintBlossom } from './kids.js';
import { THINGS } from './things.js';
import { paintBoat } from './village.js';

const PICTURES = {
  willow(c) {
    c.scale(0.27, 0.27);
    c.translate(0, 40);
    paintBoat(c);
  },
  wreaths(c) {
    c.strokeStyle = '#7fae4b';
    c.lineWidth = 7;
    c.beginPath();
    c.arc(0, 0, 25, 0, TAU);
    c.stroke();
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7;
      paintBlossom(c, Math.cos(a) * 25, Math.sin(a) * 25, 11, ['#ffffff', '#ffd23f', '#8b5fd0'][i % 3], i % 3 === 1 ? '#e08a1e' : '#f6b51e');
    }
  },
  hide(c) {
    // two eyes looking over a line
    c.fillStyle = '#c98f55';
    c.fillRect(-36, 8, 72, 22);
    c.fillStyle = '#a56f3b';
    c.fillRect(-36, 8, 72, 5);
    for (const s of [-1, 1]) {
      c.fillStyle = '#ffffff';
      c.strokeStyle = '#38202b';
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(s * 15, -8, 12, 15, 0, 0, TAU);
      c.fill();
      c.stroke();
      c.fillStyle = '#38202b';
      c.beginPath();
      c.arc(s * 15 + 4, -6, 6, 0, TAU);
      c.fill();
    }
  },
};

/** The missions shown by a thing of theirs. */
const SHOWS = {
  whitewash: 'brush', lambs: 'lamb', tidy: 'broom', pottery: 'clay', pour: 'lamp', orders: 'jug', chain: 'chain', logs: 'log', shadows: 'shadow',
  toaca: 'toaca', dye: 'beet', table: 'bowl', wax: 'egg', trail: 'fir', gate: 'gate', braid: 'braid', basket: 'pasca', light: 'candle',
  basin: 'coin', knock: 'egg', hora: 'arrow', rhymes: 'scroll', sprinkle: 'flask', seats: 'chair',
};

/**
 * A round sign with a little tail at the bottom; its tip is (0, 0) and it is
 * about 130 tall.
 * @param {CanvasRenderingContext2D} c
 * @param {string} what  the id of the mission
 * @param {boolean} done
 */
export function paintSign(c, what, done) {
  c.fillStyle = 'rgba(60,30,50,.18)';
  c.beginPath();
  c.arc(2, -68, 53, 0, TAU);
  c.fill();
  c.fillStyle = done ? '#7fb24a' : '#d2403c';
  c.beginPath();
  c.arc(0, -72, 53, 0, TAU);
  c.fill();
  c.beginPath();
  c.moveTo(-19, -28);
  c.lineTo(0, 0);
  c.lineTo(19, -28);
  c.fill();
  c.fillStyle = what === 'lambs' ? '#cfe6b4' : '#fffaf0';
  c.beginPath();
  c.arc(0, -72, 45, 0, TAU);
  c.fill();
  c.save();
  c.beginPath();
  c.arc(0, -72, 45, 0, TAU);
  c.clip();
  c.translate(0, -72);
  if (PICTURES[what]) PICTURES[what](c);
  else {
    c.scale(0.74, 0.74);
    THINGS[SHOWS[what]](c);
  }
  c.restore();
  if (done) {
    c.fillStyle = '#7fb24a';
    c.beginPath();
    c.arc(38, -108, 20, 0, TAU);
    c.fill();
    c.strokeStyle = '#ffffff';
    c.lineWidth = 6;
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(29, -108);
    c.lineTo(36, -101);
    c.lineTo(48, -116);
    c.stroke();
  }
}

/** A soft ring of light that marks what can be touched next, 100 in radius. */
export function paintGlow(c) {
  const g = c.createRadialGradient(0, 0, 40, 0, 0, 100);
  g.addColorStop(0, 'rgba(255,236,130,0)');
  g.addColorStop(0.55, 'rgba(255,232,110,.75)');
  g.addColorStop(0.72, 'rgba(255,246,190,.9)');
  g.addColorStop(1, 'rgba(255,232,110,0)');
  c.fillStyle = g;
  c.fillRect(-100, -100, 200, 200);
}
