/**
 * @file The village of a chapter. The children who need Bubu stand in it,
 * each with a sign over the head; a tap sends Bubu to one of them. The rest
 * of the village can be touched too: the bell, the storks, the boat.
 */

import { approach, clamp } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { paintPelican, paintStork } from '../art/animals.js';
import { vertical } from '../art/colour.js';
import { millAt, paintDelta } from '../art/delta.js';
import { LIGHTS, paintLily, paintMeadow, paintReeds, paintWater, paintWillow } from '../art/nature.js';
import { paintGlow, paintSign } from '../art/signs.js';
import { paintBarrel, paintBasket, paintBoat, paintChurch, paintFence, paintHouse, paintJetty, paintNets, paintSails } from '../art/village.js';
import { Scene } from './scene.js';

export class Village extends Scene {
  /**
   * @param {import('./scene.js').Game} game
   * @param {import('../game/story.js').Chapter} chapter
   * @param {boolean[]} done  the missions finished
   */
  constructor(game, chapter, done) {
    super(game);
    this.chapter = chapter;
    this.doneMissions = done;
    this.kids = chapter.missions.map(m => new Kid(m.kid, 0.6, ['wave', 'shy']));
    this.kids[0].pose = done[0] ? 'stand' : 'shy';
    this.bubu = new Bubu(130);
    this.stork = 0;
    this.bell = 0;
    this.rock = 0;
    this.pelican = -0.2;
    this.layout();
    this.bubu.put(this.home.x, this.home.y);
  }

  layout() {
    const { stage } = this.game;
    const v = this.view;
    const w = v.right - v.left;
    const h = v.bottom - v.top;
    const up = stage.upright;
    this.horizon = v.top + h * (up ? 0.27 : 0.32);
    const ground = v.bottom - this.horizon;
    this.shore = this.horizon + ground * (up ? 0.1 : 0.17);
    const at = (x, y) => ({ x: v.left + w * x, y: this.horizon + ground * y });
    /** How big people are: bigger on phones. */
    this.size = 0.62 * (1 + (stage.ui - 1) * (up ? 0.62 : 0.4));
    // the water comes into the village at the lower left, where the boat is
    this.bay = up ? { x: v.left + w * 0.38, y: this.horizon + ground * 0.62 } : { x: v.left + w * 0.27, y: this.horizon + ground * 0.6 };
    this.places = up ? [at(0.25, 0.66), at(0.7, 0.5), at(0.68, 0.82)] : [at(0.17, 0.74), at(0.48, 0.72), at(0.8, 0.79)];
    this.home = up ? at(0.42, 0.93) : at(0.34, 0.93);
    this.houses = up ? [Object.assign(at(0.23, 0.3), { k: 1.05 }), Object.assign(at(0.56, 0.21), { k: 0.72 })] : [Object.assign(at(0.33, 0.44), { k: 0.95 }), Object.assign(at(0.56, 0.34), { k: 0.72 })];
    this.church = Object.assign(up ? at(0.84, 0.27) : at(0.8, 0.45), { k: up ? 0.78 : 0.82 });
    this.nest = Object.assign(up ? at(0.05, 0.3) : at(0.1, 0.42), { k: 0.95 });
    this.kids.forEach((kid, i) => {
      kid.size = this.size;
      kid.put(this.places[i].x, this.places[i].y);
    });
    this.bubu.size = 215 * this.size;
    if (!this.bubu.goal) this.bubu.put(this.home.x, this.home.y);
    this.bubu.speed = 520 * (0.6 + this.size * 0.6);
    this.boat = { x: this.places[0].x - (up ? 20 : 60), y: this.places[0].y + 108 * this.size / 0.62, k: 0.8 * this.size / 0.62 };
  }

  jobs() {
    const pixels = this.game.stage.pixelRatio;
    const { size } = this;
    return [
      ...this.kids.reduce((all, kid) => all.concat(kid.jobs(pixels)), []),
      ...this.chapter.missions.map((m, i) => this.picture('sign' + i, [-62, -136, 128, 140], 0.95 * size / 0.62, c => paintSign(c, m.id, this.doneMissions[i]))),
      this.picture('sails', [-100, -100, 200, 200], 0.62, paintSails),
      this.picture('stork', [-72, -190, 150, 196], this.nest.k, c => paintStork(c, false)),
      this.picture('clatter', [-72, -190, 150, 196], this.nest.k, c => paintStork(c, true)),
      this.picture('boat', [-170, -100, 340, 116], this.boat.k, c => paintBoat(c)),
      this.picture('glow', [-100, -100, 200, 200], size, paintGlow),
      ...[0.9, 0.1, -0.7].map((lift, i) => this.picture('pelican' + i, [-90, -80, 180, 130], 0.5, c => paintPelican(c, lift))),
    ];
  }

  paintBack(c, v) {
    const { horizon, shore, bay, size } = this;
    const light = LIGHTS.day;
    paintDelta(c, v, { horizon, shore, mill: true, sunX: 0.42, sunY: 0.42 });
    const put = (p, paint, k = p.k) => {
      c.save();
      c.translate(p.x, p.y);
      c.scale(k, k);
      paint(c);
      c.restore();
    };
    paintMeadow(c, { x0: v.left, y0: shore + 16, x1: v.right, y1: v.bottom }, Math.round((v.right - v.left) * (v.bottom - shore) / 5200), light, 'village');
    // the paths, trodden into the grass
    c.strokeStyle = 'rgba(226,205,150,.75)';
    c.lineCap = c.lineJoin = 'round';
    c.lineWidth = 46 * size / 0.62;
    for (const p of [this.houses[0], this.church, this.places[1], this.places[2], { x: bay.x, y: this.places[0].y }]) {
      c.beginPath();
      c.moveTo(this.home.x, this.home.y - 20);
      c.quadraticCurveTo((this.home.x + p.x) / 2, p.y + 40, p.x - (p === this.church ? 70 * p.k : 0), p.y + 12);
      c.stroke();
    }
    paintWillow(c, v.right - 40, this.church.y + 40, 330, 'hub');
    put(this.houses[1], cc => paintHouse(cc, 'b'));
    put(this.church, paintChurch);
    // the pole with the storks' nest
    c.fillStyle = vertical(c, this.nest.y - 210, this.nest.y, ['#a07a52', '#6e4c33']);
    c.fillRect(this.nest.x - 6, this.nest.y - 200, 12, 204);
    put(this.houses[0], cc => paintHouse(cc, 'a'));
    const fence = this.houses[0];
    put({ x: fence.x + 152 * fence.k, y: fence.y + 12, k: fence.k }, cc => paintFence(cc, 150, 'hub'));
    // the bay
    c.save();
    c.beginPath();
    c.moveTo(v.left - 5, bay.y);
    c.bezierCurveTo(bay.x - 60, bay.y - 26, bay.x + 60, bay.y + 60, bay.x - 20, (bay.y + v.bottom) / 2);
    c.bezierCurveTo(bay.x - 70, v.bottom - 60, bay.x - 20, v.bottom - 20, bay.x - 50, v.bottom + 5);
    c.lineTo(v.left - 5, v.bottom + 5);
    c.closePath();
    c.fill();
    c.strokeStyle = '#d9c48a';
    c.lineWidth = 16;
    c.stroke();
    c.clip();
    paintWater(c, { left: v.left, right: bay.x + 80 }, bay.y - 40, v.bottom + 5, light, true);
    c.restore();
    paintReeds(c, v.left + 34, bay.y + 26, 130, 150 * size / 0.62, 'bay');
    paintLily(c, v.left + 60, v.bottom - 60, 34, true);
    paintLily(c, v.left + 130, v.bottom - 28, 26, false);
    const jetty = this.places[0];
    put({ x: jetty.x - 40 * size / 0.62, y: jetty.y + 6, k: size / 0.62 }, cc => paintJetty(cc, Math.max(120, (bay.x - jetty.x) * 0.62 / size + 90)));
    // what the children have around them
    const [, girl, boy] = this.places;
    const s = size / 0.62;
    put({ x: girl.x + 100 * s, y: girl.y + 6, k: 0.62 * s }, cc => {
      paintBasket(cc);
      paintMeadow(cc, { x0: -64, y0: -104, x1: 64, y1: -92 }, 60, light, 'flowers');
    });
    put({ x: boy.x + 105 * s, y: boy.y - 20, k: 0.8 * s }, paintNets);
    put({ x: boy.x - 92 * s, y: boy.y + 4, k: 0.72 * s }, paintBarrel);
  }

  /** The nearest child asking for help. @private */
  kidAt(p) {
    const { size } = this;
    return this.kids.findIndex(kid => kid.hit(p, 14)
      || (Math.abs(p.x - kid.x) < 78 * size / 0.62 && p.y < kid.y - 290 * size && p.y > kid.y - 290 * size - 150 * size / 0.62));
  }

  down(p) {
    if (!this.started || this.done) return;
    const { audio } = this.game;
    const i = this.kidAt(p);
    if (i >= 0) {
      const kid = this.kids[i];
      this.done = true;
      audio.effect('hop');
      const side = kid.x > (this.view.left + this.view.right) / 2 || i === 0 ? 1 : -1;
      this.bubu.goTo(kid.x + (i === 0 ? 95 : 90 * side) * this.size / 0.62, kid.y + 22, () => {
        kid.feel('wave', 2);
        this.bubu.cheer();
        this.later(0.35, () => this.finish(i));
      });
      return;
    }
    if (this.bubu.hit(p)) {
      this.bubu.cheer();
      audio.effect('hop');
    } else if (Math.abs(p.x - this.church.x) < 170 * this.church.k && p.y < this.church.y && p.y > this.church.y - 380 * this.church.k) {
      audio.effect('bell');
      this.bell = 1;
      this.game.particles.burst('glow', this.church.x - 78 * this.church.k, this.church.y - 205 * this.church.k, 8, 150, 0.7);
    } else if (Math.abs(p.x - this.nest.x) < 80 && Math.abs(p.y - this.nest.y + 260) < 130) {
      this.stork = 1.3;
      audio.effect('clatter');
    } else if (Math.abs(p.x - this.boat.x) < 150 * this.boat.k && Math.abs(p.y - this.boat.y + 30) < 70) {
      this.rock = 1;
      audio.effect('splash');
      this.game.particles.burst('drop', p.x, this.boat.y, 9, 190, 0.7, 500);
    } else if (p.y > this.shore + 40 && (p.x > this.bay.x + 60 || p.y < this.bay.y - 20)) {
      audio.effect('hop');
      this.bubu.goTo(clamp(p.x, this.view.left + 60, this.view.right - 60), Math.min(p.y, this.view.bottom - 20));
    }
  }

  update(dt) {
    this.kids.forEach(k => k.update(dt));
    this.bubu.update(dt);
    this.stork -= dt;
    this.rock = approach(this.rock, 0, 1.6, dt);
    this.pelican += dt * 0.035;
    if (this.pelican > 1.25) this.pelican = -0.2;
  }

  draw(c) {
    const v = this.view;
    const m = millAt(v, this.horizon);
    this.stamp(c, 'sails', m.x, m.y - 125 * m.k, 1, this.time * 0.6);
    for (let i = 0; i < 3; i++) {
      const x = v.left + (v.right - v.left) * (this.pelican - i * 0.055);
      const y = v.top + (this.horizon - v.top) * 0.62 + Math.abs(i - 1) * 26 + Math.sin(this.time * 0.8 + i) * 8;
      const beat = (this.time * 0.8 + i * 0.3) % 3;
      this.stamp(c, 'pelican' + (beat > 1.6 ? 1 : [0, 1, 2, 1][Math.floor(beat / 0.4) % 4]), x, y);
    }
    this.stamp(c, this.stork > 0 && this.stork % 0.2 < 0.12 ? 'clatter' : this.stork > 0 ? 'clatter' : 'stork', this.nest.x, this.nest.y - 196);
    this.stamp(c, 'boat', this.boat.x, this.boat.y + Math.sin(this.time * 1.6) * 3, 1, Math.sin(this.time * 1.3) * 0.02 + Math.sin(this.time * 9) * 0.09 * this.rock);
    const next = this.doneMissions.indexOf(false);
    if (next >= 0) this.stamp(c, 'glow', this.kids[next].x, this.kids[next].y - 10, 1.05 + Math.sin(this.time * 4) * 0.08, 0, 0.36);
    const bubu = this.bubu;
    for (const kid of this.kids) if (kid.y <= bubu.y) kid.draw(c);
    bubu.draw(c);
    for (const kid of this.kids) if (kid.y > bubu.y) kid.draw(c);
    this.kids.forEach((kid, i) => {
      const lift = this.doneMissions[i] ? 0 : Math.abs(Math.sin(this.time * 2.4 + i)) * 12;
      this.stamp(c, 'sign' + i, kid.x, kid.y - 300 * this.size - lift, this.doneMissions[i] ? 0.82 : 1);
    });
    this.game.particles.draw(c);
  }

  dispose() {
    super.dispose();
    this.kids.forEach(k => k.dispose());
  }
}
