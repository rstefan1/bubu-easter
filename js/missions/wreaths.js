/**
 * @file Mission: wreaths for the children with names of flowers. Three
 * children, three ways of thinking: copy the model, carry on a row that
 * repeats, finish a wreath like in a mirror.
 */

import { TAU, approach, clamp, easeOutBack } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { paintDelta } from '../art/delta.js';
import { FLOWERS, paintTwigRing } from '../art/flowers.js';
import { LIGHTS, paintMeadow, paintWillow } from '../art/nature.js';
import { paintGlow } from '../art/signs.js';
import { paintFence, paintHouse } from '../art/village.js';
import { Scene } from '../scenes/scene.js';

const [D, V, N, P, L] = ['daisy', 'violet', 'narcissus', 'poppy', 'leaf'];

/**
 * @typedef {object} Round
 * @property {string} who
 * @property {'copy' | 'row' | 'mirror'} rule
 * @property {string[]} ring    the finished wreath, clockwise from the top
 * @property {number[]} gaps    the places the child fills, in order
 * @property {string[]} tray    the flowers to choose from
 * @property {string} note
 */

/** @type {Round[]} */
const ROUNDS = [
  { who: 'margareta', rule: 'copy', ring: [D, P, L, D, P, L, D, L], gaps: [2, 3, 4, 5, 6, 7], tray: [D, P, L], note: 'Margareta vrea o coroniță ca în model.' },
  { who: 'viorica', rule: 'row', ring: [V, V, D, V, V, D, V, V, D], gaps: [5, 6, 7, 8], tray: [V, D, N], note: 'Florile Vioricăi se repetă la rând. Ce urmează?' },
  { who: 'narcis', rule: 'mirror', ring: [N, L, P, N, L, N, P, L], gaps: [1, 2, 3], tray: [N, P, L], note: 'La Narcis, dreapta e ca stânga, ca în oglindă.' },
];

/** @type {Round[]} */
const HARD = [
  { who: 'margareta', rule: 'copy', ring: [D, P, L, V, D, L, P, V, N, L], gaps: [1, 2, 3, 4, 5, 6, 7, 8, 9], tray: [D, P, L, V, N], note: 'Ține minte modelul! Atinge-o pe Margareta ca să-l revezi.' },
  { who: 'viorica', rule: 'row', ring: [V, N, N, L, V, N, N, L, V, N, N, L], gaps: [2, 5, 7, 8, 10], tray: [V, N, L, D], note: 'Florile Vioricăi se repetă la rând. Care lipsesc?' },
  { who: 'narcis', rule: 'mirror', ring: [N, P, L, D, V, N, V, D, L, P], gaps: [1, 2, 3, 4], tray: [N, P, L, D, V], note: 'La Narcis, dreapta e ca stânga, ca în oglindă.' },
];

/** Seconds the model stays in the harder version. */
const LOOK = 5;

export class Wreaths extends Scene {
  constructor(game, hard) {
    super(game);
    this.hard = hard;
    this.rounds = hard ? HARD : ROUNDS;
    this.kids = this.rounds.map(r => new Kid(r.who, 0.9, ['wave', 'stepA', 'stepB']));
    this.bubu = new Bubu(150);
    this.round = 0;
    /** How big each flower of the wreath is now, 0…1. */
    this.grown = [];
    this.placed = [];
    this.gap = 0;
    this.look = 0;
    this.model = 0;
    this.crowned = [false, false, false];
    /** The finished wreath flying to the child: 0…1, or -1. */
    this.flying = -1;
    this.trayFor(this.rounds[0]);
    this.game.ui.showNote(this.rounds[0].note);
    this.layout();
    this.kids.forEach((kid, i) => kid.put(i ? this.outside.x : this.stand.x, this.stand.y));
  }

  /** The flowers to choose from, as buttons. @private */
  trayFor(round) {
    const { ui, stage } = this.game;
    const items = round.tray.map(name => {
      const canvas = document.createElement('canvas');
      const size = Math.round(100 * Math.min(2, stage.dpr));
      canvas.width = canvas.height = size;
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', name);
      const c = canvas.getContext('2d');
      c.translate(size / 2, size / 2);
      c.scale(size / 108, size / 108);
      FLOWERS[name](c);
      return canvas;
    });
    ui.showChoices(items, (i, button) => this.choose(round.tray[i], button));
    ui.holdChoices(!this.started);
  }

  layout() {
    const { stage, ui } = this.game;
    const f = ui.free();
    const v = this.view;
    const w = f.right - f.left;
    const h = f.bottom - f.top;
    const tall = h > w * 0.95;
    if (tall) {
      const r = Math.min(w * 0.3, h * 0.24);
      this.ring = { x: f.left + w * 0.5, y: f.bottom - r * 1.46, r };
      const kid = Math.min(h * 0.42, 420, this.ring.y - r * 1.28 - f.top - 16) / 330;
      this.stand = { x: f.left + w * 0.24, y: this.ring.y - r * 1.28, size: kid };
      this.sample = { x: f.left + w * 0.7, y: this.stand.y - 170 * kid, r: Math.min(w * 0.17, 95 * kid) };
      this.side = { x: f.left + w * 0.9, y: f.bottom - 10 };
    } else {
      const r = Math.min(h * 0.345, w * 0.165);
      this.ring = { x: f.left + w * 0.76, y: f.top + h * 0.5, r };
      const kid = Math.min(h * 0.72, 480) / 330;
      this.stand = { x: f.left + w * 0.17, y: f.top + h * 0.93, size: kid };
      this.sample = { x: f.left + w * 0.405, y: f.top + h * 0.36, r: Math.min(w * 0.081, h * 0.21) };
      this.side = { x: f.left + w * 0.37, y: f.top + h * 0.96 };
    }
    this.outside = { x: v.left - 160, y: this.stand.y };
    this.ground = this.stand.y - 130 * this.stand.size;
    this.kids.forEach((kid, i) => {
      kid.size = this.stand.size;
      if (kid.x !== 0) kid.put(i === this.round ? this.stand.x : this.outside.x, this.stand.y);
    });
    this.bubu.size = 150 * Math.max(0.9, this.stand.size) * (tall ? 1.1 : 1);
    this.bubu.put(this.side.x, this.side.y);
    /** How big a flower (50 in radius) is on the big wreath. */
    this.flower = this.ring.r / 100 * 0.62;
  }

  jobs() {
    const pixels = this.game.stage.pixelRatio;
    const used = [D, V, N, P, L];
    return [
      ...this.kids.reduce((all, kid) => all.concat(kid.jobs(pixels)), []),
      this.picture('ring', [-125, -125, 250, 250], this.ring.r / 100, paintTwigRing),
      ...used.map(name => this.picture(name, [-54, -54, 108, 108], this.flower, FLOWERS[name])),
      this.picture('glow', [-100, -100, 200, 200], this.flower * 0.75, paintGlow),
    ];
  }

  paintBack(c, v) {
    const light = LIGHTS.day;
    const horizon = Math.max(v.top + 60, this.ground - 190);
    const shore = this.ground - 60;
    paintDelta(c, v, { horizon, shore, sunX: 0.9, sunY: 0.3 });
    const put = (x, y, k, paint) => {
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      paint(c);
      c.restore();
    };
    paintMeadow(c, { x0: v.left, y0: shore + 14, x1: v.right, y1: v.bottom }, Math.round((v.right - v.left) * (v.bottom - shore) / 5600), light, 'wreaths');
    put((v.left + v.right) / 2 + 90, shore + 70, 0.85, cc => paintHouse(cc, 'w'));
    put((v.left + v.right) / 2 - 280, shore + 76, 0.85, cc => paintFence(cc, 230, 'w'));
    paintWillow(c, v.right - 60, shore + 90, 330, 'w');
    // a clean cloth under the wreath
    const { x, y, r } = this.ring;
    c.save();
    c.translate(x, y);
    c.fillStyle = 'rgba(60,40,60,.18)';
    c.beginPath();
    c.arc(3, 10, r * 1.42, 0, TAU);
    c.fill();
    c.fillStyle = '#fffaf0';
    c.beginPath();
    c.arc(0, 0, r * 1.42, 0, TAU);
    c.fill();
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * TAU;
      c.save();
      c.rotate(a);
      c.translate(r * 1.355, 0);
      c.rotate(Math.PI / 4);
      const s = r * (i % 2 ? 0.03 : 0.045);
      c.fillStyle = i % 2 ? '#23355c' : '#c42b3a';
      c.fillRect(-s, -s, s * 2, s * 2);
      c.restore();
    }
    c.restore();
  }

  start() {
    super.start();
    this.game.ui.holdChoices(false);
    this.begin();
  }

  /** @private The child stands here with a wish. */
  begin() {
    const round = this.rounds[this.round];
    this.grown = round.ring.map((_, i) => (round.gaps.indexOf(i) < 0 ? 1 : 0));
    this.placed = this.grown.map(g => g === 1);
    this.gap = 0;
    this.misses = 0;
    this.look = this.hard && round.rule === 'copy' ? LOOK : 1e9;
    this.kids[this.round].feel('wave', 1.6);
    this.game.ui.setCounter(`Coronițe ${this.round}/3`);
  }

  /** The place of a flower on a wreath. @private */
  slot(i, n, r) {
    const a = i / n * TAU - Math.PI / 2;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  }

  /** @private @param {string} name @param {HTMLElement} button */
  choose(name, button) {
    if (!this.started || this.done || this.flying >= 0) return;
    const round = this.rounds[this.round];
    const at = round.gaps[this.gap];
    const { audio, ui, particles } = this.game;
    if (at === undefined) return;
    if (round.ring[at] !== name) {
      ui.markWrong(button);
      audio.effect('oops');
      this.bubu.wonder();
      // after a second miss the model comes back to help
      if (++this.misses >= 2 && this.hard) this.look = Math.max(this.look, LOOK * 0.6);
      return;
    }
    this.misses = 0;
    this.placed[at] = true;
    this.gap++;
    const p = this.slot(at, round.ring.length, this.ring.r);
    audio.effect('flower', this.gap);
    particles.burst('petal', this.ring.x + p.x, this.ring.y + p.y, 5, 120, 0.5, 120);
    if (this.gap === round.gaps.length) this.complete();
  }

  /** @private The wreath flies to the child's head. */
  complete() {
    const { audio, ui, particles } = this.game;
    ui.holdChoices(true);
    this.bubu.cheer();
    audio.effect('found');
    particles.burst('star', this.ring.x, this.ring.y, 14, 330, 0.9);
    this.later(0.8, () => {
      this.flying = 0;
      audio.effect('whoosh');
    });
  }

  /** @private */
  landed() {
    const { audio, ui, particles } = this.game;
    const kid = this.kids[this.round];
    this.flying = -1;
    this.crowned[this.round] = true;
    this.placed = this.placed.map(() => false);
    this.grown = this.grown.map(() => 0);
    this.look = 0;
    kid.cheer(1.7);
    audio.effect('giggle', this.round);
    particles.burst('petal', kid.x, kid.y - 280 * kid.size, 12, 190, 0.7, 160);
    ui.setCounter(`Coronițe ${this.round + 1}/3`);
    if (this.round === 2) {
      this.done = true;
      ui.hideNote();
      this.later(1.5, () => this.together());
      return;
    }
    this.later(1.4, () => {
      kid.speed = 520;
      kid.goTo(this.outside.x, this.outside.y);
      this.round++;
      const next = this.kids[this.round];
      next.put(this.outside.x, this.outside.y);
      const round = this.rounds[this.round];
      this.later(0.7, () => {
        next.speed = 480;
        next.goTo(this.stand.x, this.stand.y, () => {
          ui.showNote(round.note);
          this.trayFor(round);
          this.begin();
        });
      });
    });
  }

  /** @private All three show their wreaths. */
  together() {
    const f = this.game.ui.free();
    const gap = Math.min((f.right - f.left) * 0.29, 330 * this.stand.size);
    const cx = (f.left + f.right) / 2;
    this.finale = true;
    this.kids.forEach((kid, i) => {
      kid.speed = 620;
      kid.goTo(cx + (i - 1) * gap, this.stand.y + (i === 1 ? 14 : 0), () => kid.cheer(3));
    });
    this.later(1.6, () => this.game.audio.effect('giggle', 3));
    this.later(2.8, () => this.finish());
  }

  down(p) {
    if (!this.started) return;
    if (this.bubu.hit(p)) {
      this.bubu.cheer();
      this.game.audio.effect('hop');
    }
    if (this.done || !this.kids[this.round].hit(p)) return;
    this.kids[this.round].jump();
    this.game.audio.effect('hop');
    if (this.hard && this.rounds[this.round].rule === 'copy') this.look = Math.max(this.look, LOOK * 0.7);
  }

  update(dt) {
    this.kids.forEach(k => k.update(dt));
    this.bubu.update(dt);
    if (this.started) this.look -= dt;
    this.model = approach(this.model, this.look > 0 && this.flying < 0 && !this.done ? 1 : 0, 7, dt);
    for (let i = 0; i < this.grown.length; i++) if (this.placed[i]) this.grown[i] = Math.min(1, this.grown[i] + dt * 3.4);
    if (this.flying >= 0) {
      this.flying += dt * 1.25;
      if (this.flying >= 1) this.landed();
    }
  }

  /** @private A wreath with its flowers. */
  wreath(c, round, x, y, k, flat = 1, grown = null) {
    this.stamp(c, 'ring', x, y, k, 0, k * flat);
    const n = round.ring.length;
    const size = k * (n > 9 ? 0.82 : 1);
    round.ring.forEach((name, i) => {
      const g = grown ? grown[i] : 1;
      if (g <= 0) return;
      const p = this.slot(i, n, this.ring.r * k);
      this.stamp(c, name, x + p.x, y + p.y * flat, size * (g < 1 ? easeOutBack(g) : 1));
    });
  }

  /** @private What the child wishes for, in a bubble. */
  drawModel(c) {
    const round = this.rounds[this.round];
    if (this.model < 0.02 || !this.started) return;
    const { x, y, r } = this.sample;
    const kid = this.kids[this.round];
    c.save();
    c.globalAlpha = clamp(this.model * 1.2, 0, 1);
    c.translate(x, y);
    c.scale(0.7 + 0.3 * this.model, 0.7 + 0.3 * this.model);
    c.translate(-x, -y);
    c.fillStyle = 'rgba(255,253,246,.95)';
    for (const [t, s] of [[0.2, 0.09], [0.42, 0.14]]) {
      const hx = kid.x + 60 * kid.size;
      const hy = kid.y - 250 * kid.size;
      c.beginPath();
      c.arc(hx + (x - hx) * t, hy + (y - hy) * t, r * s, 0, TAU);
      c.fill();
    }
    c.beginPath();
    c.arc(x, y, r * 1.5, 0, TAU);
    c.fill();
    const k = r / this.ring.r * 0.98;
    if (round.rule === 'copy') {
      this.wreath(c, round, x, y, k);
    } else if (round.rule === 'row') {
      // the first flowers of the row, then dots
      const step = r * 0.62;
      const shown = this.hard ? 4 : 3;
      for (let i = 0; i < shown; i++) this.stamp(c, round.ring[i], x + (i - (shown - 1) / 2) * step, y - r * 0.12, k * 1.05);
      c.fillStyle = '#c42b3a';
      for (let i = -1; i < 2; i++) {
        c.beginPath();
        c.arc(x + i * r * 0.24, y + r * 0.55, r * 0.07, 0, TAU);
        c.fill();
      }
    } else {
      // two halves that look at each other
      for (const s of [-1, 1]) {
        this.stamp(c, round.ring[0], x + s * r * 0.42, y - r * 0.55, k);
        this.stamp(c, round.ring[round.ring.length - 1], x + s * r * 0.82, y + r * 0.1, k);
      }
      c.strokeStyle = '#c42b3a';
      c.lineWidth = 5;
      c.setLineDash([12, 10]);
      c.beginPath();
      c.moveTo(x, y - r * 1.1);
      c.lineTo(x, y + r * 1.1);
      c.stroke();
      c.setLineDash([]);
    }
    c.restore();
  }

  draw(c) {
    const round = this.rounds[this.round];
    const kid = this.kids[this.round];
    const { x, y, r } = this.ring;
    if (!this.done || this.flying >= 0) {
      const f = this.flying;
      if (f < 0) {
        this.wreath(c, round, x, y, 1, 1, this.grown);
        if (round.rule === 'mirror') {
          c.strokeStyle = 'rgba(196,43,58,.7)';
          c.lineWidth = 4;
          c.setLineDash([12, 11]);
          c.beginPath();
          c.moveTo(x, y - r * 0.68);
          c.lineTo(x, y + r * 0.68);
          c.stroke();
          c.setLineDash([]);
        }
        const at = round.gaps[this.gap];
        if (this.started && at !== undefined && this.grown.length) {
          const p = this.slot(at, round.ring.length, r);
          this.stamp(c, 'glow', x + p.x, y + p.y, 1 + Math.sin(this.time * 5) * 0.1);
        }
      }
    }
    this.kids.forEach((k, i) => {
      if (k.x < this.view.left - 120) return;
      k.draw(c);
      if (this.crowned[i]) this.crown(c, k, i);
    });
    if (!this.finale) this.drawModel(c);
    this.bubu.draw(c);
    if (this.flying >= 0) {
      const u = this.flying;
      const k = 1 - 0.76 * u;
      this.wreath(c, round, x + (kid.x - x) * u, y + (kid.y - 268 * kid.size - y) * u - Math.sin(u * Math.PI) * 60, k, 1 - 0.55 * u, this.grown);
    }
    this.game.particles.draw(c);
  }

  /** @private The wreath on a child's head. */
  crown(c, kid, i) {
    const k = 52 * kid.size / this.ring.r;
    const round = this.rounds[i];
    const n = round.ring.length;
    const y = kid.y - 266 * kid.size - kid.height * 70 * kid.size - (kid.goal ? Math.abs(Math.sin(kid.time * 9.4)) * 9 * kid.size : 0);
    // only the half in front of the hair
    for (let j = 0; j < n; j++) {
      const a = Math.PI * (0.02 + 0.96 * j / (n - 1));
      this.stamp(c, round.ring[j], kid.x + Math.cos(a) * 60 * kid.size, y + Math.sin(a) * 9 * kid.size - Math.sin(a) * 16 * kid.size, k * 0.92);
    }
  }

  dispose() {
    super.dispose();
    this.kids.forEach(k => k.dispose());
  }
}
