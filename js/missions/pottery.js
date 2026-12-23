/**
 * @file Mission: at the potter's wheel. The clay is pulled outwards or pushed
 * inwards at any height, until the pot has the shape of the dotted line. In
 * the harder version the line is gone and the model stands on the shelf.
 */

import { TAU, clamp } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { mix, vertical } from '../art/colour.js';
import { furnish, paintRoom, paintTable, paintWindow } from '../art/regions.js';
import { draw } from '../art/things.js';
import { Mission } from './mission.js';

/** The pots, as half widths from the foot to the mouth; `glaze`: ground, pattern, dots. */
const POTS = [
  { name: 'oala', r: [84, 138, 160, 138, 100, 124], glaze: ['#9a4f28', '#f3dcae', '#5f8a4a'] },
  { name: 'ulciorul', r: [82, 142, 128, 78, 54, 76], glaze: ['#f3e3c0', '#8f3f22', '#3f6f9c'] },
  { name: 'candela', r: [48, 62, 112, 146, 134, 154], glaze: ['#5a6e3a', '#f6e6b8', '#c9702c'] },
];
const N = 6;
/** How near the right width is good enough. */
const NEAR = 17;
const LINES = ['Ușor, lutul te ascultă!', 'Ai mână de olar!', 'Seamănă leit!'];

/** The outline of a pot, `h` tall, the foot on (0, 0), as a path. */
function outline(r, h) {
  const p = new Path2D();
  const y = i => -h * i / (N - 1);
  p.moveTo(-r[0], 0);
  for (let i = 0; i < N - 1; i++) {
    const m = (y(i) + y(i + 1)) / 2;
    p.quadraticCurveTo(-r[i], i ? y(i) : 0, -(r[i] + r[i + 1]) / 2, m);
  }
  p.lineTo(-r[N - 1], y(N - 1));
  p.ellipse(0, y(N - 1), r[N - 1], r[N - 1] * 0.17, 0, Math.PI, TAU);
  for (let i = N - 1; i > 0; i--) {
    const m = (y(i) + y(i - 1)) / 2;
    if (i === N - 1) p.lineTo((r[i] + r[i - 1]) / 2, m);
    else p.quadraticCurveTo(r[i], y(i), (r[i] + r[i - 1]) / 2, m);
  }
  p.lineTo(r[0], 0);
  p.ellipse(0, 0, r[0], r[0] * 0.15, 0, 0, Math.PI);
  p.closePath();
  return p;
}

/** A finished pot, glazed and painted. */
function paintPot(c, pot, h) {
  const path = outline(pot.r, h);
  const [ground, pattern, dots] = pot.glaze;
  const g = c.createLinearGradient(-150, 0, 160, 0);
  g.addColorStop(0, mix(ground, '#2a1208', 0.35));
  g.addColorStop(0.36, mix(ground, '#ffffff', 0.3));
  g.addColorStop(0.62, ground);
  g.addColorStop(1, mix(ground, '#2a1208', 0.45));
  c.fillStyle = g;
  c.fill(path);
  c.save();
  c.clip(path);
  for (const [t, w] of [[0.13, 9], [0.33, 5], [0.62, 5], [0.88, 10]]) draw(c, `M-180 ${-h * t - 16}Q0 ${-h * t + 20} 180 ${-h * t - 16}`, null, pattern, w);
  for (let i = -4; i <= 4; i++) {
    const x = i * 38;
    const y = -h * 0.47 + 14 - x * x * 0.0011;
    draw(c, `M${x} ${y - 24}Q${x + 17} ${y} ${x} ${y + 24}Q${x - 17} ${y} ${x} ${y - 24}Z`, i % 2 ? dots : pattern);
    c.fillStyle = i % 2 ? pattern : dots;
    c.beginPath();
    c.arc(x + 19, y - h * 0.27, 7, 0, TAU);
    c.arc(x + 19, y + h * 0.24, 6, 0, TAU);
    c.fill();
  }
  c.restore();
  c.fillStyle = mix(ground, '#1c0c10', 0.6);
  c.beginPath();
  c.ellipse(0, -h, pot.r[N - 1] * 0.86, pot.r[N - 1] * 0.13, 0, 0, TAU);
  c.fill();
}

export class Pottery extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = [new Kid('ghita', 0.62, ['wave'])];
    this.bubu = new Bubu(130);
    this.now = 0;
    this.r = POTS[0].r.map(() => 98);
    this.locked = this.r.map(() => false);
    this.level = -1;
    this.spin = 0;
    /** 0…1: the finished pot goes to the shelf. */
    this.leaving = -1;
    game.ui.showNote(hard ? 'Fă vasul la fel ca modelul de pe raft!' : 'Trage de punctele albe spre linia punctată!');
  }

  get room() {
    return { wide: [1300, 740], tall: [880, 1260] };
  }

  arrange(tall) {
    this.h = tall ? 470 : 380;
    this.wheel = tall ? { x: 0, y: 250 } : { x: 60, y: 200 };
    this.shelf = tall ? { x: 0, y: -330, step: 250, k: 0.44 } : { x: -440, y: -110, step: 160, k: 0.36 };
    this.kids[0].size = tall ? 0.8 : 0.62;
    this.bubu.size = tall ? 170 : 130;
    this.kids[0].put(tall ? -330 : -330, tall ? 615 : 352);
    this.bubu.put(tall ? 330 : 440, tall ? 612 : 350);
    // the dotted lines, made once
    this.wanted = POTS.map(p => outline(p.r, this.h));
  }

  scenery(c, e) {
    const floor = this.tall ? 330 : 250;
    paintRoom(c, e, floor, { wall: '#ecd9bc' });
    const { shelf, wheel, tall } = this;
    draw(c, `M${shelf.x - shelf.step * 1.6} ${shelf.y + 8}H${shelf.x + shelf.step * 1.6}`, null, '#7a5232', 20);
    for (const s of [-1, 1]) draw(c, `M${shelf.x + s * shelf.step * 1.35} ${shelf.y + 10}v40`, null, '#5f3a20', 13);
    if (!tall) {
      furnish(c, [['bowl', 400, -190, 1], ['bowl', 400, -60, 1], ['bowl', 400, 70, 1]]);
      paintWindow(c, 590, -100, 180, 210);
      paintTable(c, 480, 760, 170, 110);
      furnish(c, [['clay', 540, 122, 1], ['pot', 650, 122, 1]]);
    } else furnish(c, [['bowl', -340, -130, 1.2], ['bowl', 340, -130, 1.2], ['bowl', -340, 20, 1.2], ['bowl', 340, 20, 1.2]]);
    // the wheel: the big disc below, turned by the foot, and the table of the pot
    c.fillStyle = 'rgba(50,26,20,.28)';
    c.beginPath();
    c.ellipse(wheel.x, wheel.y + 170, 260, 34, 0, 0, TAU);
    c.fill();
    draw(c, `M${wheel.x - 19} ${wheel.y + 20}V${wheel.y + 142}H${wheel.x + 19}V${wheel.y + 20}Z`, vertical(c, wheel.y, wheel.y + 140, ['#a87a4e', '#6e4526']));
    c.fillStyle = vertical(c, wheel.y + 110, wheel.y + 168, ['#c99b68', '#8a5a34']);
    c.beginPath();
    c.ellipse(wheel.x, wheel.y + 140, 230, 32, 0, 0, TAU);
    c.fill();
  }

  paintings() {
    const { h } = this;
    return POTS.map((pot, i) => this.picture('done' + i, [-172, -h - 34, 344, h + 66], 1, c => paintPot(c, pot, h)))
      .concat(this.picture('disc', [-215, -40, 430, 90], 1, c => {
        draw(c, 'M-205 0V14A205 28 0 0 0 205 14V0Z', '#6e4526');
        c.fillStyle = vertical(c, -28, 28, ['#d9ab74', '#a8733f']);
        c.beginPath();
        c.ellipse(0, 0, 205, 28, 0, 0, TAU);
        c.fill();
      }));
  }

  /** @private The height nearest to the finger. */
  levelAt(p) {
    return clamp(Math.round((this.wheel.y - p.y) / this.h * (N - 1)), 0, N - 1);
  }

  press(p) {
    const { wheel, h } = this;
    if (this.bubu.hit(p)) this.bubu.cheer();
    if (Math.abs(p.x - wheel.x) > 300 || p.y > wheel.y + 50 || p.y < wheel.y - h - 60) return;
    // the free level nearest to the finger, so that the good ones stay as they are
    let best = this.levelAt(p);
    if (this.locked[best]) {
      let near = 1.6;
      const at = (wheel.y - p.y) / h * (N - 1);
      this.locked.forEach((done, i) => {
        if (!done && Math.abs(i - at) < near) {
          near = Math.abs(i - at);
          best = i;
        }
      });
      if (this.locked[best]) return;
    }
    this.level = best;
    this.offset = Math.abs(p.x - wheel.x) - this.r[best];
    this.sound('brush');
  }

  drag(p) {
    const i = this.level;
    if (i < 0) return;
    const pot = POTS[this.now];
    const before = this.r[i];
    this.r[i] = clamp(Math.abs(p.x - this.wheel.x) - this.offset, 36, 178);
    // the clay beside goes a little along
    for (const n of [i - 1, i + 1]) if (n >= 0 && n < N && !this.locked[n]) this.r[n] = clamp(this.r[n] + (this.r[i] - before) * 0.18, 36, 178);
    if (Math.abs(this.r[i] - pot.r[i]) < 7) this.lock(i);
  }

  release() {
    const i = this.level;
    this.level = -1;
    if (i >= 0 && Math.abs(this.r[i] - POTS[this.now].r[i]) < NEAR) this.lock(i);
  }

  /** @private This height is as it should be. */
  lock(i) {
    if (this.locked[i]) return;
    const pot = POTS[this.now];
    this.locked[i] = true;
    this.level = -1;
    this.r[i] = pot.r[i];
    const done = this.locked.filter(Boolean).length;
    this.sound('collect', done);
    this.burst('star', this.wheel.x + pot.r[i], this.wheel.y - this.h * i / (N - 1), 5, 130);
    this.burst('star', this.wheel.x - pot.r[i], this.wheel.y - this.h * i / (N - 1), 5, 130);
    if (done < N) return;
    this.sound('found');
    this.kids[0].cheer(1.4);
    this.bubu.cheer();
    this.chat('ghita', LINES[this.now]);
    this.leaving = 0;
    this.held = true;
  }

  step(dt) {
    this.spin += dt * 5;
    if (this.leaving < 0) return;
    this.leaving += dt * 0.62;
    if (this.leaving < 1.15) return;
    this.leaving = -1;
    this.now++;
    this.game.ui.setCounter(`${this.now}/${POTS.length}`);
    if (this.now === POTS.length) {
      this.win(1.8);
      return;
    }
    this.r = this.r.map(() => 98);
    this.locked = this.r.map(() => false);
    this.held = false;
  }

  start() {
    super.start();
    this.game.ui.setCounter(`0/${POTS.length}`);
  }

  paint(c) {
    const { wheel, h, shelf } = this;
    this.stamp(c, 'disc', wheel.x, wheel.y);
    c.strokeStyle = 'rgba(90,50,24,.4)';
    c.lineWidth = 4;
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = this.spin + i * TAU / 3;
      c.moveTo(wheel.x + Math.cos(a) * 60, wheel.y + Math.sin(a) * 8);
      c.lineTo(wheel.x + Math.cos(a) * 196, wheel.y + Math.sin(a) * 26);
    }
    c.stroke();
    const place = i => ({ x: shelf.x + (i - 1) * shelf.step, y: shelf.y });
    for (let i = 0; i < this.now; i++) this.stamp(c, 'done' + i, place(i).x, place(i).y, shelf.k);
    if (this.now === POTS.length) {
      this.people(c);
      return;
    }
    if (this.hard) {
      // the model, in unpainted clay
      const p = place(this.now);
      this.glow(c, p.x, p.y - h * shelf.k * 0.5, 1.25, 1);
      c.save();
      c.translate(p.x, p.y);
      c.scale(shelf.k, shelf.k);
      this.clay(c, this.wanted[this.now]);
      c.restore();
    }
    if (this.leaving >= 0) {
      // it dries, gets its colours and flies to the shelf
      const u = clamp((this.leaving - 0.45) / 0.65, 0, 1);
      const e = u * u * (3 - 2 * u);
      const p = place(this.now);
      const kk = 1 + (shelf.k - 1) * e;
      this.stamp(c, 'done' + this.now, wheel.x + (p.x - wheel.x) * e, wheel.y + (p.y - wheel.y) * e - Math.sin(u * Math.PI) * 60, kk);
      this.people(c);
      return;
    }
    c.save();
    c.translate(wheel.x, wheel.y);
    this.clay(c, outline(this.r, h));
    // the wet stripes run round
    c.strokeStyle = 'rgba(255,226,196,.4)';
    c.lineWidth = 5;
    c.beginPath();
    for (let i = 0; i < 9; i++) {
      const y = -h * (0.06 + i * 0.105);
      const at = clamp(-y / h * (N - 1), 0, N - 1.001);
      const n = Math.floor(at);
      const r = this.r[n] + (this.r[n + 1] - this.r[n]) * (at - n);
      const x = Math.cos(this.spin * 0.9 + i * 2.1);
      if (Math.sin(this.spin * 0.9 + i * 2.1) < 0) continue;
      c.moveTo(x * r * 0.86, y);
      c.lineTo(x * r * 0.86 + (1 - Math.abs(x)) * 44 + 8, y + 3);
    }
    c.stroke();
    if (!this.hard) {
      c.strokeStyle = '#ffffff';
      c.lineWidth = 9;
      c.setLineDash([2, 18]);
      c.lineCap = 'round';
      c.stroke(this.wanted[this.now]);
      c.strokeStyle = '#c42b3a';
      c.lineWidth = 5;
      c.stroke(this.wanted[this.now]);
      c.setLineDash([]);
    }
    for (let i = 0; i < N; i++) {
      const y = -h * i / (N - 1);
      const r = this.r[i];
      for (const s of [-1, 1]) {
        c.fillStyle = this.locked[i] ? '#7fb24a' : i === this.level ? '#ffd23f' : '#ffffff';
        c.strokeStyle = this.locked[i] ? '#ffffff' : '#c42b3a';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(s * r, y, this.locked[i] ? 11 : 16 + Math.sin(this.time * 4 + i) * 1.5, 0, TAU);
        c.fill();
        c.stroke();
      }
    }
    c.restore();
    this.people(c);
  }

  /** @private Wet clay of any shape. */
  clay(c, path) {
    if (!this.wet) {
      const g = c.createLinearGradient(-160, 0, 170, 0);
      g.addColorStop(0, '#7a3f26');
      g.addColorStop(0.34, '#d58a5c');
      g.addColorStop(0.6, '#b8653c');
      g.addColorStop(1, '#6a321c');
      this.wet = g;
    }
    c.fillStyle = this.wet;
    c.fill(path);
  }

  /** @private */
  people(c) {
    this.kids[0].draw(c);
    this.bubu.draw(c);
  }
}
