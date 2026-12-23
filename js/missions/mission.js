/**
 * @file What the missions have in common. A mission is laid out in a frame
 * of its own: the middle of the free part of the screen is (0, 0), and the
 * frame is made as big as the screen allows. So a mission says only how much
 * room it needs, once for wide screens and once for upright ones.
 */

import { TAU } from '../core/math.js';
import { paintGlow } from '../art/signs.js';
import { NAMES } from '../game/story.js';
import { Scene } from '../scenes/scene.js';

/** The room kept free around the frame, in stage units. */
const MARGIN = 14;

export class Mission extends Scene {
  /** @param {import('../scenes/scene.js').Game} game @param {boolean} [hard] */
  constructor(game, hard = false) {
    super(game);
    this.hard = hard;
    /** The children seen here; they are painted, moved and thrown away by this class. @type {import('../art/actors.js').Kid[]} */
    this.kids = [];
    /** @type {import('../art/actors.js').Bubu | null} */
    this.bubu = null;
    /** Something is moving: touches are ignored. */
    this.held = false;
    /** The finger is down. */
    this.pressed = false;
    /** There will be a note at the top: room is kept for it. */
    this.notes = false;
    /** A quiet day: nobody jumps or laughs out loud. */
    this.quiet = false;
    this.frame = { x: 0, y: 0, k: 1 };
  }

  /** The room needed, in units of the frame. @returns {{wide: [number, number], tall: [number, number]}} */
  get room() {
    return { wide: [1400, 720], tall: [880, 1250] };
  }

  layout() {
    const { stage, ui } = this.game;
    const f = ui.free();
    const top = this.notes ? Math.max(f.top, stage.toStage(0, ui.noteRoom()).y) : f.top;
    const w = f.right - f.left - MARGIN * 2;
    const h = f.bottom - top - MARGIN * 2;
    /** The frame stands upright. */
    this.tall = w < h;
    const [needW, needH] = this.tall ? this.room.tall : this.room.wide;
    const k = Math.min(w / needW, h / needH);
    this.frame = { x: (f.left + f.right) / 2, y: (top + f.bottom) / 2, k };
    const v = this.view;
    const box = (left, t, right, bottom) => ({ left: (left - this.frame.x) / k, top: (t - this.frame.y) / k, right: (right - this.frame.x) / k, bottom: (bottom - this.frame.y) / k });
    /** The edges of the screen, in units of the frame. */
    this.edge = box(v.left, v.top, v.right, v.bottom);
    /** The free part of the screen: at least the room asked for. */
    this.area = box(f.left, top, f.right, f.bottom);
    this.arrange(this.tall);
  }

  /** Finds the places of things. @param {boolean} tall  the frame stands upright */
  arrange(tall) {}

  /** Paints the scenery. @param {CanvasRenderingContext2D} c @param {{left: number, right: number, top: number, bottom: number}} e  the edges of the screen */
  scenery(c, e) {}

  /** The pictures of this mission. @returns {Array<() => void>} */
  paintings() {
    return [];
  }

  /** Something was touched, in units of the frame. @param {import('../scenes/scene.js').Point} p */
  press(p) {}

  /** The finger moves while down. @param {import('../scenes/scene.js').Point} p */
  drag(p) {}

  /** @param {import('../scenes/scene.js').Point} p */
  release(p) {}

  /** @param {number} dt */
  step(dt) {}

  /** @param {CanvasRenderingContext2D} c */
  paint(c) {}

  // ---------- what a scene does, in the frame ----------

  picture(name, box, size, paint) {
    const job = super.picture(name, box, size * this.frame.k, paint);
    return () => {
      job();
      this.pictures[name].size = size;
    };
  }

  jobs() {
    const pixels = this.game.stage.pixelRatio * this.frame.k;
    return [
      this.picture('glow', [-100, -100, 200, 200], 1, paintGlow),
      ...this.kids.reduce((all, kid) => all.concat(kid.jobs(pixels)), []),
      ...this.paintings(),
    ];
  }

  /** @private */
  inFrame(c, run) {
    const { x, y, k } = this.frame;
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    run();
    c.restore();
  }

  paintBack(c) {
    this.inFrame(c, () => this.scenery(c, this.edge));
  }

  draw(c) {
    this.inFrame(c, () => this.paint(c));
    this.game.particles.draw(c);
  }

  /** @private */
  local(p) {
    const { x, y, k } = this.frame;
    return { x: (p.x - x) / k, y: (p.y - y) / k };
  }

  down(p) {
    if (!this.started || this.done || this.held) return;
    this.pressed = true;
    this.press(this.local(p));
  }

  move(p) {
    if (this.pressed && !this.done) this.drag(this.local(p));
  }

  up(p) {
    if (!this.pressed) return;
    this.pressed = false;
    if (!this.done) this.release(this.local(p));
  }

  update(dt) {
    for (const kid of this.kids) kid.update(dt);
    if (this.bubu) this.bubu.update(dt);
    this.step(dt);
  }

  dispose() {
    super.dispose();
    this.kids.forEach(kid => kid.dispose());
  }

  // ---------- small helpers ----------

  /** @param {string} name @param {number} [value] */
  sound(name, value) {
    this.game.audio.effect(name, value);
  }

  /** Particles, in units of the frame. */
  burst(kind, x, y, n = 10, speed = 200, size = 0.7, g = 0) {
    const f = this.frame;
    this.game.particles.burst(kind, f.x + x * f.k, f.y + y * f.k, n, speed * f.k, size * f.k, g * f.k);
  }

  /** The ring of light round what can be touched next. `k` 1: 100 units in radius. */
  glow(c, x, y, k = 1, flat = 1) {
    const pulse = k * (1 + Math.sin(this.time * 4) * 0.07);
    this.stamp(c, 'glow', x, y, pulse, 0, pulse * flat);
  }

  /** Nothing can be touched for a while. @param {number} seconds @param {() => void} [then] */
  hold(seconds, then) {
    this.held = true;
    this.pressed = false;
    this.later(seconds, () => {
      this.held = false;
      if (then) then();
    });
  }

  /** One of the children says something, at the top of the screen. @param {string} who @param {string} text */
  chat(who, text) {
    this.game.ui.showNote(`${NAMES[who]}: „${text}”`);
  }

  /** The mission is done: everybody is glad. @param {number} [seconds]  how long, before the talk */
  win(seconds = 2) {
    if (this.done) return;
    this.done = true;
    this.pressed = false;
    this.sound('found');
    this.kids.forEach((kid, i) => this.later(0.15 + i * 0.12, () => this.quiet ? kid.feel('glad', seconds + 1) : kid.cheer(seconds + 1)));
    if (this.bubu) this.bubu.cheer(seconds + 1);
    if (!this.quiet) this.later(0.45, () => this.sound('giggle', 3));
    this.later(seconds, () => this.finish());
  }
}

/** Shuffles a list in place. @template T @param {T[]} list @returns {T[]} */
export function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Puts dancers in a ring that turns slowly, those behind first in the list. */
export function ring(dancers, x, y, rx, ry, turn) {
  dancers.forEach((d, i) => {
    const a = i * TAU / dancers.length + turn;
    d.put(x + Math.cos(a) * rx, y + Math.sin(a) * ry);
  });
}

/** Far things first. @param {Array<{y: number}>} list */
export const byDepth = list => list.sort((a, b) => a.y - b.y);
