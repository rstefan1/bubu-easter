/**
 * @file Mission: willow from among the reeds. Luca rows where the child's
 * finger points; the thickets of reeds stand in the way. By every willow a
 * branch falls into the boat. In the harder version the wind blows and three
 * lost ducklings must be led to their mother.
 */

import { TAU, approach, clamp } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { paintDuck, paintFrog } from '../art/animals.js';
import { LIGHTS, paintBranch, paintLily, paintMeadow, paintReeds, paintWater, paintWillow } from '../art/nature.js';
import { paintGlow } from '../art/signs.js';
import { paintBoat } from '../art/village.js';
import { Scene } from '../scenes/scene.js';

/** Places on the water, 0…1 across a wide screen; on a tall one they are turned. */
const WILLOWS = [[0.3, 0.2], [0.42, 0.84], [0.62, 0.46], [0.86, 0.17], [0.91, 0.82]];
const MORE_WILLOWS = [[0.13, 0.92]];
const REEDS = [[0.21, 0.42], [0.25, 0.7], [0.42, 0.42], [0.54, 0.17], [0.55, 0.74], [0.72, 0.22], [0.76, 0.62], [0.74, 0.92], [0.93, 0.48]];
const DUCKLINGS = [[0.5, 0.58], [0.34, 0.95], [0.97, 0.3]];
const START = [0.07, 0.56];
const MOTHER = [0.07, 0.2];

/** The trail of the boat, on which the ducklings swim: a ring of places. */
const TRAIL = 60;

export class WillowBoat extends Scene {
  constructor(game, hard) {
    super(game);
    this.hard = hard;
    this.luca = new Kid('luca', 0.42, ['row']);
    this.luca.pose = 'row';
    this.bubu = new Bubu(110);
    this.boat = { x: 0, y: 0, vx: 0, vy: 0, flip: 1, stroke: 0, tilt: 0 };
    this.goal = null;
    this.keys = {};
    this.gathered = 0;
    this.gust = 0;
    this.nextGust = 4;
    this.wind = { x: 0, y: 0 };
    this.wall = null;
    this.trail = [];
    for (let i = 0; i < TRAIL; i++) this.trail.push({ x: 0, y: 0 });
    this.head = 0;
    /** Bubu's jump to a willow and back: which one, and how far it is, 0…1. */
    this.trip = null;
    this.still = 0;
    this.keep = 0;
    this.before = { x: 0, y: 0 };
    this.willows = WILLOWS.concat(hard ? MORE_WILLOWS : []).map(at => ({ at, x: 0, y: 0, got: false }));
    this.reeds = REEDS.map((at, i) => ({ at, x: 0, y: 0, kind: i % 3, sway: 0 }));
    this.ducklings = hard ? DUCKLINGS.map(at => ({ at, x: 0, y: 0, follows: -1, home: false, flip: 1 })) : [];
    this.frogs = [0.35, 0.8].map(t => ({ t, x: 0, y: 0, hop: 0, near: false }));
    this.following = 0;
    this.fresh = true;
    this.layout();
    this.onKey = e => {
      if (e.key.indexOf('Arrow') !== 0) return;
      this.keys[e.key] = e.type === 'keydown';
      e.preventDefault();
    };
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onKey);
  }

  layout() {
    const { stage, ui } = this.game;
    const free = ui.free();
    const v = this.view;
    const up = stage.upright;
    const f = { x: v.left + 40, y: free.top + 70, w: v.right - v.left - 80, h: free.bottom - free.top - 110 };
    const old = this.field;
    this.field = f;
    const at = ([a, b]) => (up ? { x: f.x + f.w * b, y: f.y + f.h * (1 - a) } : { x: f.x + f.w * a, y: f.y + f.h * b });
    this.k = clamp(Math.sqrt(f.w * f.h) / 1100, 0.82, 1.15) * (up ? 0.9 : 1);
    for (const list of [this.willows, this.reeds, this.ducklings]) for (const o of list) Object.assign(o, at(o.at));
    Object.assign(this.frogs[0], at([0.47, 0.98]));
    Object.assign(this.frogs[1], at([0.66, 0.03]));
    this.mother = at(MOTHER);
    if (this.fresh) {
      Object.assign(this.boat, at(START));
      this.fresh = false;
    } else {
      this.boat.x = f.x + (this.boat.x - old.x) / old.w * f.w;
      this.boat.y = f.y + (this.boat.y - old.y) / old.h * f.h;
    }
    this.trail.forEach(p => {
      p.x = this.boat.x;
      p.y = this.boat.y;
    });
    this.goal = null;
    this.luca.size = 0.43 * this.k;
    this.bubu.size = 105 * this.k;
  }

  jobs() {
    const { k } = this;
    const pixels = this.game.stage.pixelRatio;
    return [
      ...this.luca.jobs(pixels),
      this.picture('back', [-170, -100, 340, 116], 0.62 * k, c => paintBoat(c, '#d2403c', 'back')),
      this.picture('front', [-170, -100, 340, 116], 0.62 * k, c => paintBoat(c, '#d2403c', 'front')),
      ...[0, 1, 2].map(i => this.picture('reeds' + i, [-140, -200, 280, 236], k, c => paintReeds(c, 0, 0, 200, 165, 'm' + i))),
      ...[0, 1].map(i => this.picture('willow' + i, [-175, -330, 350, 350], 0.78 * k, c => paintWillow(c, 0, 0, 310, 'm' + i))),
      this.picture('branch', [-6, -34, 132, 60], 0.75 * k, c => paintBranch(c, 118)),
      this.picture('glow', [-100, -100, 200, 200], k, paintGlow),
      this.picture('duck', [-54, -64, 120, 80], 0.95 * k, c => paintDuck(c, false)),
      this.picture('duckling', [-54, -64, 120, 80], 0.62 * k, c => paintDuck(c, true)),
      this.picture('frog', [-42, -46, 84, 50], 0.85 * k, paintFrog),
    ];
  }

  paintBack(c, v) {
    const light = LIGHTS.day;
    const { k } = this;
    paintWater(c, v, v.top, v.bottom, light, true);
    // the banks all around, with a soft wavy edge
    const edge = 26 * k;
    c.fillStyle = light.grass[1];
    c.strokeStyle = 'rgba(214,196,140,.9)';
    c.lineWidth = 12;
    for (const side of [2, 3, 0, 1]) {
      const tall = side > 1;
      const from = tall ? v.top : v.left;
      const to = tall ? v.bottom : v.right;
      const wall = [v.top, v.bottom, v.left, v.right][side];
      const s = side % 2 ? -1 : 1;
      c.beginPath();
      for (let t = from - 30; t <= to + 30; t += 22) {
        const deep = wall + s * (edge * (side === 0 ? 1.9 : 1) + Math.sin(t / 90 + side) * edge * 0.45 + Math.sin(t / 37) * 5);
        if (tall) c.lineTo(deep, t);
        else c.lineTo(t, deep);
      }
      c.stroke();
      if (tall) {
        c.lineTo(wall - s * 40, to + 30);
        c.lineTo(wall - s * 40, from - 30);
      } else {
        c.lineTo(to + 30, wall - s * 40);
        c.lineTo(from - 30, wall - s * 40);
      }
      c.fill();
    }
    paintMeadow(c, { x0: v.left, y0: v.bottom - edge, x1: v.right, y1: v.bottom + 20 }, Math.round((v.right - v.left) / 40), light, 'bank');
    // an islet under every willow
    for (const w of this.willows) {
      c.fillStyle = 'rgba(214,196,140,.95)';
      c.beginPath();
      c.ellipse(w.x, w.y + 6 * k, 74 * k, 27 * k, 0, 0, TAU);
      c.fill();
      c.fillStyle = light.grass[1];
      c.beginPath();
      c.ellipse(w.x, w.y + 2 * k, 66 * k, 22 * k, 0, 0, TAU);
      c.fill();
      paintMeadow(c, { x0: w.x - 50 * k, y0: w.y, x1: w.x + 50 * k, y1: w.y + 16 * k }, 9, light, 'islet' + w.at[0]);
    }
    for (const [i, frog] of this.frogs.entries()) paintLily(c, frog.x, frog.y + 4, 42 * k, i === 0);
    for (let i = 0; i < 16; i++) {
      const r = this.reeds[i % this.reeds.length];
      paintLily(c, r.x + Math.cos(i * 2.4) * 135 * k, r.y + Math.sin(i * 2.4) * 58 * k + 8, (15 + (i % 4) * 5) * k, i % 4 === 1);
    }
  }

  start() {
    super.start();
    this.count();
  }

  /** @private */
  count() {
    const home = this.ducklings.filter(d => d.home).length;
    this.game.ui.setCounter(`Salcie\u00a0${this.gathered}/${this.willows.length}` + (this.hard ? ` Boboci\u00a0${home}/3` : ''));
  }

  down(p) {
    this.goal = { x: p.x, y: p.y };
  }

  move(p) {
    if (this.game.input.down && this.goal) this.goal = { x: p.x, y: p.y };
  }

  update(dt) {
    this.luca.update(dt);
    this.bubu.update(dt);
    if (this.started && !this.done) this.steer(dt);
    else {
      this.boat.vx = approach(this.boat.vx, 0, 2, dt);
      this.boat.vy = approach(this.boat.vy, 0, 2, dt);
    }
    for (const r of this.reeds) r.sway = approach(r.sway, 0, 2.2, dt);
    if (this.trip) this.jump(dt);
    for (const frog of this.frogs) {
      const near = Math.abs(frog.x - this.boat.x) + Math.abs(frog.y - this.boat.y) < 190 * this.k;
      if (near && !frog.near) {
        frog.hop = 1;
        this.game.audio.effect('croak');
      }
      frog.near = near;
      frog.hop = Math.max(0, frog.hop - dt * 1.4);
    }
    this.swim(dt);
  }

  /** The boat follows the finger, slides along the reeds. @private */
  steer(dt) {
    const { boat, k, field: f, keys } = this;
    const { audio, particles } = this.game;
    let ax = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
    let ay = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
    let pull = ax || ay ? 1 : 0;
    if (this.trip) pull = 0;
    else if (pull) this.goal = null;
    else if (this.goal) {
      ax = this.goal.x - boat.x;
      ay = this.goal.y + 12 * k - boat.y;
      const d = Math.sqrt(ax * ax + ay * ay);
      if (d < 24 * k) {
        if (!this.game.input.down) this.goal = null;
      } else pull = clamp(d / (130 * k), 0.35, 1);
    }
    const length = Math.sqrt(ax * ax + ay * ay) || 1;
    const speed = 310 * k * pull;
    ax /= length;
    ay /= length;
    boat.vx = approach(boat.vx, ax * speed, 3.2, dt);
    boat.vy = approach(boat.vy, ay * speed, 3.2, dt);
    if (!this.trip) this.blow(dt);
    this.unstick(pull, dt);
    boat.x += (boat.vx + this.wind.x) * dt;
    boat.y += (boat.vy + this.wind.y) * dt;
    this.keepOut(ax, ay, pull ? speed : 0, dt);
    boat.x = clamp(boat.x, f.x + 60 * k, f.x + f.w - 60 * k);
    boat.y = clamp(boat.y, f.y + 6 * k, f.y + f.h);
    if (Math.abs(boat.vx) > 40) boat.flip = boat.vx < 0 ? -1 : 1;
    const v = Math.sqrt(boat.vx * boat.vx + boat.vy * boat.vy);
    const before = boat.stroke;
    boat.stroke += dt * v / (62 * k);
    if (Math.floor(boat.stroke / TAU) !== Math.floor(before / TAU)) {
      audio.effect('row');
      particles.burst('drop', boat.x - boat.flip * 30 * k, boat.y + 8 * k, 4, 80, 0.45, 260);
    }
    // the trail for the ducklings
    const last = this.trail[this.head];
    if (Math.abs(last.x - boat.x) + Math.abs(last.y - boat.y) > 15 * k) {
      this.head = (this.head + 1) % TRAIL;
      this.trail[this.head].x = boat.x;
      this.trail[this.head].y = boat.y;
    }
    this.gather();
  }

  /** @private In the harder version the wind pushes the boat now and then. */
  blow(dt) {
    if (!this.hard) return;
    this.nextGust -= dt;
    if (this.nextGust < 0) {
      this.nextGust = 7 + Math.random() * 3;
      this.gust = 1.8;
      const a = Math.random() < 0.5 ? 0.25 : Math.PI - 0.25;
      this.gustX = Math.cos(a);
      this.gustY = Math.sin(a) * (Math.random() < 0.5 ? -1 : 1);
      this.game.audio.effect('wind');
      this.bubu.wonder();
    }
    this.gust = Math.max(0, this.gust - dt);
    const force = Math.sin(clamp(this.gust / 1.8, 0, 1) * Math.PI) * 190 * this.k;
    this.wind.x = force ? this.gustX * force : 0;
    this.wind.y = force ? this.gustY * force : 0;
    if (this.gust > 0.5 && Math.random() < dt * 26) {
      const v = this.view;
      this.game.particles.add('leaf', this.gustX > 0 ? v.left : v.right, v.top + Math.random() * (v.bottom - v.top), this.gustX * 900, this.gustY * 500, 0.8, 1.7);
    }
  }

  /**
   * @private The reeds and the islets cannot be crossed: the boat is pushed out
   * and helped along their edge, always on the same side, so it never gets stuck.
   */
  keepOut(ax, ay, speed, dt) {
    const { boat, k } = this;
    let touched = false;
    const check = (o, rx, ry, reeds) => {
      const nx = (boat.x - o.x) / rx;
      const ny = (boat.y - o.y) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (d >= 1) return;
      let gx = nx / rx;
      let gy = ny / ry;
      const g = Math.sqrt(gx * gx + gy * gy) || 1;
      gx /= g;
      gy /= g;
      const u = d || 0.001;
      boat.x = o.x + nx / u * rx;
      boat.y = o.y + ny / u * ry;
      const into = boat.vx * gx + boat.vy * gy;
      if (into < 0) {
        boat.vx -= gx * into;
        boat.vy -= gy * into;
      }
      touched = true;
      const heading = ax * gx + ay * gy;
      if (speed && heading < 0) {
        if (this.wall !== o && this.keep <= 0) this.side = -gy * ax + gx * ay < 0 ? -1 : 1;
        this.wall = o;
        const help = -heading * speed * 1.5 * dt;
        boat.x += -gy * this.side * help;
        boat.y += gx * this.side * help;
      }
      if (reeds && into < -60) {
        if (o.sway < 0.25) this.game.audio.effect('rustle');
        o.sway = 1;
      }
    };
    for (const r of this.reeds) check(r, 132 * k, 56 * k, true);
    for (const w of this.willows) check(w, 112 * k, 44 * k, false);
    if (!touched) this.wall = null;
  }

  /** @private Caught between the reeds and the bank: tries the other way round. */
  unstick(pull, dt) {
    const { boat, before } = this;
    this.keep -= dt;
    this.still += dt;
    if (this.still < 0.7) return;
    this.still = 0;
    const moved = Math.abs(boat.x - before.x) + Math.abs(boat.y - before.y);
    before.x = boat.x;
    before.y = boat.y;
    if (pull && this.wall && moved < 60 * this.k) {
      this.side = -this.side;
      this.keep = 2.4;
    }
  }

  /** @private Bubu jumps on the islet, breaks a branch and comes back with it. */
  jump(dt) {
    const { trip, boat, k } = this;
    const { audio, particles } = this.game;
    const before = trip.t;
    trip.t += dt / 1.25;
    if (before < 0.4 && trip.t >= 0.4) {
      audio.effect('rustle');
      particles.burst('leaf', trip.to.x, trip.to.y - 90 * k, 10, 150, 0.7, 160);
    }
    if (trip.t < 1) return;
    this.trip = null;
    audio.effect('collect', this.gathered);
    this.gathered++;
    this.bubu.cheer();
    this.luca.feel('glad', 0.9);
    particles.burst('star', boat.x, boat.y - 60 * k, 6, 150, 0.6);
    this.count();
  }

  /** @private Willows and ducklings near the boat. */
  gather() {
    const { boat, k } = this;
    const { audio, particles } = this.game;
    const near = (o, r) => (boat.x - o.x) ** 2 + ((boat.y - o.y) * 1.5) ** 2 < (r * k) ** 2;
    for (const w of this.willows) {
      if (w.got || this.trip || !near(w, 172)) continue;
      w.got = true;
      this.trip = { to: { x: w.x + (boat.x < w.x ? -34 : 34) * k, y: w.y + 12 * k }, t: 0 };
      audio.effect('hop');
    }
    for (const d of this.ducklings) {
      if (d.follows < 0 && !d.home && near(d, 135)) {
        d.follows = this.following++;
        audio.effect('peep');
        this.bubu.cheer();
      }
    }
    if (this.following && near(this.mother, 250)) {
      for (const d of this.ducklings) {
        if (d.follows < 0) continue;
        d.follows = -1;
        d.home = true;
        particles.burst('star', this.mother.x, this.mother.y - 20, 6, 150, 0.7);
      }
      this.following = 0;
      audio.effect('quack');
      this.count();
    }
    if (!this.trip && this.gathered === this.willows.length && this.ducklings.every(d => d.home)) {
      this.done = true;
      this.goal = null;
      this.bubu.cheer(3);
      this.luca.feel('glad', 3);
      audio.effect('giggle');
      for (let i = 0; i < 4; i++) this.later(i * 0.25, () => particles.burst('star', boat.x + (i - 1.5) * 50 * k, boat.y - 80 * k, 8, 210, 0.8));
      this.later(1.7, () => this.finish());
    }
  }

  /** @private The ducklings: behind the boat, or around their mother. */
  swim(dt) {
    this.ducklings.forEach((d, i) => {
      let x = d.at ? d.x : 0;
      let y = d.y;
      if (d.follows >= 0) {
        const p = this.trail[(this.head - 8 - d.follows * 4 + TRAIL * 2) % TRAIL];
        x = p.x;
        y = p.y;
      } else if (d.home) {
        x = this.mother.x + Math.cos(this.time * 0.6 + i * 2.1) * 62 * this.k;
        y = this.mother.y + 8 + Math.sin(this.time * 0.6 + i * 2.1) * 26 * this.k;
      } else return;
      if (Math.abs(x - d.x) > 0.4) d.flip = x < d.x ? -1 : 1;
      d.x = approach(d.x, x, 4, dt);
      d.y = approach(d.y, y, 4, dt);
    });
  }

  /** @private */
  drawBoat(c) {
    const { boat, k } = this;
    const bob = Math.sin(this.time * 2.2) * 2.5;
    c.save();
    c.translate(boat.x, boat.y + bob);
    // the ring of foam
    c.strokeStyle = 'rgba(255,255,255,.5)';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(0, 4 * k, (84 + Math.sin(this.time * 3) * 4) * k, 15 * k, 0, 0, TAU);
    c.stroke();
    c.scale(boat.flip, 1);
    c.rotate(Math.sin(this.time * 1.7) * 0.025);
    this.stamp(c, 'back', 0, 0);
    this.luca.put(-24 * k, -4 * k);
    this.luca.draw(c, false);
    for (let i = 0; i < this.gathered; i++) this.stamp(c, 'branch', (-8 + (i % 3) * 7) * k, (-24 - i * 5) * k, 0.8, -0.35 + (i % 3) * 0.16);
    if (!this.trip) {
      this.bubu.put(50 * k, -8 * k);
      this.bubu.draw(c, false);
    }
    this.stamp(c, 'front', 0, 0);
    // the oar
    const s = Math.sin(boat.stroke);
    c.strokeStyle = '#b98a55';
    c.lineWidth = 6 * k;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-18 * k, -46 * k);
    c.lineTo((-46 + s * 26) * k, (14 + Math.cos(boat.stroke) * 5) * k);
    c.stroke();
    c.lineWidth = 13 * k;
    c.beginPath();
    c.moveTo((-41 + s * 21) * k, (3 + Math.cos(boat.stroke) * 4) * k);
    c.lineTo((-46 + s * 26) * k, (14 + Math.cos(boat.stroke) * 5) * k);
    c.stroke();
    c.restore();
  }

  draw(c) {
    const { k, boat } = this;
    const pulse = 1 + Math.sin(this.time * 4) * 0.07;
    for (const w of this.willows) if (!w.got) this.stamp(c, 'glow', w.x, w.y + 4 * k, 1.35 * pulse, 0, 0.5 * pulse);
    if (this.goal && this.started && !this.done) {
      c.strokeStyle = 'rgba(255,255,255,.85)';
      c.lineWidth = 5;
      c.beginPath();
      c.ellipse(this.goal.x, this.goal.y, 20 * k * pulse, 10 * k * pulse, 0, 0, TAU);
      c.stroke();
    }
    for (const frog of this.frogs) this.stamp(c, 'frog', frog.x, frog.y - Math.sin(frog.hop * Math.PI) * 60 * k, 1);
    const t = this.time * 0.25;
    const mx = this.mother.x + (this.hard ? 0 : Math.sin(t) * 40 * k);
    this.stamp(c, 'duck', mx, this.mother.y + Math.sin(this.time * 2) * 2, this.hard || Math.cos(t) > 0 ? 1 : -1);
    for (const d of this.ducklings) this.stamp(c, 'duckling', d.x, d.y + Math.sin(this.time * 3 + d.x) * 2, d.flip);
    // what is further up the picture is behind; the boat goes between
    const line = boat.y;
    this.plants(c, y => y <= line);
    this.drawBoat(c);
    this.plants(c, y => y > line);
    if (this.trip) {
      const { to, t: u } = this.trip;
      const back = u > 0.6;
      const way = u < 0.35 ? u / 0.35 : back ? (1 - u) / 0.4 : 1;
      const x = boat.x + boat.flip * 50 * k;
      const y = boat.y - 8 * k;
      this.bubu.put(x + (to.x - x) * way, y + (to.y - y) * way - Math.sin(way * Math.PI) * 80 * k);
      this.bubu.draw(c, false);
      if (u > 0.4) this.stamp(c, 'branch', this.bubu.x, this.bubu.y - 74 * k, 1.15, -0.6);
    }
    this.game.particles.draw(c);
  }

  /** @private */
  plants(c, where) {
    const { boat, k } = this;
    // turned pictures cost more: on a slow device the wind is still
    const calm = this.game.stage.light;
    // whatever would hide the boat becomes see-through
    const hides = (o, w, h) => o.y > boat.y && o.y - boat.y < h * k && Math.abs(o.x - boat.x) < w * k;
    this.willows.forEach((w, i) => {
      if (!where(w.y)) return;
      if (hides(w, 170, 260)) c.globalAlpha = 0.5;
      this.stamp(c, 'willow' + i % 2, w.x, w.y, i % 3 === 1 ? -1 : 1, calm ? 0 : Math.sin(this.time * 0.9 + i) * 0.008);
      c.globalAlpha = 1;
    });
    this.reeds.forEach((r, i) => {
      if (!where(r.y)) return;
      if (hides(r, 150, 150)) c.globalAlpha = 0.6;
      this.stamp(c, 'reeds' + r.kind, r.x, r.y, 1, (calm ? 0 : Math.sin(this.time * 1.1 + i) * 0.012) + (r.sway > 0.02 ? Math.sin(this.time * 22) * 0.04 * r.sway : 0));
      c.globalAlpha = 1;
    });
  }

  dispose() {
    super.dispose();
    this.luca.dispose();
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('keyup', this.onKey);
  }
}
