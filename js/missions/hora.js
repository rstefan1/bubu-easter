/**
 * @file Mission: everybody into the hora. Arrows are put one after the other,
 * then Bubu follows them over the grass and brings along every child she
 * passes. The harder version has tables on the way and only as many arrows
 * as the shortest way needs.
 */

import { TAU } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { mix, vertical } from '../art/colour.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, plant } from '../art/regions.js';
import { draw } from '../art/things.js';
import { Mission, byDepth, ring } from './mission.js';

/** B: Bubu, k: a child, #: a table; `max`: how many arrows there are. The shortest ways: 5, 7, 11 and 10, 12, 13. */
const EASY = [
  { map: ['.....', 'B....', '..k..', '....k'], max: 8 },
  { map: ['B.k..', '.....', '..k..', '....k'], max: 9 },
  { map: ['k...k', '.....', 'B....', '..k..'], max: 12 },
];
const HARD = [
  { map: ['B.#.k', '..#..', 'k....', '..#.k'], max: 10 },
  { map: ['#k..k', '..#..', 'k#B#k', '..k..'], max: 12 },
  { map: ['k.#k.', '..#..', 'B...k', '#k#..'], max: 13 },
];
const COLS = 5;
const ROWS = 4;
/** Right, down, left, up. */
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const WHO = ['catinca', 'mariuca', 'costache', 'lia', 'traian', 'iva'];

export class Hora extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = WHO.map(who => new Kid(who, 0.4, ['shy', 'stepA', 'stepB']));
    this.bubu = new Bubu(110);
    this.levels = hard ? HARD : EASY;
    this.round = -1;
    this.steps = [];
    /** The step Bubu is at while she runs, or -1. */
    this.run = -1;
    this.fails = 0;
    this.dance = 0;
    this.next();
  }

  get room() {
    return { wide: [1300, 720], tall: [880, 1310] };
  }

  /** @private */
  next() {
    this.round++;
    const { map, max } = this.levels[this.round];
    this.max = max;
    this.steps = [];
    this.run = -1;
    this.fails = 0;
    this.shy = [];
    this.tables = [];
    map.forEach((row, y) => row.split('').forEach((q, x) => {
      if (q === 'B') this.home = { x, y };
      if (q === '#') this.tables.push({ x, y });
      if (q === 'k') this.shy.push({ x, y, kid: this.kids[this.shy.length], with: false });
    }));
    this.at = { x: this.home.x, y: this.home.y };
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
    this.cw = tall ? 168 : 146;
    this.ch = tall ? 152 : 150;
    this.grid = tall ? { x: -this.cw * COLS / 2, y: -500 } : { x: -640, y: -270 };
    this.size = tall ? 0.48 : 0.46;
    this.kids.forEach(kid => { kid.size = this.size; });
    this.bubu.size = tall ? 130 : 122;
    this.standBubu();
    this.shy.forEach(s => {
      const p = this.cell(s);
      if (!s.with) s.kid.put(p.x, p.y);
    });
    // the arrows to choose from, the row of the chosen ones, the start
    this.per = tall ? 7 : 5;
    this.slot = tall ? { x: -354, y: 198, step: 118 } : { x: 190, y: -222, step: 96 };
    const r = tall ? 60 : 54;
    const cx = tall ? -210 : 255;
    const cy = tall ? 548 : 240;
    const d = tall ? 128 : 116;
    this.pads = [{ x: cx + d, y: cy + d * 0.28, dir: 0, r }, { x: cx, y: cy + d * 0.28, dir: 1, r }, { x: cx - d, y: cy + d * 0.28, dir: 2, r }, { x: cx, y: cy - d * 0.72, dir: 3, r }];
    this.go = tall ? { x: 290, y: 530, r: 82 } : { x: 545, y: 190, r: 70 };
    this.wipe = tall ? { x: 110, y: 582, r: 46 } : { x: 545, y: 318, r: 40 };
  }

  /** @private The middle of a square, where the feet are. */
  cell(q) {
    return { x: this.grid.x + (q.x + 0.5) * this.cw, y: this.grid.y + (q.y + 0.78) * this.ch };
  }

  /** @private */
  standBubu() {
    const p = this.cell(this.at);
    this.bubu.put(p.x, p.y + 6);
  }

  scenery(c, e) {
    const { tall, grid, cw, ch } = this;
    const horizon = grid.y - (tall ? 70 : 24);
    paintLand(c, e, { region: 'moldova', horizon, light: LIGHTS.day, sunX: 0.84, sunY: 0.3, far: true });
    c.save();
    c.translate(tall ? -270 : 330, horizon + 30);
    c.scale(0.66, 0.66);
    paintHome(c, 'moldova', 'h');
    c.restore();
    plant(c, 'moldova', tall ? 350 : 570, horizon + 26, 200, 'h1');
    // the yard, in squares of cut grass
    draw(c, `M${grid.x - 12} ${grid.y - 12}H${grid.x + cw * COLS + 12}V${grid.y + ch * ROWS + 12}H${grid.x - 12}Z`, '#5f9a43');
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        c.fillStyle = (x + y) % 2 ? '#b4dc7c' : '#a2d068';
        c.fillRect(grid.x + x * cw + 2, grid.y + y * ch + 2, cw - 4, ch - 4);
      }
    }
    for (const t of this.tables) {
      const p = this.cell(t);
      c.fillStyle = 'rgba(40,70,30,.3)';
      c.beginPath();
      c.ellipse(p.x, p.y + 10, cw * 0.42, 14, 0, 0, TAU);
      c.fill();
      for (const s of [-1, 1]) draw(c, `M${p.x + s * cw * 0.32} ${p.y - 50}V${p.y + 8}`, null, '#6e4526', 12);
      draw(c, `M${p.x - cw * 0.42} ${p.y - 76}H${p.x + cw * 0.42}V${p.y - 34}H${p.x - cw * 0.42}Z`, '#fffdf6', '#d9c8ae', 3);
      draw(c, `M${p.x - cw * 0.4} ${p.y - 42}H${p.x + cw * 0.4}`, null, '#c42b3a', 5);
      for (const [dx, colour] of [[-34, '#c8283a'], [-8, '#efb928'], [18, '#2f74b8']]) {
        c.fillStyle = colour;
        c.beginPath();
        c.ellipse(p.x + dx, p.y - 82, 11, 14, 0, 0, TAU);
        c.fill();
      }
    }
    // the board of the arrows
    const { slot, per } = this;
    const rows = Math.ceil((this.max + (this.hard ? 2 : 0)) / per);
    draw(c, `M${slot.x - slot.step * 0.62} ${slot.y - slot.step * 0.62}h${slot.step * (per + 0.24)}v${slot.step * (rows + 0.24)}h${-slot.step * (per + 0.24)}Z`, '#fff6e2', '#e5a72e', 6);
  }

  paintings() {
    const arrow = (c, r, on) => {
      c.fillStyle = on ? '#8f1f30' : '#1c3f6e';
      c.beginPath();
      c.arc(0, r * 0.08, r, 0, TAU);
      c.fill();
      c.fillStyle = vertical(c, -r, r, on ? ['#f2737a', '#c42b3a'] : ['#6fb0e6', '#2f6fb8']);
      c.beginPath();
      c.arc(0, 0, r * 0.94, 0, TAU);
      c.fill();
      c.save();
      c.scale(r / 50, r / 50);
      draw(c, 'M-28 -10H4V-28L32 0L4 28V10H-28Z', '#ffffff');
      c.restore();
    };
    return [
      this.picture('arrow', [-52, -52, 104, 110], 1.2, c => arrow(c, 50, false)),
      this.picture('now', [-52, -52, 104, 110], 1, c => arrow(c, 50, true)),
      this.picture('go', [-52, -52, 104, 112], 1.7, c => {
        c.fillStyle = '#2f6e2f';
        c.beginPath();
        c.arc(0, 5, 50, 0, TAU);
        c.fill();
        c.fillStyle = vertical(c, -48, 48, ['#8ed06a', '#4a9a3c']);
        c.beginPath();
        c.arc(0, 0, 48, 0, TAU);
        c.fill();
        draw(c, 'M-14 -24L26 0L-14 24Z', '#ffffff', '#ffffff', 8);
      }),
      this.picture('wipe', [-52, -52, 104, 110], 0.9, c => {
        c.fillStyle = mix('#c98f2c', '#6e4526', 0.3);
        c.beginPath();
        c.arc(0, 4, 50, 0, TAU);
        c.fill();
        c.fillStyle = '#fff6e2';
        c.beginPath();
        c.arc(0, 0, 47, 0, TAU);
        c.fill();
        draw(c, 'M-18 -18L18 18M18 -18L-18 18', null, '#a86a1c', 11);
      }),
    ];
  }

  start() {
    super.start();
    this.tell();
  }

  /** @private */
  tell() {
    this.game.ui.setCounter(`${this.round + 1}/${this.levels.length}`);
    this.game.ui.showNote(this.hard ? 'Ai exact câte săgeți trebuie. Caută drumul cel mai scurt!' : 'Pune săgețile în ordine, apoi pornește!');
  }

  /** @private The place of a chosen arrow. */
  slotAt(i) {
    const { slot, per } = this;
    return { x: slot.x + (i % per) * slot.step, y: slot.y + Math.floor(i / per) * slot.step };
  }

  press(p) {
    if (this.run >= 0) return;
    const near = (q, r) => Math.hypot(p.x - q.x, p.y - q.y) < r;
    const pad = this.pads.find(q => near(q, q.r + 6));
    if (pad) {
      if (this.steps.length >= this.max) {
        this.sound('oops');
        this.game.ui.showNote('Nu mai sunt săgeți. Atinge una din rând ca s-o scoți!');
        return;
      }
      this.steps.push(pad.dir);
      pad.push = 1;
      this.sound('hop');
      return;
    }
    if (near(this.go, this.go.r + 6)) {
      if (!this.steps.length) {
        this.sound('oops');
        this.game.ui.showNote('Întâi pune câteva săgeți!');
        return;
      }
      this.set();
      return;
    }
    if (near(this.wipe, this.wipe.r + 10)) {
      if (this.steps.length) this.sound('whoosh');
      this.steps = [];
      return;
    }
    const i = this.steps.findIndex((_, n) => near(this.slotAt(n), this.slot.step * 0.5));
    if (i >= 0) {
      this.steps.splice(i, 1);
      this.sound('rustle');
      return;
    }
    const s = this.shy.find(q => q.kid.hit(p, 0));
    if (s) {
      s.kid.feel('shy', 1.4);
      this.sound('giggle', this.kids.indexOf(s.kid));
    } else if (this.bubu.hit(p, 0)) this.bubu.cheer();
  }

  /** @private Bubu sets off. */
  set() {
    this.run = 0;
    this.sound('found');
    this.game.ui.hideNote();
    this.later(0.35, () => this.advance());
  }

  /** @private One step of the way. */
  advance() {
    if (this.run >= this.steps.length) {
      this.stop();
      return;
    }
    const [dx, dy] = DIRS[this.steps[this.run]];
    const to = { x: this.at.x + dx, y: this.at.y + dy };
    const wall = to.x < 0 || to.y < 0 || to.x >= COLS || to.y >= ROWS || this.tables.some(t => t.x === to.x && t.y === to.y);
    if (wall) {
      this.sound('knock');
      this.bubu.wonder(1);
      this.later(0.5, () => this.stop('Pe acolo nu se poate trece! Schimbă o săgeată.'));
      return;
    }
    this.at = to;
    const p = this.cell(to);
    this.bubu.speed = 400;
    this.sound('hop');
    this.bubu.goTo(p.x, p.y + 6, () => {
      const s = this.shy.find(q => !q.with && q.x === to.x && q.y === to.y);
      if (s) {
        s.with = true;
        this.sound('collect', this.shy.filter(q => q.with).length);
        this.burst('star', p.x, p.y - 60, 9, 190);
        s.kid.cheer(1.2);
        this.bubu.cheer(0.8);
      }
      if (this.shy.every(q => q.with)) {
        this.all();
        return;
      }
      this.run++;
      this.later(s ? 0.45 : 0.08, () => this.advance());
    });
  }

  /** @private The arrows are over, but not all the children are here. */
  stop(why) {
    this.fails++;
    this.sound('oops');
    let text = why || 'Mai sunt copii pe margine. Mai pune sau schimbă săgeți!';
    if (this.fails === 3 && this.hard) {
      this.max += 2;
      text = 'Catinca îți mai dă două săgeți!';
    }
    this.game.ui.showNote(text);
    this.later(0.7, () => {
      this.run = -1;
      this.at = { x: this.home.x, y: this.home.y };
      this.standBubu();
      this.shy.forEach(s => { s.with = false; });
    });
  }

  /** @private Everybody dances. */
  all() {
    this.held = true;
    this.sound('found');
    this.dance = 0.01;
    this.chat('catinca', ['Veniți, veniți! Mai e loc!', 'Ce mare se face hora!', 'Acum suntem toți!'][this.round]);
    if (this.round === this.levels.length - 1) {
      this.win(3.4);
      return;
    }
    this.later(3, () => {
      this.dance = 0;
      this.next();
      this.held = false;
      this.tell();
    });
  }

  step(dt) {
    if (this.dance) this.dance += dt;
    for (const p of this.pads) p.push = Math.max(0, (p.push || 0) - dt * 4);
  }

  paint(c) {
    const { grid, cw, ch, shy, steps } = this;
    if (this.dance) {
      const mid = { x: grid.x + cw * COLS / 2, y: grid.y + ch * (ROWS / 2 + 0.7) };
      const all = shy.map(s => s.kid).concat(this.bubu);
      ring(all, mid.x, mid.y, cw * 1.5, ch * 1.05, this.dance * 1.1);
      if (Math.floor(this.dance * 2.4) !== Math.floor((this.dance - 0.017) * 2.4)) shy.forEach(s => s.kid.jump());
      shy.forEach(s => s.kid.feel('glad', 0.3));
      byDepth(all).forEach(q => q.draw(c));
    } else {
      for (const s of shy) if (!s.with && s.kid.moodLeft < 0 && Math.sin(this.time * 0.9 + s.x * 2) > 0.6) s.kid.feel('shy', 0.8);
      byDepth(shy.map(s => s.kid).concat(this.bubu)).forEach(q => q.draw(c));
    }
    for (let i = 0; i < this.max; i++) {
      const p = this.slotAt(i);
      const r = this.slot.step * 0.43;
      if (i >= steps.length) {
        c.strokeStyle = '#d9b27a';
        c.lineWidth = 4;
        c.setLineDash([8, 8]);
        c.beginPath();
        c.arc(p.x, p.y, r * 0.86, 0, TAU);
        c.stroke();
        c.setLineDash([]);
      } else this.stamp(c, i === this.run ? 'now' : 'arrow', p.x, p.y, r / 50 * (i === this.run ? 1.12 : 1), steps[i] * Math.PI / 2);
    }
    const idle = this.started && this.run < 0 && !this.held;
    for (const p of this.pads) {
      if (idle && !steps.length && !this.round && p.dir === 0) this.glow(c, p.x, p.y, p.r / 62);
      this.stamp(c, 'arrow', p.x, p.y, p.r / 50 * (1 - p.push * 0.12 || 1), p.dir * Math.PI / 2);
    }
    if (idle && steps.length > 3) this.glow(c, this.go.x, this.go.y, this.go.r / 66);
    this.stamp(c, 'go', this.go.x, this.go.y, this.go.r / 50);
    this.stamp(c, 'wipe', this.wipe.x, this.wipe.y, this.wipe.r / 50);
  }
}
