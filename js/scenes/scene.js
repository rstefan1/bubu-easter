/**
 * @file What every scene (the title, a village, a mission) has in common.
 */

import { drawSprite, drawTurned, makeSprite, releaseSprite } from '../core/offscreen.js';

/**
 * @typedef {object} Game  what the scenes share
 * @property {import('../core/stage.js').Stage} stage
 * @property {import('../core/input.js').PointerInput} input
 * @property {import('../audio/audio.js').AudioEngine} audio
 * @property {import('../ui/ui.js').Ui} ui
 * @property {import('../art/particles.js').Particles} particles
 *
 * @typedef {{x: number, y: number}} Point
 */

export class Scene {
  /** @param {Game} game */
  constructor(game) {
    this.game = game;
    this.time = 0;
    /** @private @type {Array<{at: number, run: () => void}>} */
    this.timers = [];
    /** @private the pictures painted for this scene */
    this.pictures = {};
    /** Set once the scene is over; taps are ignored from then on. */
    this.done = false;
    /** The briefing has been read and the child may play. */
    this.started = false;
    this.finished = new Promise(resolve => {
      /** Ends the scene. @type {(result?: unknown) => void} */
      this.finish = resolve;
    });
  }

  /** Finds the places of things for the shape of the screen (called before the paintings). */
  layout() {}

  /** Paints the scenery, once. @param {CanvasRenderingContext2D} c @param {{left: number, right: number, top: number, bottom: number}} v */
  paintBack(c, v) {}

  /** The other paintings, as small jobs. @returns {Array<() => void>} */
  jobs() {
    return [];
  }

  start() {
    this.started = true;
  }

  /** The edges of what can be seen, in stage units. */
  get view() {
    const { stage } = this.game;
    return { left: stage.viewLeft, right: stage.viewRight, top: stage.viewTop, bottom: stage.viewBottom };
  }

  /**
   * A job that paints a picture for this scene.
   * @param {string} name
   * @param {[number, number, number, number]} box  x, y, width, height of the painting
   * @param {number} size   how big it will be drawn
   * @param {(c: CanvasRenderingContext2D) => void} paint
   */
  picture(name, [x, y, w, h], size, paint) {
    return () => {
      releaseSprite(this.pictures[name]);
      const s = makeSprite(x, y, w, h, this.game.stage.pixelRatio * size, paint);
      s.size = size;
      this.pictures[name] = s;
    };
  }

  /** Draws one of the pictures. @param {number} [k]  bigger or smaller than painted, negative: mirrored */
  stamp(c, name, x, y, k = 1, turn = 0, ky = Math.abs(k)) {
    const s = this.pictures[name];
    if (!s) return;
    if (turn || k < 0 || ky !== k) drawTurned(c, s, x, y, turn, k * s.size, ky * s.size);
    else drawSprite(c, s, x, y, k * s.size);
  }

  /**
   * Runs something later, in game time: it waits while a card is read, and
   * dies with the scene.
   * @param {number} seconds
   * @param {() => void} run
   */
  later(seconds, run) {
    this.timers.push({ at: this.time + seconds, run });
  }

  /** @param {number} dt */
  tick(dt) {
    this.time += dt;
    for (let i = 0; i < this.timers.length; i++) {
      if (this.timers[i].at > this.time) continue;
      const { run } = this.timers.splice(i--, 1)[0];
      run();
    }
    this.update(dt);
    this.game.particles.update(dt);
  }

  /** @param {number} dt */
  update(dt) {}

  /** @param {CanvasRenderingContext2D} c */
  draw(c) {}

  /** @param {Point} p */
  down(p) {}

  /** @param {Point} p */
  move(p) {}

  /** @param {Point} p */
  up(p) {}

  /** Gives the memory back. */
  dispose() {
    for (const name of Object.keys(this.pictures)) releaseSprite(this.pictures[name]);
    this.pictures = {};
  }
}
