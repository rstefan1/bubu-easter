/**
 * @file Mission: the old wall is painted white with the finger, then the belt
 * at its foot blue. In the harder version the brush dries and has to be
 * dipped in the bucket.
 */

import { TAU, clamp } from '../core/math.js';
import { makeSprite, releaseSprite } from '../core/offscreen.js';
import { rngFor } from '../core/random.js';
import { Bubu, Kid } from '../art/actors.js';
import { vertical } from '../art/colour.js';
import { LIGHTS } from '../art/nature.js';
import { paintLand, plant } from '../art/regions.js';
import { THINGS, draw } from '../art/things.js';
import { paintFence } from '../art/village.js';
import { Mission } from './mission.js';

/** How far from its middle the brush paints. */
const BRUSH = 66;
/** The share of the wall that must be done; the rest does itself. */
const ENOUGH = 0.93;
/** How far a full brush goes, in the harder version. */
const LOAD = 2100;

function window_(c, x, y, w, h) {
  c.fillStyle = '#3f7fb0';
  c.fillRect(x - w / 2 - 12, y - h / 2 - 12, w + 24, h + 24);
  c.fillStyle = vertical(c, y - h / 2, y + h / 2, ['#8fc0dc', '#e8f3f2']);
  c.fillRect(x - w / 2, y - h / 2, w, h);
  draw(c, `M${x - w / 2} ${y - h / 2}Q${x - w * 0.1} ${y - h * 0.1} ${x - w / 2} ${y + h * 0.36}ZM${x + w / 2} ${y - h / 2}Q${x + w * 0.1} ${y - h * 0.1} ${x + w / 2} ${y + h * 0.36}Z`, 'rgba(255,255,255,.9)');
  draw(c, `M${x} ${y - h / 2}V${y + h / 2}M${x - w / 2} ${y - h * 0.08}H${x + w / 2}`, null, '#3f7fb0', 7);
  c.fillStyle = '#7a4a2a';
  c.fillRect(x - w / 2 - 14, y + h / 2 + 14, w + 28, 16);
  for (let i = 0; i < 7; i++) {
    c.save();
    c.translate(x - w * 0.46 + i * w * 0.153, y + h / 2 + 6);
    c.scale(0.24, 0.24);
    THINGS.blossom(c);
    c.restore();
  }
}

export class Whitewash extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = [new Kid('stanca', 0.62, ['wave'])];
    this.bubu = new Bubu(130);
    /** 0: the wall, 1: the belt. */
    this.part = 0;
    /** The squares already painted, for both parts. @type {[boolean[], boolean[]]} */
    this.cells = [[], []];
    this.brush = null;
    this.last = null;
    this.load = 1;
    this.lines = [[0.28, 'Uite cum se luminează!'], [0.62, 'Nu uita colțurile!']];
    this.game.ui.showNote('Plimbă degetul pe perete!');
  }

  get room() {
    return { wide: [1340, 760], tall: [880, 1240] };
  }

  arrange(tall) {
    this.wall = tall ? { x: -410, y: -230, w: 820, h: 560, belt: 70 } : { x: -500, y: -140, w: 1000, h: 380, belt: 56 };
    const { wall } = this;
    const foot = wall.y + wall.h;
    const cols = tall ? 10 : 12;
    this.grids = [
      { cols, rows: tall ? 6 : 4, x: wall.x, y: wall.y, w: wall.w, h: wall.h - wall.belt },
      { cols, rows: 1, x: wall.x, y: foot - wall.belt, w: wall.w, h: wall.belt },
    ];
    this.windows = tall ? [[-210, -60, 150, 170], [215, -60, 150, 170]] : [[-300, -30, 130, 130], [300, -30, 130, 130]];
    this.kids[0].size = tall ? 0.84 : 0.62;
    this.bubu.size = tall ? 180 : 130;
    this.kids[0].put(tall ? -290 : -590, tall ? 600 : 350);
    this.bubu.put(tall ? -80 : 590, tall ? 590 : 352);
    this.bucket = tall ? { x: 260, y: 520 } : { x: 470, y: 316 };
  }

  /** The wall in one of its three looks. */
  face(c, look) {
    const { x, y, w, h, belt } = this.wall;
    if (look !== 'blue') {
      c.fillStyle = look === 'old' ? vertical(c, y, y + h, ['#cdb893', '#c2a987', '#a98e6e']) : vertical(c, y, y + h, ['#ffffff', '#fdf8ee', '#efe6d8']);
      c.fillRect(x, y, w, h);
    }
    if (look === 'old') {
      const rng = rngFor('old wall');
      c.save();
      c.beginPath();
      c.rect(x, y, w, h);
      c.clip();
      for (let i = 0; i < 60; i++) {
        c.fillStyle = rng() < 0.5 ? 'rgba(120,90,60,.16)' : 'rgba(240,222,190,.2)';
        c.beginPath();
        c.ellipse(x + rng() * w, y + rng() * h, 20 + rng() * 60, 10 + rng() * 26, rng() * 3, 0, TAU);
        c.fill();
      }
      for (let i = 0; i < 9; i++) {
        const cx = x + rng() * w;
        const cy = y + rng() * h * 0.7;
        draw(c, `M${cx} ${cy}l${rng() * 30 - 15} ${20 + rng() * 20}l${rng() * 40 - 20} ${16 + rng() * 24}`, null, 'rgba(90,60,40,.5)', 3.5);
      }
      c.fillStyle = 'rgba(110,96,96,.5)';
      c.fillRect(x, y + h - belt, w, belt);
      c.restore();
    }
    if (look === 'blue') {
      c.fillStyle = vertical(c, y + h - belt, y + h, ['#4f94c8', '#2f6c9c']);
      c.fillRect(x, y + h - belt, w, belt);
      c.fillStyle = 'rgba(255,255,255,.3)';
      c.fillRect(x, y + h - belt, w, 5);
    }
    // the windows and the door look the same in all of them
    if (look !== 'blue') this.windows.forEach(o => window_(c, ...o));
    const top = y + h * (this.tall ? 0.36 : 0.22);
    draw(c, `M-74 ${y + h}V${top}H74V${y + h}Z`, vertical(c, top, y + h, ['#5a9ac8', '#2f6c9c']), '#245a86', 8);
    draw(c, `M-48 ${top + 24}H48V${top + 100}H-48ZM-48 ${top + 122}H48V${y + h - 24}H-48Z`, null, 'rgba(255,255,255,.5)', 5);
    c.fillStyle = '#f0c04a';
    c.beginPath();
    c.arc(52, (top + y + h) / 2 + 12, 9, 0, TAU);
    c.fill();
  }

  scenery(c, e) {
    const { x, y, w, h } = this.wall;
    const foot = y + h;
    paintLand(c, e, { region: 'muntenia', horizon: foot - 150, light: LIGHTS.day, sunX: 0.12, sunY: 0.3, flowers: 0.6 });
    plant(c, 'muntenia', x - (this.tall ? 10 : 90), foot + 6, 420, 'w1');
    plant(c, 'muntenia', x + w + (this.tall ? 10 : 110), foot + 10, 380, 'w2');
    c.save();
    c.translate(x + w + 20, foot + 10);
    paintFence(c, 240, 'w');
    c.restore();
    c.fillStyle = 'rgba(40,70,40,.25)';
    c.beginPath();
    c.ellipse(0, foot + 4, w * 0.54, 24, 0, 0, TAU);
    c.fill();
    this.face(c, 'old');
    // the roof
    const up = this.tall ? 230 : 190;
    draw(c, `M${x - 60} ${y + 14}Q${x + 20} ${y - up * 0.6} ${x + 90} ${y - up}H${x + w - 90}Q${x + w - 20} ${y - up * 0.6} ${x + w + 60} ${y + 14}Q0 ${y + 30} ${x - 60} ${y + 14}Z`, vertical(c, y - up, y + 20, ['#c98a5c', '#a5673f', '#6e4028']));
    c.strokeStyle = 'rgba(40,16,10,.28)';
    c.lineWidth = 3;
    for (let r = 1; r < 9; r++) {
      const yy = y - up + (up + 10) * r / 9;
      const inset = 90 - 150 * (r / 9) ** 1.25;
      c.beginPath();
      c.moveTo(x + inset, yy);
      for (let i = 0; i <= 24; i++) c.lineTo(x + inset + (w - inset * 2) * i / 24, yy + (i % 2) * 7);
      c.stroke();
    }
  }

  paintings() {
    const { x, y, w, h } = this.wall;
    const box = [x, y, w, h];
    return [
      this.picture('white', box, 1, c => this.face(c, 'white')),
      this.picture('blue', box, 1, c => this.face(c, 'blue')),
      this.picture('bucket', [-60, -60, 120, 120], 1.5, THINGS.bucket),
      this.picture('brush', [-60, -60, 120, 120], 1.3, THINGS.brush),
      () => this.openLayer(),
    ];
  }

  /** @private What was painted so far, on a canvas of its own. */
  openLayer() {
    const { x, y, w, h } = this.wall;
    releaseSprite(this.layer);
    const ratio = this.game.stage.pixelRatio * this.frame.k;
    this.layer = makeSprite(x, y, w, h, ratio, () => undefined);
    this.pen = this.layer.canvas.getContext('2d');
    this.pen.setTransform(this.layer.canvas.width / w, 0, 0, this.layer.canvas.height / h, 0, 0);
    // painted again after the screen was turned
    for (let part = 0; part <= this.part; part++) {
      this.cells[part].forEach((done, i) => {
        const p = this.cell(part, i);
        if (done) this.dab(part, p.x, p.y);
      });
      if (part < this.part) this.fill(part);
    }
  }

  /** @private The middle of a square. */
  cell(part, i) {
    const g = this.grids[part];
    return { x: g.x + (i % g.cols + 0.5) * g.w / g.cols, y: g.y + (Math.floor(i / g.cols) + 0.5) * g.h / g.rows };
  }

  /** @private One touch of the brush. */
  dab(part, x, y) {
    const { pen, wall } = this;
    const g = this.grids[part];
    const s = this.pictures[part ? 'blue' : 'white'];
    pen.save();
    pen.translate(-wall.x, -wall.y);
    pen.beginPath();
    pen.rect(g.x, g.y, g.w, g.h);
    pen.clip();
    pen.beginPath();
    // rough edges, like a brush leaves
    for (let i = 0; i < 14; i++) {
      const r = BRUSH * (i % 2 ? 1.06 : 0.9);
      pen.lineTo(x + Math.cos(i * TAU / 14) * r, y + Math.sin(i * TAU / 14) * r);
    }
    pen.clip();
    pen.drawImage(s.canvas, s.x, s.y, s.w, s.h);
    pen.restore();
  }

  /** @private The last corners of a part. */
  fill(part) {
    const { pen, wall } = this;
    const g = this.grids[part];
    const s = this.pictures[part ? 'blue' : 'white'];
    pen.save();
    pen.translate(-wall.x, -wall.y);
    pen.beginPath();
    pen.rect(g.x, g.y, g.w, g.h);
    pen.clip();
    pen.drawImage(s.canvas, s.x, s.y, s.w, s.h);
    pen.restore();
  }

  press(p) {
    if (this.hard && Math.abs(p.x - this.bucket.x) < 110 && Math.abs(p.y - this.bucket.y) < 110) {
      if (this.load < 0.98) {
        this.sound('splash');
        this.burst('drop', this.bucket.x, this.bucket.y - 60, 7, 160, 0.6, 400);
        this.game.ui.hideNote();
      }
      this.load = 1;
      this.brush = { x: p.x, y: p.y - 30 };
      this.last = null;
      return;
    }
    if (this.bubu.hit(p)) this.bubu.cheer();
    this.last = null;
    this.drag(p);
  }

  drag(p) {
    this.brush = p;
    const a = this.last || p;
    this.last = { x: p.x, y: p.y };
    if (this.held) return;
    const g = this.grids[this.part];
    const d = Math.hypot(p.x - a.x, p.y - a.y);
    const near = p.x > g.x - 60 && p.x < g.x + g.w + 60 && p.y > g.y - 60 && p.y < g.y + g.h + 60;
    if (!near) return;
    if (this.hard) {
      this.load = clamp(this.load - d / LOAD, 0, 1);
      if (this.load === 0) {
        this.dry();
        return;
      }
    }
    const n = Math.max(1, Math.ceil(d / 24));
    for (let i = 1; i <= n; i++) this.stroke(a.x + (p.x - a.x) * i / n, a.y + (p.y - a.y) * i / n);
    this.scrape = (this.scrape || 0) + d;
    if (this.scrape > 170) {
      this.scrape = 0;
      this.sound('brush');
      this.burst('drop', p.x, p.y + 30, 2, 90, 0.4, 500);
    }
    this.check();
  }

  release() {
    this.last = null;
  }

  /** @private */
  dry() {
    if (this.time < (this.toldAt || 0)) return;
    this.toldAt = this.time + 3;
    this.sound('oops');
    this.chat('stanca', 'Bidineaua e uscată! Atinge găleata!');
  }

  /** @private */
  stroke(x, y) {
    this.dab(this.part, x, y);
    const g = this.grids[this.part];
    const cells = this.cells[this.part];
    for (let i = 0; i < g.cols * g.rows; i++) {
      if (cells[i]) continue;
      const q = this.cell(this.part, i);
      if (Math.abs(q.x - x) < BRUSH * 0.95 && Math.abs(q.y - y) < BRUSH * 0.95) cells[i] = true;
    }
  }

  /** @private How much is ready, and what follows. */
  check() {
    const g = this.grids[this.part];
    const share = this.cells[this.part].filter(Boolean).length / (g.cols * g.rows);
    this.game.ui.setCounter(Math.round(share * 100) + '%');
    if (!this.part && this.lines.length && share > this.lines[0][0]) {
      this.chat('stanca', this.lines.shift()[1]);
      this.kids[0].cheer();
    }
    if (share < ENOUGH) return;
    this.fill(this.part);
    this.sound('found');
    if (this.part) {
      this.game.ui.setCounter('100%');
      this.game.ui.hideNote();
      for (let i = 0; i < 6; i++) this.burst('star', this.wall.x + this.wall.w * (i + 0.5) / 6, this.wall.y + this.wall.h * 0.5, 5, 220);
      this.win(2.4);
      return;
    }
    this.part = 1;
    this.load = 1;
    this.game.ui.setCounter('0%');
    this.bubu.cheer();
    this.chat('stanca', 'Acum vopsește brâul albastru de jos!');
    this.hold(0.6);
  }

  paint(c) {
    const { layer, wall, bucket } = this;
    if (layer) c.drawImage(layer.canvas, wall.x, wall.y, wall.w, wall.h);
    if (this.part && !this.done && this.cells[1].filter(Boolean).length < 2) {
      const g = this.grids[1];
      this.glow(c, g.x + g.w * 0.16, g.y + g.h / 2, 0.9, 0.6);
    }
    this.kids[0].draw(c);
    this.bubu.draw(c);
    if (this.hard && this.load < 0.25 && !this.done) this.glow(c, bucket.x, bucket.y + 6, 1.1);
    this.stamp(c, 'bucket', bucket.x, bucket.y);
    const b = this.brush;
    if (b && !this.done) {
      this.stamp(c, 'brush', b.x + 44, b.y - 44, 1, this.pressed ? Math.sin(this.time * 14) * 0.12 : 0);
      if (this.hard) {
        // what is left on the brush
        c.fillStyle = 'rgba(60,40,50,.45)';
        c.fillRect(b.x + 20, b.y - 128, 84, 14);
        c.fillStyle = this.load < 0.25 ? '#e0584a' : this.part ? '#4f94c8' : '#ffffff';
        c.fillRect(b.x + 22, b.y - 126, 80 * this.load, 10);
      }
    }
  }

  dispose() {
    super.dispose();
    releaseSprite(this.layer);
  }
}
