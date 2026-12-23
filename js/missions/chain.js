/**
 * @file Mission: a chain of children carries the wood to the fire. Each one
 * hands it on where their arrow points; a touch turns them. The puddles
 * cannot be crossed.
 */

import { TAU } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { ball } from '../art/colour.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, paintStars, plant } from '../art/regions.js';
import { THINGS, draw } from '../art/things.js';
import { drawFire, paintHearth, paintLog } from '../art/yard.js';
import { Mission } from './mission.js';

/**
 * The places of the children (o) and the puddles (.). The wood comes in at
 * the first child of the first row, the fire is after the last of the last.
 */
const MAPS = [
  ['oo..', '.oo.', '..oo'],
  ['ooo.', 'o.oo', 'ooo.', '.ooo'],
  ['oooo', 'o.o.', 'oo.o', '.ooo'],
];
const HARD = [
  ['ooo.o', '.o.oo', 'oooo.', 'o.ooo'],
  ['oo.oo', '.ooo.', 'oo.oo', 'o.ooo', 'ooo.o'],
  ['ooooo', 'o.o.o', 'ooo.o', '.o.oo', 'ooo.o'],
];
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const WHO = ['sava', 'iva', 'petru', 'ghita', 'ilinca', 'luca', 'florica', 'traian'];
const LINES = ['Merge ca pe roate!', 'Uite ce frumos arde!', 'Ce echipă suntem!'];

export class Chain extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = WHO.map(who => new Kid(who, 0.46));
    this.bubu = new Bubu(120);
    this.maps = hard ? HARD : MAPS;
    this.round = -1;
    this.fire = 0.35;
    this.next();
    game.ui.showNote('Atinge copiii ca să-i întorci spre foc!');
  }

  get room() {
    return { wide: [1300, 740], tall: [880, 1240] };
  }

  /** @private */
  next() {
    this.round++;
    const map = this.maps[this.round];
    this.rows = map.length;
    this.cols = map[0].length;
    this.cells = [];
    let n = 0;
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const kid = map[y][x] === 'o';
        // every arrow starts wrong for a straight way down
        this.cells.push({ x, y, kid, dir: kid ? 2 + (x + y + this.round) % 2 : -1, shown: 0, who: kid ? (n++ * 3 + this.round) % WHO.length : 0, lit: false });
      }
    }
    this.cells.forEach(cell => { cell.shown = cell.dir; });
    this.logs = [];
    this.trace();
    if (this.edge) {
      this.places();
      this.game.stage.paintBack(c => this.paintBack(c));
    }
  }

  arrange(tall) {
    this.places();
    this.bubu.size = tall ? 165 : 130;
  }

  /** @private */
  places() {
    const { tall, cols, rows } = this;
    this.cw = tall ? Math.min(200, 840 / cols) : 178;
    this.ch = tall ? Math.min(215, 860 / rows) : Math.min(196, 620 / rows);
    this.ox = -(cols - 1) / 2 * this.cw;
    this.oy = (tall ? -40 : 20) - (rows - 1) / 2 * this.ch;
    this.size = Math.min(this.cw / 330, this.ch / 330);
    this.kids.forEach(kid => { kid.size = tall ? 0.6 : 0.5; });
    const a = this.spot({ x: 0, y: 0 });
    const b = this.spot({ x: cols - 1, y: rows - 1 });
    this.pile = tall ? { x: a.x, y: a.y - this.ch * 0.98 } : { x: a.x - this.cw * 1.05, y: a.y };
    this.hearth = tall ? { x: b.x, y: b.y + this.ch * 1.02 } : { x: b.x + this.cw * 1.1, y: b.y + 10 };
    this.bubu.put(tall ? this.hearth.x - 210 : this.hearth.x + 30, tall ? this.hearth.y + 20 : this.hearth.y - 150);
  }

  spot(cell) {
    return { x: this.ox + cell.x * this.cw, y: this.oy + cell.y * this.ch };
  }

  scenery(c, e) {
    const horizon = this.oy - this.ch * (this.tall ? 1.5 : 0.8);
    paintLand(c, e, { region: 'banat', horizon, light: LIGHTS.night, sunX: 0.16, sunY: 0.36, far: true, flowers: 0.2 });
    paintStars(c, e, horizon);
    c.save();
    c.translate(this.tall ? 250 : Math.min(e.right - 200, 620), horizon + 66);
    c.scale(0.8, 0.8);
    paintHome(c, 'banat', 'c');
    c.restore();
    plant(c, 'banat', e.left + 60, horizon + 80, 260, 'c1');
    const { hearth, pile } = this;
    // the light of the fire on the grass
    const g = c.createRadialGradient(hearth.x, hearth.y, 20, hearth.x, hearth.y, 520);
    g.addColorStop(0, 'rgba(255,180,90,.55)');
    g.addColorStop(1, 'rgba(255,160,80,0)');
    c.fillStyle = g;
    c.fillRect(hearth.x - 520, hearth.y - 520, 1040, 1040);
    for (const cell of this.cells) {
      const p = this.spot(cell);
      c.save();
      c.translate(p.x, p.y);
      if (cell.kid) {
        c.fillStyle = 'rgba(190,206,150,.26)';
        c.beginPath();
        c.ellipse(0, 6, this.cw * 0.47, this.ch * 0.34, 0, 0, TAU);
        c.fill();
      } else {
        c.fillStyle = 'rgba(30,40,56,.5)';
        c.beginPath();
        c.ellipse(0, 4, this.cw * 0.42, this.ch * 0.27, 0, 0, TAU);
        c.fill();
        c.fillStyle = ball(c, -20, -10, this.cw * 0.5, '#a9c4e0', '#4a6690');
        c.beginPath();
        c.ellipse(0, 0, this.cw * 0.39, this.ch * 0.23, 0, 0, TAU);
        c.fill();
        draw(c, `M${-this.cw * 0.2} -6q14 -7 28 0M0 14q16 -7 32 0`, null, 'rgba(255,255,255,.6)', 4);
      }
      c.restore();
    }
    for (const [x, y, k] of [[-10, 0, 1], [14, -30, 0.92], [-4, -58, 0.8]]) {
      c.save();
      c.translate(pile.x + x, pile.y + y + 30);
      c.scale(k * 0.8, k * 0.8);
      paintLog(c, 170);
      c.restore();
    }
    c.save();
    c.translate(hearth.x, hearth.y);
    paintHearth(c);
    c.restore();
  }

  paintings() {
    const plate = (c, on) => {
      c.fillStyle = on ? '#e5a72e' : '#5a6a86';
      c.beginPath();
      c.arc(0, 3, 40, 0, TAU);
      c.fill();
      c.fillStyle = on ? '#fff3c0' : '#e3e9f2';
      c.beginPath();
      c.arc(0, 0, 36, 0, TAU);
      c.fill();
      draw(c, 'M-22 -8H2V-23L28 0L2 23V8H-22Z', on ? '#c42b3a' : '#3f5f96');
    };
    return [
      this.picture('off', [-44, -44, 88, 90], 1, c => plate(c, false)),
      this.picture('on', [-44, -44, 88, 90], 1, c => plate(c, true)),
      this.picture('wood', [-50, -40, 100, 80], 0.9, THINGS.log),
      this.picture('halo', [-200, -200, 400, 400], 1, c => {
        const g = c.createRadialGradient(0, 0, 10, 0, 0, 200);
        g.addColorStop(0, 'rgba(255,200,110,.5)');
        g.addColorStop(1, 'rgba(255,170,80,0)');
        c.fillStyle = g;
        c.fillRect(-200, -200, 400, 400);
      }),
    ];
  }

  start() {
    super.start();
    this.game.ui.setCounter(`1/${this.maps.length}`);
  }

  /** @private Follows the arrows from the pile; the children on the way are lit. */
  trace() {
    this.cells.forEach(cell => { cell.lit = false; });
    this.way = [];
    let x = 0;
    let y = 0;
    for (;;) {
      const cell = x >= 0 && x < this.cols && y >= 0 && y < this.rows ? this.cells[y * this.cols + x] : null;
      if (!cell || !cell.kid || cell.lit) return false;
      cell.lit = true;
      this.way.push(cell);
      const [dx, dy] = DIRS[cell.dir];
      // out of the last place, towards the fire
      if (x === this.cols - 1 && y === this.rows - 1 && cell.dir === (this.tall ? 1 : 0)) return true;
      x += dx;
      y += dy;
    }
  }

  press(p) {
    if (this.bubu.hit(p, 0)) {
      this.bubu.cheer();
      return;
    }
    let best = null;
    let near = 1;
    for (const cell of this.cells) {
      if (!cell.kid) continue;
      const s = this.spot(cell);
      const d = Math.max(Math.abs(p.x - s.x) / (this.cw * 0.5), Math.abs(p.y - s.y + 24) / (this.ch * 0.52));
      if (d < near) {
        near = d;
        best = cell;
      }
    }
    if (!best) return;
    best.dir = (best.dir + 1) % 4;
    best.hop = 1;
    this.sound('hop');
    if (this.trace()) this.carry();
  }

  /** @private The way is whole: the wood goes from hand to hand. */
  carry() {
    this.held = true;
    this.pressed = false;
    this.sound('found');
    const points = [this.pile].concat(this.way.map(cell => {
      const s = this.spot(cell);
      return { x: s.x, y: s.y - 70 };
    }), { x: this.hearth.x, y: this.hearth.y - 40 });
    const speed = 5.2;
    this.logs = [0, 1, 2].map(i => ({ at: -i * 1.6, points, speed }));
    const seconds = (points.length - 1 + 3.2) / speed;
    this.way.forEach((cell, i) => this.later((i + 1) / speed, () => { cell.hop = 1; this.sound('knock'); }));
    this.later(seconds, () => {
      this.logs = [];
      this.chat('sava', LINES[this.round]);
      this.bubu.cheer();
      this.cells.forEach(cell => { cell.hop = 1; });
      if (this.round === this.maps.length - 1) {
        this.win(2.4);
        return;
      }
      this.later(1.7, () => {
        this.next();
        this.game.ui.setCounter(`${this.round + 1}/${this.maps.length}`);
        this.held = false;
      });
    });
  }

  step(dt) {
    for (const cell of this.cells) {
      cell.hop = Math.max(0, (cell.hop || 0) - dt * 2.4);
      // always the short way round, clockwise
      let d = cell.dir - cell.shown;
      while (d < -0.01) d += 4;
      while (d > 3.99) d -= 4;
      cell.shown += d * Math.min(1, dt * 14);
    }
    for (const log of this.logs) {
      const before = log.at;
      log.at += dt * log.speed;
      const end = log.points.length - 1;
      if (before < end && log.at >= end) {
        this.fire = Math.min(1.5, this.fire + 0.13);
        this.sound('flame', 2);
        this.burst('glow', this.hearth.x, this.hearth.y - 60, 8, 220);
      }
    }
  }

  paint(c) {
    const { hearth } = this;
    this.stamp(c, 'halo', hearth.x, hearth.y - 40, 0.8 + this.fire * 0.5 + Math.sin(this.time * 9) * 0.03);
    drawFire(c, hearth.x, hearth.y - 4, this.fire, this.time);
    this.bubu.draw(c);
    for (const cell of this.cells) {
      if (!cell.kid) continue;
      const s = this.spot(cell);
      const kid = this.kids[cell.who];
      const { hop, time } = kid;
      kid.put(s.x, s.y + 8);
      kid.hop = cell.hop;
      kid.time = time + cell.x * 1.3 + cell.y * 2.1;
      if (this.logs.length || this.done) kid.feel('glad', 0.3);
      kid.draw(c);
      kid.hop = hop;
      kid.time = time;
      this.stamp(c, cell.lit ? 'on' : 'off', s.x, s.y + 24, 0.92, cell.shown * Math.PI / 2);
    }
    for (const log of this.logs) {
      const end = log.points.length - 1;
      if (log.at < 0 || log.at >= end) continue;
      const i = Math.floor(log.at);
      const u = log.at - i;
      const a = log.points[i];
      const b = log.points[i + 1];
      this.stamp(c, 'wood', a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * 46, 1, u * 0.6);
    }
  }
}
