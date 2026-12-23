/**
 * @file Mission: the light goes from candle to candle, along the paths of
 * the valley. In the harder version every child gives it only once, so one
 * way through all of them must be found.
 */

import { TAU, approach } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, paintParish, paintStars, plant } from '../art/regions.js';
import { draw } from '../art/things.js';
import { Mission } from './mission.js';

/** Children in columns and rows, and the paths between them. The light starts at the first. */
const EASY = [
  { cols: 3, rows: 2, ways: [[0, 1], [1, 2], [1, 4], [3, 4], [4, 5]] },
  { cols: 4, rows: 3, ways: [[0, 1], [0, 4], [1, 5], [2, 3], [2, 6], [3, 7], [4, 8], [5, 6], [5, 9], [6, 10], [7, 11], [8, 9]] },
];
/** Found by a program: there are one or two ways through all of them. */
const HARD = [
  { cols: 3, rows: 3, ways: [[0, 1], [0, 3], [0, 4], [1, 2], [1, 4], [2, 4], [2, 5], [3, 4], [4, 7], [5, 8], [6, 7], [7, 8]] },
  { cols: 4, rows: 3, ways: [[0, 1], [0, 4], [1, 2], [1, 5], [2, 6], [3, 6], [3, 7], [4, 5], [4, 8], [5, 6], [5, 8], [5, 9], [6, 7], [6, 10], [7, 11], [8, 9], [10, 11]] },
  { cols: 5, rows: 3, ways: [[0, 1], [0, 5], [1, 6], [1, 7], [2, 3], [2, 7], [3, 4], [3, 8], [4, 8], [4, 9], [5, 6], [6, 7], [6, 11], [7, 11], [7, 12], [8, 9], [8, 13], [9, 14], [10, 11], [11, 12], [12, 13], [13, 14]] },
];
const WHO = ['ana', 'casian', 'domnica', 'ilinca', 'ghita', 'florica', 'sava', 'luca', 'ionut'];

export class Light extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = WHO.map(who => new Kid(who, 0.5));
    this.bubu = new Bubu(120);
    this.levels = hard ? HARD : EASY;
    this.round = -1;
    this.finger = null;
    this.next();
    game.ui.showNote(hard ? 'Fiecare dă lumina o singură dată. Trage un drum pe la toți!' : 'Trage lumina Anei până la copilul de lângă ea!');
  }

  get room() {
    return { wide: [1300, 740], tall: [880, 1260] };
  }

  /** @private */
  next() {
    this.round++;
    const level = this.levels[this.round];
    this.spots = [];
    for (let i = 0; i < level.cols * level.rows; i++) this.spots.push({ x: 0, y: 0, lit: i === 0, glow: i === 0 ? 1 : 0, hop: 0, who: i ? 1 + (i * 3 + this.round) % (WHO.length - 1) : 0 });
    /** The way of the light so far, in the harder version. */
    this.path = [0];
    this.from = -1;
    this.given = [];
    if (this.edge) {
      this.places();
      this.game.stage.paintBack(c => this.paintBack(c));
    }
  }

  arrange(tall) {
    this.places();
  }

  /** @private */
  places() {
    const { tall } = this;
    const { cols, rows } = this.levels[this.round];
    const [nx, ny] = tall ? [rows, cols] : [cols, rows];
    const dx = Math.min(tall ? 300 : 290, (tall ? 800 : 1160) / nx);
    const dy = Math.min(tall ? 290 : 250, (tall ? 980 : 600) / ny);
    this.size = Math.min(0.64, dy / 360, dx / 260);
    this.spots.forEach((s, i) => {
      const a = i % cols;
      const b = Math.floor(i / cols);
      const [col, row] = tall ? [b, a] : [a, b];
      // not quite in line, like people in a valley
      s.x = (col - (nx - 1) / 2) * dx + ((i * 37) % 5 - 2) * 9;
      s.y = 150 + (row - (ny - 1) / 2) * dy + ((i * 53) % 5 - 2) * 7;
    });
    this.kids.forEach(kid => { kid.size = this.size; });
    this.bubu.size = 175 * this.size;
  }

  scenery(c, e) {
    const { tall } = this;
    const horizon = Math.min(...this.spots.map(s => s.y)) - 330 * this.size - (tall ? 60 : 0);
    paintLand(c, e, { region: 'bucovina', horizon, light: LIGHTS.night, sunX: 0.14, sunY: 0.36, far: true, flowers: 0.15 });
    paintStars(c, e, horizon);
    c.save();
    c.translate(tall ? 230 : 460, horizon + 46);
    c.scale(0.72, 0.72);
    paintParish(c, 'bucovina');
    c.restore();
    for (const x of tall ? [-300] : [-420, -120]) {
      c.save();
      c.translate(x, horizon + 34);
      c.scale(0.56, 0.56);
      paintHome(c, 'bucovina', 'l' + x);
      c.restore();
    }
    plant(c, 'bucovina', e.left + 50, horizon + 70, 230, 'l1');
    plant(c, 'bucovina', e.right - 30, horizon + 90, 260, 'l2');
    // the paths
    for (const [w, colour] of [[40, 'rgba(20,28,40,.55)'], [30, '#8d8468']]) {
      for (const [a, b] of this.levels[this.round].ways) {
        const p = this.spots[a];
        const q = this.spots[b];
        draw(c, `M${p.x} ${p.y}L${q.x} ${q.y}`, null, colour, w);
      }
    }
    for (const s of this.spots) {
      c.fillStyle = '#8d8468';
      c.beginPath();
      c.ellipse(s.x, s.y, 120 * this.size, 44 * this.size, 0, 0, TAU);
      c.fill();
    }
  }

  paintings() {
    return [
      this.picture('halo', [-200, -200, 400, 400], 1, c => {
        const g = c.createRadialGradient(0, 0, 8, 0, 0, 200);
        g.addColorStop(0, 'rgba(255,226,140,.62)');
        g.addColorStop(0.4, 'rgba(255,196,90,.26)');
        g.addColorStop(1, 'rgba(255,170,70,0)');
        c.fillStyle = g;
        c.fillRect(-200, -200, 400, 400);
      }),
      this.picture('stick', [-12, -4, 24, 78], 1.2, c => {
        draw(c, 'M-8 0H8V66H-8Z', '#fff1cf', '#d9a55a', 2);
        draw(c, 'M-10 44H10V54H-10Z', '#c42b3a');
        draw(c, 'M0 0V-4', null, '#4a3020', 3);
      }),
      this.picture('flame', [-14, -34, 28, 40], 2, c => {
        draw(c, 'M0 -30C12 -12 11 4 0 4C-11 4 -12 -12 0 -30Z', '#ffb03a');
        draw(c, 'M0 -16C6 -6 5 2 0 2C-5 2 -6 -6 0 -16Z', '#fff3b0');
      }),
    ];
  }

  start() {
    super.start();
    this.count();
  }

  /** @private */
  count() {
    this.game.ui.setCounter(`${this.spots.filter(s => s.lit).length}/${this.spots.length}`);
  }

  /** @private The child under the finger, or -1. */
  under(p, reach = 1) {
    let best = -1;
    let near = Math.max(62, 150 * this.size) * reach;
    this.spots.forEach((s, i) => {
      const d = Math.hypot(p.x - s.x, (p.y - s.y + 130 * this.size) * 0.7);
      if (d < near) {
        near = d;
        best = i;
      }
    });
    return best;
  }

  /** @private */
  joined(a, b) {
    return this.levels[this.round].ways.some(([p, q]) => p === a && q === b || p === b && q === a);
  }

  press(p) {
    const i = this.under(p);
    if (i < 0) return;
    if (!this.spots[i].lit) {
      this.sound('oops');
      this.chat('ana', 'Aici e întuneric. Pornește de la o lumânare aprinsă!');
      return;
    }
    if (this.hard) this.undo(i);
    this.from = i;
    this.finger = p;
    this.sound('flame', 0);
  }

  /** @private In the harder version the light can be led back. */
  undo(i) {
    const at = this.path.indexOf(i);
    if (at < 0 || at === this.path.length - 1) return;
    for (const n of this.path.splice(at + 1)) this.spots[n].lit = false;
    this.sound('whoosh');
    this.count();
  }

  drag(p) {
    if (this.from < 0) return;
    this.finger = p;
    const i = this.under(p, 0.72);
    if (i < 0 || i === this.from) return;
    if (this.hard && this.path.length > 1 && i === this.path[this.path.length - 2]) {
      this.undo(i);
      this.from = i;
      return;
    }
    if (!this.joined(this.from, i)) return;
    const s = this.spots[i];
    if (s.lit) {
      if (!this.hard) this.from = i;
      return;
    }
    s.lit = true;
    s.hop = 1;
    if (this.hard) this.path.push(i);
    else this.given.push([this.from, i]);
    this.from = i;
    const lit = this.spots.filter(q => q.lit).length;
    this.sound('collect', lit - 2);
    this.burst('glow', s.x, s.y - 150 * this.size, 7, 150);
    this.count();
    if (lit === this.spots.length) this.all();
    else if (lit === 3 && !this.round) this.game.ui.showNote(this.hard ? 'Dacă te-ai încurcat, atinge un copil de pe drum și ia-o de acolo.' : 'Poți trage lumina mai departe, din copil în copil!');
  }

  release() {
    this.finger = null;
    const { from } = this;
    this.from = -1;
    if (!this.hard || from < 0 || this.held) return;
    // nobody left to give it to?
    const end = this.path[this.path.length - 1];
    if (!this.spots.some((s, i) => !s.lit && this.joined(end, i))) this.chat('ana', 'De aici nu mai avem cui s-o dăm. Dă înapoi puțin!');
  }

  /** @private */
  all() {
    this.finger = null;
    this.from = -1;
    this.pressed = false;
    this.held = true;
    this.sound('found');
    this.spots.forEach((s, i) => this.later(0.1 + i * 0.05, () => { s.hop = 1; }));
    this.bubu.cheer();
    if (this.round === this.levels.length - 1) {
      this.chat('ana', 'Veniți de primiți lumină!');
      this.win(3);
      return;
    }
    this.chat('ana', 'Ce frumos! Mai departe sunt și mai mulți.');
    this.later(2.2, () => {
      this.next();
      this.count();
      this.held = false;
      this.game.ui.showNote(this.hard ? 'Caută drumul care trece pe la toți!' : 'Aprinde toate lumânările din vale!');
    });
  }

  step(dt) {
    for (const s of this.spots) {
      s.glow = approach(s.glow, s.lit ? 1 : 0, 4, dt);
      s.hop = Math.max(0, s.hop - dt * 2);
    }
  }

  paint(c) {
    const { size, spots } = this;
    // the paths the light has already gone
    c.lineCap = 'round';
    c.strokeStyle = '#ffd76a';
    c.lineWidth = 11;
    c.beginPath();
    const line = (a, b) => {
      c.moveTo(spots[a].x, spots[a].y);
      c.lineTo(spots[b].x, spots[b].y);
    };
    if (this.hard) for (let i = 1; i < this.path.length; i++) line(this.path[i - 1], this.path[i]);
    else for (const [a, b] of this.given) line(a, b);
    c.stroke();
    spots.forEach((s, i) => {
      if (s.glow > 0.03) {
        c.globalAlpha = s.glow;
        this.stamp(c, 'halo', s.x, s.y - 120 * size, size * 1.7 * (1 + Math.sin(this.time * 6 + i) * 0.03));
        c.globalAlpha = 1;
      }
    });
    if (this.started && !this.held && this.from < 0 && !this.done) {
      const at = this.hard ? this.path[this.path.length - 1] : spots.findIndex((s, i) => s.lit && spots.some((q, k) => !q.lit && this.joined(i, k)));
      if (at >= 0) this.glow(c, spots[at].x, spots[at].y, 1.5 * size, 0.4);
    }
    for (const i of spots.map((_, n) => n).sort((a, b) => spots[a].y - spots[b].y)) {
      const s = spots[i];
      const kid = this.kids[s.who];
      const { hop, time } = kid;
      kid.put(s.x, s.y);
      kid.hop = s.hop;
      kid.time = time + i * 1.7;
      kid.moodLeft = 0;
      if (s.lit) kid.feel('glad', 0.2);
      // in the dark until the light comes
      c.globalAlpha = 0.5 + 0.5 * s.glow;
      kid.draw(c);
      const y = s.y - 128 * size - kid.height * 70 * size;
      this.stamp(c, 'stick', s.x + 58 * size, y, 1.15 * size);
      c.globalAlpha = 1;
      if (s.glow > 0.3) this.stamp(c, 'flame', s.x + 58 * size, y - 4, 1.5 * size * s.glow, Math.sin(this.time * 6 + i * 2) * 0.1);
      kid.hop = hop;
      kid.time = time;
      if (!i) {
        this.bubu.put(s.x - 125 * size, s.y + 24 * size);
        this.bubu.draw(c);
      }
    }
    if (this.finger && this.from >= 0) {
      const a = spots[this.from];
      const { x, y } = this.finger;
      c.strokeStyle = 'rgba(255,220,120,.75)';
      c.lineWidth = 9;
      c.setLineDash([4, 18]);
      c.beginPath();
      c.moveTo(a.x + 58 * size, a.y - 132 * size);
      c.lineTo(x, y);
      c.stroke();
      c.setLineDash([]);
      this.stamp(c, 'halo', x, y, 0.5);
      this.stamp(c, 'flame', x, y + 10, 1.4, Math.sin(this.time * 9) * 0.12);
    }
  }
}
