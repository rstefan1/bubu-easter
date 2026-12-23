/**
 * @file Mission: the lambs go back into the pen. They run gently from Bubu,
 * so she has to come from behind them. In the harder version the white ones
 * and the black ones have a pen each.
 */

import { TAU, clamp } from '../core/math.js';
import { rngFor } from '../core/random.js';
import { Bubu, Kid } from '../art/actors.js';
import { paintLamb } from '../art/animals.js';
import { vertical } from '../art/colour.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, plant } from '../art/regions.js';
import { draw } from '../art/things.js';
import { Mission } from './mission.js';

/** From how near a lamb runs from Bubu. */
const SHY = 210;
const SPEED = 270;

/** A row of pickets, straight or going into the depth. */
function pickets(c, x0, y0, x1, y1, key) {
  const rng = rngFor(key);
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, (y1 - y0) * 1.6) / 27));
  for (const h of [22, 50]) draw(c, `M${x0} ${y0 - h}L${x1} ${y1 - h}`, null, '#8a5a34', 7);
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n;
    const y = y0 + (y1 - y0) * i / n;
    const h = 66 + rng() * 14;
    draw(c, `M${x - 7} ${y}V${y - h}L${x} ${y - h - 11}L${x + 7} ${y - h}V${y}Z`, vertical(c, y - h, y, ['#e2bd84', '#b98655', '#8a5a34']));
  }
}

export class Lambs extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.kids = [new Kid('ilinca', 0.55, ['wave'])];
    this.bubu = new Bubu(128);
    this.bubu.speed = 560;
    const n = hard ? 8 : 5;
    this.lambs = Array.from({ length: n }, (_, i) => ({ x: 0, y: 0, vx: 0, vy: 0, dark: hard && i % 2 === 1, home: -1, hop: 0, flip: i % 2 ? 1 : -1, time: i, k: 0.52 + (i % 3) * 0.05 }));
    this.placed = false;
    this.order = this.lambs.slice();
    this.home = 0;
  }

  get room() {
    return { wide: [1420, 740], tall: [880, 1330] };
  }

  arrange(tall) {
    const a = this.area;
    this.field = { left: Math.max(a.left, -900) + 60, right: Math.min(a.right, 900) - 60, top: tall ? -330 : -190, bottom: Math.min(a.bottom, tall ? 760 : 400) - 24 };
    const { left, right } = this.field;
    // where the pens are and where one goes in
    if (tall) this.pens = this.hard ? [{ x0: -425, x1: -45, y0: -560, y1: -330, gx: -235, gy: -330 }, { x0: 45, x1: 425, y0: -560, y1: -330, gx: 235, gy: -330 }] : [{ x0: -290, x1: 290, y0: -590, y1: -330, gx: 0, gy: -330 }];
    else {
      const one = { x0: right - 330, x1: right + 20, y0: -190, y1: 180, gx: right - 330, gy: 0 };
      this.pens = this.hard ? [{ x0: left - 20, x1: left + 290, y0: -190, y1: 180, gx: left + 290, gy: 0 }, Object.assign(one, { x0: right - 290, gx: right - 290 })] : [one];
    }
    if (!this.placed) {
      this.placed = true;
      const n = this.lambs.length;
      this.lambs.forEach((l, i) => {
        if (tall) Object.assign(l, { x: ((i * 0.37 + 0.1) % 0.9 - 0.45) * 800, y: -150 + (i / n) * 600 });
        else Object.assign(l, { x: this.hard ? -260 + (i / (n - 1)) * 520 : left + 130 + (i / n) * 720, y: [-90, 90, 260, 0, 190, -60, 300, 120][i] });
      });
      this.bubu.put(tall ? 0 : this.hard ? 0 : left + 130, this.field.bottom - (tall ? 20 : 10));
    } else {
      // the screen was turned: everybody finds a place again
      const f = this.field;
      this.lambs.forEach((l, i) => {
        if (l.home >= 0) Object.assign(l, this.stall(l));
        else Object.assign(l, { x: clamp(l.x, f.left + 200, f.right - 200) * 0.6, y: clamp(l.y, f.top + 90, f.bottom - 60 - i * 8) });
      });
      this.bubu.put(0, f.bottom - 20);
    }
    // everybody is bigger where there is more room
    this.big = tall ? 1.32 : 1;
    this.bubu.size = tall ? 168 : 128;
    this.kids[0].size = tall ? 0.68 : 0.55;
    const last = this.pens[this.pens.length - 1];
    this.kids[0].put(tall ? (this.hard ? 0 : 370) : this.hard ? 0 : last.x0 - 40, tall ? (this.hard ? -360 : -350) : this.hard ? -110 : 330);
  }

  /** @private The place of a lamb inside its pen. */
  stall(l) {
    const pen = this.pens[this.hard && l.dark ? 1 : 0];
    const w = pen.x1 - pen.x0;
    const cols = this.tall ? (this.hard ? 2 : 3) : 2;
    return { x: pen.x0 + w * (l.home % cols + 0.72) / (cols + 0.45), y: pen.y0 + 78 + Math.floor(l.home / cols) * (this.tall ? 92 : 118) };
  }

  scenery(c, e) {
    const horizon = this.tall ? -620 : -245;
    paintLand(c, e, { region: 'muntenia', horizon, light: LIGHTS.day, sunX: 0.24, sunY: 0.4, far: true });
    if (!this.tall) {
      c.save();
      c.translate(this.hard ? -180 : -330, -196);
      c.scale(0.66, 0.66);
      paintHome(c, 'muntenia', 'l');
      c.restore();
    }
    plant(c, 'muntenia', this.tall ? -400 : -560, this.tall ? -560 : -190, 230, 'l1');
    this.pens.forEach((pen, i) => {
      // trodden ground and straw
      c.fillStyle = 'rgba(222,190,120,.75)';
      c.beginPath();
      c.ellipse((pen.x0 + pen.x1) / 2, (pen.y0 + pen.y1) / 2 + 6, (pen.x1 - pen.x0) * 0.56, (pen.y1 - pen.y0) * 0.52, 0, 0, TAU);
      c.ellipse(pen.gx, pen.gy + (this.tall ? 30 : 0), 96, 46, 0, 0, TAU);
      c.fill();
      pickets(c, pen.x0, pen.y0, pen.x1, pen.y0, 'top' + i);
      const gate = 82;
      for (const x of [pen.x0, pen.x1]) {
        if (!this.tall && x === pen.gx) {
          pickets(c, x, pen.y0, x, pen.gy - gate, 'a' + i);
        } else pickets(c, x, pen.y0, x, pen.y1, 'b' + i);
      }
      if (this.hard) {
        // whose pen it is
        const x = (pen.x0 + pen.x1) / 2;
        const y = pen.y0 - 74;
        draw(c, `M${x} ${pen.y0}V${y}`, null, '#7a5232', 11);
        draw(c, `M${x - 62} ${y - 44}H${x + 62}V${y + 34}H${x - 62}Z`, i ? '#f3e3c0' : '#5f8a4a', '#7a5232', 7);
        c.save();
        c.translate(x - 8, y + 24);
        c.scale(0.42, 0.42);
        paintLamb(c, i === 1);
        c.restore();
      }
    });
  }

  paintings() {
    const front = this.pens.map((pen, i) => this.picture('front' + i, [pen.x0 - 24, pen.y1 - 100 - (this.tall ? 0 : 160), pen.x1 - pen.x0 + 48, 120 + (this.tall ? 0 : 160)], 1, c => {
      if (this.tall) {
        pickets(c, pen.x0, pen.y1, pen.gx - 92, pen.y1, 'f' + i);
        pickets(c, pen.gx + 92, pen.y1, pen.x1, pen.y1, 'g' + i);
      } else {
        pickets(c, pen.gx, pen.gy + 82, pen.gx, pen.y1, 'f' + i);
        pickets(c, pen.x0, pen.y1, pen.x1, pen.y1, 'g' + i);
      }
    }));
    return [
      this.picture('white', [-92, -140, 184, 148], 0.6, c => paintLamb(c)),
      this.picture('black', [-92, -140, 184, 148], 0.6, c => paintLamb(c, true)),
      ...front,
    ];
  }

  start() {
    super.start();
    this.count();
    this.sound('baa');
  }

  /** @private */
  count() {
    this.game.ui.setCounter(`${this.home}/${this.lambs.length}`);
  }

  press(p) {
    const lamb = this.lambs.find(l => Math.abs(p.x - l.x) < 56 && p.y < l.y + 14 && p.y > l.y - 100);
    if (lamb && lamb.home >= 0) {
      lamb.hop = 1;
      this.sound('baa');
      return;
    }
    if (this.kids[0].hit(p, 0)) {
      this.kids[0].cheer();
      this.sound('giggle', 2);
      return;
    }
    this.sound('hop');
    this.drag(p);
  }

  drag(p) {
    const f = this.field;
    this.bubu.goTo(clamp(p.x, f.left, f.right), clamp(p.y + 30, f.top + 60, f.bottom));
  }

  step(dt) {
    if (!this.started) return;
    const f = this.field;
    for (const l of this.lambs) {
      l.time += dt;
      l.hop = Math.max(0, l.hop - dt * 1.8);
      if (l.home >= 0) {
        const s = this.stall(l);
        l.x += (s.x - l.x) * Math.min(1, dt * 3);
        l.y += (s.y - l.y) * Math.min(1, dt * 3);
        continue;
      }
      const pen = this.pens[l.dark ? 1 : 0];
      let ax = Math.sin(l.time * 0.7 + l.k * 40) * 16;
      let ay = Math.cos(l.time * 0.5 + l.k * 70) * 12;
      const dx = l.x - this.bubu.x;
      const dy = l.y - this.bubu.y;
      const d = Math.hypot(dx, dy) || 1;
      const tx = pen.gx - l.x;
      const ty = pen.gy - l.y;
      const far = Math.hypot(tx, ty) || 1;
      if (d < SHY) {
        // away from Bubu, and a little towards the gate: they know the way home
        const run = (1 - d / SHY) * 0.75 + 0.45;
        ax = (dx / d + tx / far * 0.55) * SPEED * run;
        ay = (dy / d + ty / far * 0.55) * SPEED * run;
        if (l.hop <= 0 && Math.random() < dt * 3) l.hop = 0.6;
      }
      // not too near one another
      for (const o of this.lambs) {
        if (o === l || o.home >= 0) continue;
        const ox = l.x - o.x;
        const oy = l.y - o.y;
        const q = Math.hypot(ox, oy) || 1;
        if (q < 92 * this.big) {
          ax += ox / q * (92 * this.big - q) * 2.2;
          ay += oy / q * (92 * this.big - q) * 2.2;
        }
      }
      l.vx += (ax - l.vx) * Math.min(1, dt * 6);
      l.vy += (ay - l.vy) * Math.min(1, dt * 6);
      l.x = clamp(l.x + l.vx * dt, f.left, f.right);
      l.y = clamp(l.y + l.vy * dt, f.top + (this.tall ? 74 : 60), f.bottom);
      if (Math.abs(l.vx) > 14) l.flip = l.vx > 0 ? 1 : -1;
      // round the pens, unless this is the gate
      for (const q of this.pens) {
        const pad = 46;
        if (l.x > q.x0 - pad && l.x < q.x1 + pad && l.y > q.y0 - 20 && l.y < q.y1 + 34 && !this.tall) {
          if (Math.abs(q.gx - q.x0) < 1) l.x = Math.min(l.x, q.x0 - pad);
          else l.x = Math.max(l.x, q.x1 + pad);
        }
      }
      if (Math.hypot(pen.gx - l.x, pen.gy - l.y) < (this.tall ? 118 : 100)) this.enter(l);
    }
  }

  /** @private A lamb is home. */
  enter(l) {
    l.home = this.lambs.filter(o => o.home >= 0 && o.dark === l.dark).length;
    l.hop = 1;
    this.home++;
    this.count();
    this.sound('baa');
    this.later(0.2, () => this.sound('collect', this.home));
    this.burst('leaf', l.x, l.y - 30, 9, 190);
    this.kids[0].cheer(1);
    if (this.home === this.lambs.length) this.win(2.4);
  }

  paint(c) {
    if (this.started && !this.done && this.home < 2) this.pens.forEach(pen => this.glow(c, pen.gx, pen.gy + (this.tall ? 30 : 6), 0.9, 0.42));
    const { bubu, order } = this;
    // the front fence stands between those inside the pens and those near us
    const all = order.concat(bubu, this.kids[0]).sort((a, b) => a.y - b.y);
    let fence = false;
    const front = () => {
      fence = true;
      this.pens.forEach((_, i) => this.stamp(c, 'front' + i, 0, 0));
    };
    const lamb = l => {
      const k = l.k / 0.52 * this.big;
      const up = Math.abs(Math.sin(l.hop * Math.PI * 2)) * 30 * l.hop;
      c.fillStyle = 'rgba(40,70,40,.2)';
      c.beginPath();
      c.ellipse(l.x, l.y, 44 * this.big, 9 * this.big, 0, 0, TAU);
      c.fill();
      this.stamp(c, l.dark ? 'black' : 'white', l.x, l.y - up, l.flip * k, 0, k * (1 + Math.sin(l.time * 3) * 0.02));
    };
    for (const one of all) {
      if (!fence && one.y > this.pens[0].y1) front();
      if (one === bubu || one === this.kids[0]) one.draw(c);
      else lamb(one);
    }
    if (!fence) front();
  }
}
