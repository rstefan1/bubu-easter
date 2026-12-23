/**
 * @file Mission: the garden is watered. The finger is held on a flower until
 * it opens, and the jug is filled again at the well. In the harder version
 * the water reaches the neighbours too: open ones close, closed ones open.
 */

import { TAU, approach } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { ball, mix } from '../art/colour.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, plant } from '../art/regions.js';
import { THINGS, draw } from '../art/things.js';
import { paintWell } from '../art/yard.js';
import { Mission, shuffle } from './mission.js';

const HEADS = ['#e23b4e', '#f2b51f', '#8a5ac8', '#f07aa0', '#3f86d0'];
/** How many flowers there are, and how many one jug is enough for. */
const EASY = [{ cols: 3, rows: 2, jug: 3 }, { cols: 4, rows: 3, jug: 4 }];
/** How many touches undo the harder gardens. */
const HARD = [2, 3, 5];
const LINES = ['Ce repede s-a deschis!', 'Uite și un fluture!', 'Cât le era de sete!', 'Miroase minunat!'];

/** A flower 170 tall, its foot in (0, 0): dry and bent, or open. */
function paintFlower(c, colour, kind, open) {
  const green = open ? '#4f9440' : '#8c9a5a';
  c.fillStyle = 'rgba(40,60,30,.25)';
  c.beginPath();
  c.ellipse(0, 2, 40, 10, 0, 0, TAU);
  c.fill();
  if (!open) {
    draw(c, 'M0 0Q-6 -60 18 -84Q42 -98 46 -72', null, green, 8);
    draw(c, 'M0 -14Q-34 -20 -44 -2Q-20 6 0 -10ZM0 -20Q28 -26 40 -6Q18 0 0 -14Z', green);
    // the head hangs, closed
    const dull = mix(colour, '#8a7a6a', 0.45);
    draw(c, 'M30 -76Q26 -44 46 -34Q66 -44 62 -76Q46 -86 30 -76Z', ball(c, 42, -62, 34, mix(dull, '#ffffff', 0.3), dull));
    draw(c, 'M30 -78Q46 -92 62 -78Q46 -66 30 -78Z', green);
    return;
  }
  draw(c, 'M0 0Q6 -50 0 -106', null, green, 9);
  draw(c, 'M0 -8Q-46 -26 -52 -64Q-14 -50 0 -14ZM0 -8Q46 -24 54 -58Q14 -46 0 -14Z', ball(c, 0, -40, 60, '#8cc65e', green));
  c.save();
  c.translate(0, -122);
  if (kind === 0) {
    // a tulip
    draw(c, 'M-40 -30Q-44 26 0 36Q44 26 40 -30L20 -10L0 -42L-20 -10Z', ball(c, -12, -10, 56, mix(colour, '#ffffff', 0.4), colour), mix(colour, '#3a1020', 0.25), 3);
    draw(c, 'M0 -36Q-16 0 0 32M0 -36Q16 0 0 32', null, mix(colour, '#ffffff', 0.4), 3);
  } else {
    const n = kind === 1 ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      c.save();
      c.rotate(a);
      c.fillStyle = ball(c, 18, -4, 34, mix(colour, '#ffffff', 0.5), colour);
      c.beginPath();
      c.ellipse(30, 0, 24, kind === 1 ? 11 : 19, 0, 0, TAU);
      c.fill();
      c.restore();
    }
    c.fillStyle = ball(c, -4, -4, 17, '#fff0a0', '#e09a1c');
    c.beginPath();
    c.arc(0, 0, 16, 0, TAU);
    c.fill();
  }
  c.restore();
}

export class Sprinkle extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = [new Kid('horia', 0.7, ['wave']), new Kid('crina', 0.64, ['wave'])];
    this.bubu = new Bubu(140);
    this.round = -1;
    this.water = 1;
    this.at = -1;
    this.last = 0;
    this.wings = [];
    this.jug = { x: 0, y: 0, tilt: 0 };
    this.next();
  }

  get room() {
    return { wide: [1300, 720], tall: [880, 1240] };
  }

  /** @private */
  next() {
    this.round++;
    const { cols, rows } = this.hard ? { cols: 3, rows: 3 } : EASY[this.round];
    this.cols = cols;
    this.rows = rows;
    this.beds = [];
    for (let i = 0; i < cols * rows; i++) this.beds.push({ open: this.hard ? 1 : 0, on: this.hard, kind: (i * 2 + this.round) % 3, colour: (i * 3 + this.round) % HEADS.length, x: 0, y: 0 });
    this.water = 1;
    if (this.hard) {
      // touched here and there: the same touches bring them back
      this.left = new Set();
      const all = this.beds.map((_, i) => i);
      shuffle(all).slice(0, HARD[this.round]).forEach(i => {
        this.left.add(i);
        this.near(i).forEach(n => { this.beds[n].on = !this.beds[n].on; });
      });
      this.beds.forEach(b => { b.open = b.on ? 1 : 0; });
      this.touches = 0;
    }
    if (this.edge) {
      this.places();
      this.game.stage.paintBack(c => this.paintBack(c));
    }
  }

  /** @private A flower and those beside it. */
  near(i) {
    const { cols, rows } = this;
    const x = i % cols;
    const y = Math.floor(i / cols);
    return [[x, y], [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows).map(([a, b]) => b * cols + a);
  }

  arrange(tall) {
    this.places();
    if (!this.started) Object.assign(this.jug, { x: this.well.x - (tall ? 130 : 150), y: this.well.y - 60 });
  }

  /** @private */
  places() {
    const { tall, cols, rows } = this;
    const turned = tall && cols > 3;
    const [nx, ny] = turned ? [rows, cols] : [cols, rows];
    this.dx = Math.min(250, (tall ? 800 : 760) / nx);
    this.dy = Math.min(tall ? 230 : 210, (tall ? 860 : 620) / ny);
    this.k = Math.min(1.25, this.dy / 178);
    const cx = tall ? 0 : -40;
    const cy = tall ? -110 : 22;
    this.beds.forEach((b, i) => {
      const [col, row] = turned ? [Math.floor(i / cols), i % cols] : [i % cols, Math.floor(i / cols)];
      b.x = cx + (col - (nx - 1) / 2) * this.dx;
      b.y = cy + (row - (ny - 1) / 2) * this.dy + 80 * this.k;
    });
    this.well = tall ? { x: 250, y: 600, k: 0.9 } : { x: 520, y: 130, k: 1 };
    this.kids[0].size = tall ? 0.84 : 0.76;
    this.kids[1].size = tall ? 0.76 : 0.68;
    this.bubu.size = tall ? 180 : 150;
    this.kids[0].put(tall ? -330 : -550, tall ? 600 : 180);
    this.kids[1].put(tall ? -190 : -480, tall ? 620 : 330);
    this.bubu.put(tall ? 0 : 480, tall ? 624 : 330);
    this.box = { x: cx, y: cy, w: nx * this.dx, h: ny * this.dy };
  }

  scenery(c, e) {
    const { tall, box, well } = this;
    const horizon = tall ? box.y - box.h / 2 - 110 : -250;
    paintLand(c, e, { region: 'transilvania', horizon, light: LIGHTS.day, sunX: 0.2, sunY: 0.3, far: true, flowers: 0.4 });
    c.save();
    c.translate(tall ? -250 : -520, horizon + 60);
    c.scale(0.82, 0.82);
    paintHome(c, 'transilvania', 's');
    c.restore();
    plant(c, 'transilvania', tall ? 330 : 560, horizon + 56, 230, 's1');
    // the beds of earth
    for (const b of this.beds) {
      const w = this.dx * 0.44;
      const h = this.dy * 0.2;
      c.fillStyle = '#6a4630';
      c.beginPath();
      c.ellipse(b.x, b.y + 6, w, h, 0, 0, TAU);
      c.fill();
      c.fillStyle = ball(c, b.x, b.y, w, '#a87650', '#7a5236');
      c.beginPath();
      c.ellipse(b.x, b.y, w, h, 0, 0, TAU);
      c.fill();
    }
    if (this.hard) return;
    c.save();
    c.translate(well.x, well.y);
    c.scale(well.k, well.k);
    paintWell(c);
    c.restore();
  }

  paintings() {
    const jobs = [this.picture('jug', [-54, -52, 110, 104], 1.3, THINGS.jug)];
    const seen = {};
    // only the flowers there will be, in both gardens
    (this.hard ? HARD : EASY).forEach((g, round) => {
      const n = this.hard ? 9 : g.cols * g.rows;
      for (let i = 0; i < n; i++) seen[`${(i * 3 + round) % HEADS.length}-${(i * 2 + round) % 3}`] = true;
    });
    Object.keys(seen).forEach(key => {
      const [colour, kind] = key.split('-').map(Number);
      if (!seen['dry' + colour]) {
        seen['dry' + colour] = true;
        jobs.push(this.picture('dry' + colour, [-60, -110, 134, 126], 1.2, c => paintFlower(c, HEADS[colour], 0, false)));
      }
      jobs.push(this.picture('open' + key, [-62, -186, 124, 202], 1.2, c => paintFlower(c, HEADS[colour], kind, true)));
    });
    return jobs;
  }

  start() {
    super.start();
    this.tell();
  }

  /** @private */
  tell() {
    this.game.ui.showNote(this.hard ? 'Apa trece și la vecine! Deschide-le pe toate.' : 'Ține degetul pe o floare ca s-o stropești!');
    this.count();
  }

  /** @private */
  count() {
    this.game.ui.setCounter(`${this.beds.filter(b => b.on).length}/${this.beds.length}`);
  }

  /** @private The flower under the finger, or -1. */
  under(p) {
    return this.beds.findIndex(b => Math.abs(p.x - b.x) < this.dx * 0.5 && p.y < b.y + this.dy * 0.2 && p.y > b.y - this.dy * 0.8);
  }

  press(p) {
    const { well } = this;
    if (!this.hard && Math.abs(p.x - well.x) < 130 && p.y < well.y + 30 && p.y > well.y - 270) {
      if (this.water > 0.97) return;
      this.water = 1;
      this.sound('splash');
      this.burst('drop', well.x, well.y - 90, 12, 260, 0.7, 700);
      Object.assign(this.jug, { x: well.x - 120, y: well.y - 80 });
      this.game.ui.showNote('Ulciorul e plin. Mai departe!');
      return;
    }
    const i = this.under(p);
    if (i < 0) {
      const kid = this.kids.find(k => k.hit(p, 0));
      if (kid) kid.cheer(1);
      else if (this.bubu.hit(p)) {
        // a few drops for her as well
        this.bubu.cheer();
        this.sound('splash');
        this.burst('drop', this.bubu.x, this.bubu.y - 130, 9, 200, 0.6, 700);
      }
      return;
    }
    if (this.hard) this.touch(i);
    else this.at = i;
  }

  drag(p) {
    if (!this.hard && this.at >= 0) this.at = this.under(p);
  }

  release() {
    this.at = -1;
  }

  /** @private The harder version: this flower and its neighbours change. */
  touch(i) {
    const b = this.beds[i];
    Object.assign(this.jug, { x: b.x + 70, y: b.y - 190 * this.k, tilt: 1 });
    this.burst('drop', b.x, b.y - 130, 12, 230, 0.6, 700);
    this.sound('splash');
    this.near(i).forEach(n => { this.beds[n].on = !this.beds[n].on; });
    if (this.left.has(i)) this.left.delete(i);
    else this.left.add(i);
    this.touches++;
    this.count();
    this.later(0.12, () => this.sound('collect', this.beds.filter(q => q.on).length - 2));
    if (this.beds.every(q => q.on)) this.garden();
    else if (this.touches === 14) this.chat('horia', 'Îți arăt eu unde: urmărește lumina!');
  }

  /** @private Everything is in flower. */
  garden() {
    this.held = true;
    this.at = -1;
    this.pressed = false;
    this.sound('found');
    this.beds.forEach((b, i) => this.later(i * 0.06, () => this.burst('petal', b.x, b.y - 110 * this.k, 4, 150)));
    this.kids.forEach(kid => kid.cheer(1.8));
    this.bubu.cheer(1.8);
    if (this.round === (this.hard ? HARD : EASY).length - 1) {
      this.chat('horia', 'Toată grădina e în floare! Acum o stropim pe Crina!');
      this.later(1.2, () => {
        this.sound('splash');
        this.sound('giggle', 2);
        this.burst('drop', this.kids[1].x, this.kids[1].y - 230, 18, 280, 0.8, 700);
        this.kids[1].cheer(2);
      });
      this.win(3.2);
      return;
    }
    this.chat('horia', this.hard ? 'Ai prins șmecheria! Mai grea, acum!' : 'Mai e o grădină! Și acolo le e sete.');
    this.later(2.2, () => {
      this.next();
      this.held = false;
      this.tell();
    });
  }

  step(dt) {
    const { jug, beds } = this;
    for (const w of this.wings) w.t += dt;
    if (this.hard) {
      jug.tilt = approach(jug.tilt, 0, 1.6, dt);
      for (const b of beds) b.open = approach(b.open, b.on ? 1 : 0, 7, dt);
      return;
    }
    const b = beds[this.at];
    if (!b || this.held) {
      jug.tilt = approach(jug.tilt, 0, 8, dt);
      return;
    }
    jug.x = approach(jug.x, b.x + 66, 12, dt);
    jug.y = approach(jug.y, b.y - 200 * this.k, 12, dt);
    if (this.water <= 0) {
      jug.tilt = approach(jug.tilt, 1, 8, dt);
      if (!this.dry) {
        this.dry = true;
        this.sound('oops');
        this.chat('horia', 'S-a golit ulciorul! Atinge fântâna.');
      }
      return;
    }
    this.dry = false;
    if (b.on) {
      jug.tilt = approach(jug.tilt, 0, 8, dt);
      return;
    }
    jug.tilt = approach(jug.tilt, 1, 9, dt);
    if (jug.tilt < 0.6) return;
    b.open += dt * 0.95;
    this.water -= dt * 0.95 / EASY[this.round].jug;
    if (this.time - this.last > 0.16) {
      this.last = this.time;
      this.sound('pour', b.open * 4);
      this.burst('drop', b.x + 8, b.y - 150 * this.k, 3, 90, 0.5, 600);
    }
    if (b.open < 1) return;
    b.open = 1;
    b.on = true;
    const n = beds.filter(q => q.on).length;
    this.sound('collect', n);
    this.burst('petal', b.x, b.y - 120 * this.k, 8, 200);
    this.count();
    // not to stay dry in the middle of a flower
    if (this.water < 0.06) this.water = 0;
    if (n % 3 === 2) this.wings.push({ x: b.x, y: b.y - 170 * this.k, t: 0, colour: n % 2 });
    if (n === beds.length) this.garden();
    else if (n % 3 === 1) this.chat('horia', LINES[Math.floor(n / 3) % LINES.length]);
  }

  paint(c) {
    const { beds, jug, k, well } = this;
    const idle = this.started && !this.held && !this.done;
    if (idle && !this.hard) {
      if (this.water <= 0) this.glow(c, well.x, well.y - 110, 1.5);
      else if (this.at < 0) {
        const b = beds.find(q => !q.on);
        if (b) this.glow(c, b.x, b.y - 60 * k, 0.9);
      }
    }
    if (idle && this.hard && this.touches >= 14) this.left.forEach(i => this.glow(c, beds[i].x, beds[i].y - 60 * k, 0.9));
    beds.forEach((b, i) => {
      const u = b.open;
      const sway = Math.sin(this.time * 1.6 + i) * 0.035;
      if (u < 0.98) {
        c.globalAlpha = 1 - u * u;
        this.stamp(c, 'dry' + b.colour, b.x, b.y, k, sway);
      }
      if (u > 0.05) {
        c.globalAlpha = Math.min(1, u * 1.4);
        const grow = k * (0.55 + 0.45 * u);
        this.stamp(c, `open${b.colour}-${b.kind}`, b.x, b.y, grow, sway);
      }
      c.globalAlpha = 1;
    });
    for (const w of this.wings) {
      const x = w.x + Math.sin(w.t * 0.9) * 130;
      const y = w.y - 30 + Math.sin(w.t * 1.7) * 40;
      const flap = Math.abs(Math.sin(w.t * 9)) * 0.8 + 0.2;
      for (const s of [-1, 1]) {
        c.fillStyle = w.colour ? '#f0a030' : '#6a8ae0';
        c.beginPath();
        c.ellipse(x + s * 12 * flap, y - 5, 13 * flap, 15, s * 0.5, 0, TAU);
        c.ellipse(x + s * 9 * flap, y + 11, 9 * flap, 10, 0, 0, TAU);
        c.fill();
      }
      c.fillStyle = '#4a3020';
      c.fillRect(x - 2, y - 14, 4, 30);
    }
    this.kids[0].draw(c);
    this.kids[1].draw(c);
    this.bubu.draw(c);
    if (this.done) return;
    if (!this.hard || jug.tilt > 0.05) {
      this.stamp(c, 'jug', jug.x, jug.y, 1.15, -jug.tilt * 0.95);
      if (jug.tilt > 0.6 && (this.hard || this.water > 0) && !this.held) {
        c.strokeStyle = 'rgba(120,200,240,.85)';
        c.lineWidth = 7;
        c.lineCap = 'round';
        c.beginPath();
        for (const d of [-9, 0, 9]) {
          c.moveTo(jug.x - 56 + d * 0.3, jug.y - 14);
          c.quadraticCurveTo(jug.x - 72 + d, jug.y + 20, jug.x - 72 + d * 2.4, jug.y + 96);
        }
        c.stroke();
      }
      if (this.hard) return;
      // how much water is left
      c.fillStyle = 'rgba(30,60,90,.35)';
      c.fillRect(jug.x + 52, jug.y - 44, 16, 92);
      c.fillStyle = this.water > 0.3 ? '#58b4e8' : '#e06a5a';
      const h = 88 * Math.max(0, this.water);
      c.fillRect(jug.x + 54, jug.y + 46 - h, 12, h);
    }
  }
}
