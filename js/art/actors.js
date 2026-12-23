/**
 * @file The figures that move: the children and Bubu. They are pictures
 * painted beforehand; walking, hopping and laughing only move and swap them.
 */

import { TAU, approach, clamp } from '../core/math.js';
import { makeSprite, releaseSprite } from '../core/offscreen.js';
import { KID_BOX, paintKid } from './kids.js';

/** What every figure can do: stand somewhere, go somewhere, hop. */
class Actor {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.flip = 1;
    this.time = Math.random() * 5;
    this.hop = 0;
    this.goal = null;
    this.speed = 330;
  }

  /** Puts the figure in a place at once. */
  put(x, y) {
    this.x = x;
    this.y = y;
    this.goal = null;
    return this;
  }

  /**
   * Sends the figure somewhere.
   * @param {number} x
   * @param {number} y
   * @param {() => void} [then]
   */
  goTo(x, y, then) {
    this.goal = { x, y, then };
    if (Math.abs(x - this.x) > 4) this.flip = x < this.x ? -1 : 1;
  }

  jump() {
    this.hop = 1;
  }

  /** @param {number} dt */
  move(dt) {
    this.time += dt;
    this.hop = Math.max(0, this.hop - dt * 1.9);
    const { goal } = this;
    if (!goal) return;
    const dx = goal.x - this.x;
    const dy = goal.y - this.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    const step = this.speed * dt;
    if (d <= step) {
      this.x = goal.x;
      this.y = goal.y;
      this.goal = null;
      if (goal.then) goal.then();
    } else {
      this.x += dx / d * step;
      this.y += dy / d * step;
    }
  }

  /** How high the hop is now, 0…1. */
  get height() {
    return Math.abs(Math.sin(this.hop * Math.PI * 2)) * this.hop;
  }
}

function shadow(c, x, y, w) {
  c.fillStyle = 'rgba(40,40,60,.2)';
  c.beginPath();
  c.ellipse(x, y, w, w * 0.2, 0, 0, TAU);
  c.fill();
}

export class Kid extends Actor {
  /**
   * @param {string} who
   * @param {number} size  1: 300 units tall
   * @param {ReadonlyArray<string>} [poses]  the ones needed besides standing and being glad
   */
  constructor(who, size, poses = []) {
    super();
    this.who = who;
    this.size = size;
    this.poses = ['stand', 'blink', 'glad'].concat(poses);
    this.sprites = {};
    /** The pose held until told otherwise. */
    this.pose = 'stand';
    this.mood = '';
    this.moodLeft = 0;
  }

  /** The paintings of this child. @param {number} pixels  device pixels per stage unit */
  jobs(pixels) {
    const [x, y, w, h] = KID_BOX;
    return this.poses.map(pose => () => {
      releaseSprite(this.sprites[pose]);
      this.sprites[pose] = makeSprite(x, y, w, h, pixels * this.size, c => paintKid(c, this.who, pose));
    });
  }

  /** A pose for a while. @param {string} pose @param {number} [seconds] */
  feel(pose, seconds = 1.8) {
    this.mood = pose;
    this.moodLeft = seconds;
  }

  cheer(seconds = 1.8) {
    this.feel('glad', seconds);
    this.jump();
  }

  /** @param {number} dt */
  update(dt) {
    this.move(dt);
    this.moodLeft -= dt;
  }

  /**
   * @param {CanvasRenderingContext2D} c
   * @param {boolean} [ground=true]  with a shadow under the feet
   */
  draw(c, ground = true) {
    const walking = this.goal && this.sprites.stepA;
    let pose = this.pose;
    if (walking) pose = Math.floor(this.time * 6) % 2 ? 'stepA' : 'stepB';
    else if (this.moodLeft > 0 && this.sprites[this.mood]) pose = this.mood;
    else if (pose === 'stand' && this.time % 3.9 < 0.14) pose = 'blink';
    const s = this.sprites[pose];
    if (!s) return;
    const k = this.size;
    if (ground) shadow(c, this.x, this.y - 2 * k, k * (52 - this.height * 16));
    const bob = this.goal ? Math.abs(Math.sin(this.time * 9.4)) * 9 * k : 0;
    const breath = this.goal ? 0 : Math.sin(this.time * 2.3) * 0.008;
    c.save();
    c.translate(this.x, this.y - bob - this.height * 70 * k);
    c.rotate(this.goal ? Math.sin(this.time * 9.4) * 0.04 : 0);
    c.scale(k * (this.flip < 0 && walking ? -1 : 1) * (1 - breath), k * (1 + breath));
    c.drawImage(s.canvas, s.x, s.y, s.w, s.h);
    c.restore();
  }

  /** Is a tap on this child? */
  hit(p, margin = 24) {
    const k = this.size;
    return Math.abs(p.x - this.x) < 62 * k + margin && p.y < this.y + margin && p.y > this.y - 310 * k - margin;
  }

  dispose() {
    for (const pose of Object.keys(this.sprites)) releaseSprite(this.sprites[pose]);
  }
}

const STILL = 380;
const FACES = { front: 0, blink: 1, happy: 2, wow: 3 };
const image = new Image();

/** Loads Bubu's picture. @returns {Promise<void>} */
export const loadBubu = () => new Promise(resolve => {
  image.onload = image.onerror = () => resolve();
  image.src = 'assets/bubu/still.png';
});

/** Bubu, the plush ladybug. She goes everywhere in little hops. */
export class Bubu extends Actor {
  /** @param {number} size  the width of her picture, in stage units */
  constructor(size) {
    super();
    this.size = size;
    this.mood = 'front';
    this.moodLeft = 0;
    this.speed = 420;
    this.squash = 0;
  }

  cheer(seconds = 1.6) {
    this.mood = 'happy';
    this.moodLeft = seconds;
    this.jump();
  }

  wonder(seconds = 1.2) {
    this.mood = 'wow';
    this.moodLeft = seconds;
  }

  /** @param {number} dt */
  update(dt) {
    this.move(dt);
    this.moodLeft -= dt;
    this.squash = approach(this.squash, 0, 6, dt);
  }

  /** @param {CanvasRenderingContext2D} c @param {boolean} [ground=true] */
  draw(c, ground = true) {
    if (!image.naturalWidth) return;
    const { size } = this;
    const face = this.moodLeft > 0 ? this.mood : this.time % 3.7 < 0.13 ? 'blink' : 'front';
    const going = this.goal ? Math.abs(Math.sin(this.time * 8)) : 0;
    const up = Math.max(this.height * 0.34, going * 0.2);
    if (ground) shadow(c, this.x, this.y - size * 0.03, size * clamp(0.4 - up * 0.4, 0.2, 0.4));
    const squash = this.goal ? 0.05 - going * 0.1 : Math.sin(this.time * 2.1) * 0.012 - this.height * 0.05;
    c.save();
    c.translate(this.x, this.y - up * size);
    c.rotate(this.goal ? Math.sin(this.time * 8) * 0.06 : Math.sin(this.time * 1.1) * 0.015);
    // her picture looks a little to the right
    c.scale((this.flip < 0 ? -1 : 1) * (1 + squash), 1 - squash);
    c.drawImage(image, FACES[face] * STILL, 0, STILL, STILL, -size * 0.5, -size * 0.93, size, size);
    c.restore();
  }

  hit(p, margin = 16) {
    return Math.abs(p.x - this.x) < this.size * 0.42 + margin && p.y < this.y + margin && p.y > this.y - this.size * 0.85 - margin;
  }
}
