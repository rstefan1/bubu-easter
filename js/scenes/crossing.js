/**
 * @file The riddle of the first chapter: over the water. Luca uses his skill
 * for the first time. The children on this bank want to be on the other one,
 * and only two fit in the boat with him and Bubu.
 */

import { TAU, clamp, easeInOut } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { LIGHTS, paintBranch, paintMeadow, paintReeds, paintSky, paintHills, paintWater, paintWillow } from '../art/nature.js';
import { paintGlow } from '../art/signs.js';
import { paintBoat, paintChurch, paintJetty } from '../art/village.js';
import { Scene } from './scene.js';

const PASSENGERS = ['margareta', 'toma', 'viorica', 'narcis'];
const ROOM = 2;

export class Crossing extends Scene {
  constructor(game) {
    super(game);
    this.luca = new Kid('luca', 0.6, ['row', 'wave', 'stepA', 'stepB']);
    this.kids = PASSENGERS.map(who => new Kid(who, 0.6, ['stepA', 'stepB', 'wave']));
    this.bubu = new Bubu(130);
    /** 'near', 'boat' or 'far' for every child. */
    this.where = this.kids.map(() => 'near');
    this.captain = false;
    this.ready = false;
    /** Where the boat is: 0 at this bank, 1 at the other. */
    this.way = 0;
    this.sailing = 0;
    this.stroke = 0;
    this.layout();
    this.kids.forEach((kid, i) => kid.put(this.near[i].x, this.near[i].y));
    this.luca.put(this.lucaAt.x, this.lucaAt.y);
    this.bubu.put(this.bubuAt.x, this.bubuAt.y);
    game.ui.showNote('Atinge-l pe Luca. El știe să vâslească!');
  }

  layout() {
    const { stage, ui } = this.game;
    const v = this.view;
    const up = stage.upright;
    const w = v.right - v.left;
    const h = v.bottom - v.top;
    const top = ui.free().top;
    this.size = up ? 0.66 * (1 + (stage.ui - 1) * 0.3) : 0.6 * (1 + (stage.ui - 1) * 0.3);
    const s = this.size;
    if (up) {
      // this bank is below, the church on the other one above
      this.horizon = top + h * 0.12;
      this.farBank = top + h * 0.3;
      this.nearBank = v.top + h * 0.61;
      const row = this.nearBank + 330 * s;
      this.near = [0, 1, 2, 3].map(i => ({ x: v.left + w * (0.14 + i * 0.225), y: row + 90 * s + (i % 2) * 60 * s }));
      this.lucaAt = { x: v.left + w * 0.62, y: this.nearBank + 145 * s };
      this.bubuAt = { x: v.left + w * 0.84, y: this.nearBank + 150 * s };
      this.docks = [{ x: v.left + w * 0.33, y: this.nearBank - 20 }, { x: v.left + w * 0.62, y: this.farBank + 90 * s }];
      this.church = { x: v.left + w * 0.27, y: this.farBank - 40, k: 0.95 };
      this.far = [0, 1, 2, 3].map(i => ({ x: v.left + w * (0.5 + i * 0.145), y: this.farBank - 14 - (i % 2) * 26 }));
    } else {
      this.horizon = top + h * 0.2;
      this.nearBank = v.left + w * 0.33;
      this.farBank = v.left + w * 0.72;
      const ground = v.bottom - this.horizon;
      this.near = [0, 1, 2, 3].map(i => ({ x: v.left + w * (0.045 + i * 0.068), y: this.horizon + ground * (0.49 + (i % 2) * 0.13) }));
      this.lucaAt = { x: v.left + w * 0.245, y: this.horizon + ground * 0.95 };
      this.bubuAt = { x: v.left + w * 0.11, y: this.horizon + ground * 0.95 };
      const y = this.horizon + ground * 0.76;
      this.docks = [{ x: this.nearBank + 150 * s, y }, { x: this.farBank - 130 * s, y }];
      this.church = { x: v.left + w * 0.87, y: this.horizon + ground * 0.36, k: 0.86 };
      this.far = [0, 1, 2, 3].map(i => ({ x: v.left + w * (0.785 + i * 0.062), y: this.horizon + ground * (0.66 + (i % 2) * 0.14) }));
    }
    this.kids.forEach((kid, i) => {
      kid.size = s;
      const spot = this.where[i] === 'far' ? this.far[i] : this.near[i];
      if (this.where[i] !== 'boat') kid.put(spot.x, spot.y);
    });
    this.luca.size = s;
    if (!this.captain) this.luca.put(this.lucaAt.x, this.lucaAt.y);
    this.bubu.size = 205 * s;
    if (!this.captain) this.bubu.put(this.bubuAt.x, this.bubuAt.y);
    this.boatSize = 1.02 * s / 0.6;
  }

  jobs() {
    const pixels = this.game.stage.pixelRatio;
    const k = this.boatSize;
    return [
      ...this.luca.jobs(pixels),
      ...this.kids.reduce((all, kid) => all.concat(kid.jobs(pixels)), []),
      this.picture('back', [-170, -100, 340, 116], k, c => paintBoat(c, '#2f77b8', 'back')),
      this.picture('front', [-170, -100, 340, 116], k, c => paintBoat(c, '#2f77b8', 'front')),
      this.picture('glow', [-100, -100, 200, 200], this.size, paintGlow),
      this.picture('branch', [-6, -34, 132, 60], this.size, c => paintBranch(c, 118)),
    ];
  }

  paintBack(c, v) {
    const light = LIGHTS.evening;
    const up = this.game.stage.upright;
    const { horizon } = this;
    paintSky(c, v, horizon, light, { sunX: up ? 0.75 : 0.5, sunY: 0.62 });
    paintHills(c, v, horizon + 6, 80, light.hill[0], 'e1');
    paintHills(c, v, horizon + 6, 44, light.hill[1], 'e2');
    paintWater(c, v, horizon, v.bottom, light);
    const bank = (path, box, key) => {
      const g = c.createLinearGradient(0, horizon, 0, v.bottom);
      light.grass.forEach((colour, i) => g.addColorStop(i / 2, colour));
      c.fillStyle = g;
      c.strokeStyle = '#d9b98a';
      c.lineWidth = 18;
      c.lineJoin = 'round';
      c.beginPath();
      path();
      c.closePath();
      c.stroke();
      c.fill();
      c.save();
      c.clip();
      paintMeadow(c, box, Math.round((box.x1 - box.x0) * (box.y1 - box.y0) / 5600), light, key);
      c.restore();
    };
    const wave = i => Math.sin(i * 1.3) * 14;
    if (up) {
      bank(() => {
        c.moveTo(v.left - 40, horizon + 34);
        c.lineTo(v.right + 40, horizon + 20);
        for (let i = 0; i <= 12; i++) c.lineTo(v.right + 40 - (v.right - v.left + 80) * i / 12, this.farBank + 26 + wave(i));
      }, { x0: v.left, y0: horizon + 40, x1: v.right, y1: this.farBank + 30 }, 'far');
      bank(() => {
        for (let i = 0; i <= 12; i++) c.lineTo(v.left - 40 + (v.right - v.left + 80) * i / 12, this.nearBank + 40 + wave(i + 3));
        c.lineTo(v.right + 40, v.bottom + 40);
        c.lineTo(v.left - 40, v.bottom + 40);
      }, { x0: v.left, y0: this.nearBank + 50, x1: v.right, y1: v.bottom }, 'near');
    } else {
      const ground = v.bottom - horizon;
      bank(() => {
        c.moveTo(v.left - 40, horizon + ground * 0.12);
        for (let i = 0; i <= 10; i++) c.lineTo(this.nearBank - 190 * (1 - i / 10) ** 1.6 + wave(i), horizon + ground * (0.13 + i / 10));
        c.lineTo(v.left - 40, v.bottom + 40);
      }, { x0: v.left, y0: horizon + ground * 0.14, x1: this.nearBank + 20, y1: v.bottom }, 'near');
      bank(() => {
        c.moveTo(v.right + 40, horizon + ground * 0.08);
        for (let i = 0; i <= 10; i++) c.lineTo(this.farBank + 150 * (1 - i / 10) ** 1.6 + wave(i + 2), horizon + ground * (0.1 + i / 10));
        c.lineTo(v.right + 40, v.bottom + 40);
      }, { x0: this.farBank - 10, y0: horizon + ground * 0.12, x1: v.right, y1: v.bottom }, 'far');
    }
    c.save();
    c.translate(this.church.x, this.church.y);
    c.scale(this.church.k, this.church.k);
    paintChurch(c);
    c.restore();
    if (up) paintWillow(c, v.right - 40, this.farBank - 90, 250, 'x');
    else paintWillow(c, v.left + 70, horizon + (v.bottom - horizon) * 0.36, 330, 'x');
    const s = this.size / 0.6;
    const [a, b] = this.docks;
    const jetty = (x, y, w) => {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      paintJetty(c, w);
      c.restore();
    };
    if (up) {
      jetty(a.x - 100 * s, a.y + 52 * s, 200);
      jetty(b.x - 100 * s, b.y - 62 * s, 200);
    } else {
      jetty(this.nearBank - 80 * s, a.y - 12, 110);
      jetty(this.farBank - 20 * s, b.y - 12, 110);
    }
    paintReeds(c, up ? v.left + 60 : this.nearBank + 60, up ? this.nearBank - 10 : horizon + 60, 120, 120, 'x1');
    paintReeds(c, up ? v.right - 60 : this.farBank - 130, up ? this.nearBank - 60 : horizon + 110, 140, up ? 150 : 110, 'x2');
  }

  start() {
    super.start();
    this.kids.forEach((kid, i) => this.later(0.3 + i * 0.25, () => kid.feel('wave', 1.4)));
  }

  /** The boat's place now. @private */
  get boat() {
    const [a, b] = this.docks;
    const u = easeInOut(this.way);
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
  }

  /** Seats: Luca, Bubu, two children. @private */
  seat(i) {
    return { x: [-86, 104, -20, 46][i] * this.boatSize, y: [-4, -24, -6, -6][i] * this.boatSize };
  }

  get aboard() {
    return this.where.filter(w => w === 'boat').length;
  }

  down(p) {
    if (!this.started || this.done || this.sailing) return;
    const { audio, ui } = this.game;
    if (!this.captain) {
      if (!this.luca.hit(p, 40)) {
        this.luca.feel('wave', 1.4);
        this.luca.jump();
        return;
      }
      this.captain = true;
      audio.effect('found');
      const seat = this.seat(0);
      const boat = this.boat;
      this.luca.speed = this.bubu.speed = 560;
      this.luca.goTo(boat.x + seat.x, boat.y + seat.y, () => {
        this.luca.pose = 'row';
        audio.effect('splash');
        this.bubu.cheer();
        this.ready = true;
        ui.showNote('Atinge doi copii ca să urce în barcă.');
      });
      const front = this.seat(1);
      this.bubu.goTo(boat.x + front.x, boat.y + front.y);
      return;
    }
    if (!this.ready) return;
    const boat = this.boat;
    const i = this.kids.findIndex((kid, n) => this.where[n] !== 'far' && !kid.goal && kid.hit(p, 14));
    if (i >= 0 && this.where[i] === 'near') {
      if (this.aboard === ROOM) {
        // full: the boat rocks, Luca shakes his head
        audio.effect('oops');
        this.bubu.wonder();
        ui.showNote('Barca e plină! Atinge celălalt mal.');
        return;
      }
      const free = this.seats || (this.seats = [null, null]);
      const place = free[0] === null ? 0 : 1;
      free[place] = i;
      this.where[i] = 'boat';
      const seat = this.seat(2 + place);
      const kid = this.kids[i];
      kid.speed = 620;
      audio.effect('hop');
      this.boarding = (this.boarding || 0) + 1;
      kid.goTo(boat.x + seat.x, boat.y + seat.y, () => {
        kid.cheer(1);
        this.boarding--;
        audio.effect('splash');
        if (this.aboard === ROOM) ui.showNote('Gata! Atinge celălalt mal.');
      });
      return;
    }
    if (i >= 0) {
      // changes their mind and steps out
      this.leave(i, this.near[i], 'near');
      ui.showNote('Atinge doi copii ca să urce în barcă.');
      return;
    }
    const up = this.game.stage.upright;
    const across = up ? p.y < boat.y - 60 : p.x > boat.x + 130 * this.boatSize;
    if (across || Math.abs(p.x - boat.x) < 160 * this.boatSize && Math.abs(p.y - boat.y) < 120) {
      if (!this.aboard || this.boarding) {
        if (!this.aboard) ui.showNote('Barca e goală! Atinge doi copii.');
        return;
      }
      this.sailing = 1;
      ui.hideNote();
      audio.effect('row');
    }
  }

  /** @private */
  leave(i, spot, to) {
    this.where[i] = to;
    this.seats[this.seats.indexOf(i)] = null;
    this.kids[i].speed = 520;
    this.kids[i].goTo(spot.x, spot.y, () => this.kids[i].cheer(1.2));
    this.game.audio.effect('hop');
  }

  /** @private The boat has reached a bank. */
  landed() {
    const { audio, ui } = this.game;
    if (this.sailing > 0) {
      this.sailing = 0;
      this.kids.forEach((_, i) => {
        if (this.where[i] === 'boat') this.leave(i, this.far[i], 'far');
      });
      audio.effect('giggle', this.where.length);
      if (this.where.every(w => w === 'far')) {
        this.arrived();
        return;
      }
      this.sailing = 0.001;   // keeps the taps out until the boat turns
      this.later(1.2, () => {
        this.sailing = -1;
        ui.showNote('Luca se întoarce după ceilalți.');
      });
    } else {
      this.sailing = 0;
      ui.showNote('Atinge copiii care au rămas.');
    }
  }

  /** @private Everybody is by the church: the bell rings. */
  arrived() {
    const { audio, particles } = this.game;
    this.done = true;
    const last = this.game.stage.upright ? { x: this.church.x + 40, y: this.farBank - 6 } : { x: this.farBank + 135, y: this.docks[1].y + 78 };
    this.later(0.6, () => {
      this.luca.pose = 'stand';
      this.luca.goTo(last.x, last.y, () => this.luca.cheer(4));
      this.bubu.goTo(last.x + 120 * this.size, last.y + 14, () => this.bubu.cheer(4));
    });
    for (let i = 0; i < 4; i++) {
      this.later(1.4 + i * 1.1, () => {
        audio.effect('bell');
        particles.burst('glow', this.church.x - 78 * this.church.k, this.church.y - 205 * this.church.k, 8, 170, 0.8);
      });
    }
    this.later(1.9, () => this.kids.forEach((kid, i) => this.later(i * 0.2, () => kid.cheer(3))));
    this.later(4.4, () => this.finish());
  }

  update(dt) {
    this.kids.forEach(k => k.update(dt));
    this.luca.update(dt);
    this.bubu.update(dt);
    if (Math.abs(this.sailing) < 1) return;
    const before = this.stroke;
    this.stroke += dt * 5;
    if (Math.floor(this.stroke / TAU) !== Math.floor(before / TAU)) this.game.audio.effect('row');
    this.way = clamp(this.way + this.sailing * dt / (this.sailing > 0 ? 3 : 1.9), 0, 1);
    if (this.way === (this.sailing > 0 ? 1 : 0)) this.landed();
  }

  draw(c) {
    const pulse = 1 + Math.sin(this.time * 4) * 0.08;
    const boat = this.boat;
    const glow = p => this.stamp(c, 'glow', p.x, p.y, 0.95 * pulse, 0, 0.36 * pulse);
    if (this.started && !this.done && !this.sailing) {
      if (!this.captain) glow(this.luca);
      else if (this.ready && this.aboard < ROOM) this.kids.forEach((kid, i) => { if (this.where[i] === 'near') glow(kid); });
      else if (this.aboard && !this.boarding) glow({ x: this.docks[1].x, y: this.docks[1].y });
    }
    // on the banks, from the back to the front
    const people = this.kids.filter((_, i) => this.where[i] !== 'boat' || this.kids[i].goal);
    const seated = this.captain && !this.done;
    if (!seated || this.luca.goal) people.push(this.luca);
    if (!seated || this.bubu.goal) people.push(this.bubu);
    people.sort((a, b) => a.y - b.y);
    const behind = this.game.stage.upright ? boat.y - 20 : -1e9;
    for (const p of people) if (p.y < behind) this.person(c, p);
    c.save();
    c.translate(boat.x, boat.y + Math.sin(this.time * 2) * 3);
    c.scale(this.sailing < 0 ? -1 : 1, 1);
    this.stamp(c, 'back', 0, 0);
    if (seated) {
      const sit = (who, i) => {
        if (who.goal) return;
        const s = this.seat(i);
        who.put(s.x, s.y);
        who.draw(c, false);
        // back in the coordinates of the stage
        who.put(boat.x + s.x, boat.y + s.y);
      };
      sit(this.luca, 0);
      this.kids.forEach((kid, i) => { if (this.where[i] === 'boat') sit(kid, 2 + this.seats.indexOf(i)); });
      sit(this.bubu, 1);
    }
    this.stamp(c, 'front', 0, 0);
    if (seated) {
      const k = this.boatSize;
      const a = Math.sin(this.stroke);
      c.strokeStyle = '#b98a55';
      c.lineWidth = 8 * k;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-70 * k, -62 * k);
      c.lineTo((-104 + a * 26) * k, 16 * k);
      c.stroke();
      c.lineWidth = 17 * k;
      c.beginPath();
      c.moveTo((-98 + a * 21) * k, 3 * k);
      c.lineTo((-104 + a * 26) * k, 16 * k);
      c.stroke();
    }
    c.restore();
    for (const p of people) if (p.y >= behind) this.person(c, p);
    this.game.particles.draw(c);
  }

  /** @private The children carry their willow branches. */
  person(c, p) {
    p.draw(c);
    if (p === this.bubu || p === this.luca && !this.done) return;
    const k = p.size;
    const up = p.height * 70 * k;
    this.stamp(c, 'branch', p.x + 50 * k, p.y - 88 * k - up, 1, -1.25 + Math.sin(this.time * 2 + p.time) * 0.05);
  }

  dispose() {
    super.dispose();
    this.kids.forEach(k => k.dispose());
    this.luca.dispose();
  }
}
