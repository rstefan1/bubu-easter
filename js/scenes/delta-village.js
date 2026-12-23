/**
 * @file The village of the first chapter, in the Danube Delta: the water
 * comes in between the houses, with the boat, the jetty and the reeds.
 */

import { approach } from '../core/math.js';
import { paintPelican, paintStork } from '../art/animals.js';
import { vertical } from '../art/colour.js';
import { millAt, paintDelta } from '../art/delta.js';
import { LIGHTS, paintLily, paintMeadow, paintReeds, paintWater, paintWillow } from '../art/nature.js';
import { paintBarrel, paintBasket, paintBoat, paintChurch, paintFence, paintHouse, paintJetty, paintNets, paintSails } from '../art/village.js';
import { Village } from './village.js';

export class DeltaVillage extends Village {
  settle() {
    this.stork = 0;
    this.rock = 0;
    this.pelican = -0.2;
    super.settle();
  }

  arrange(at, up, v, w, ground) {
    this.shore = this.horizon + ground * (up ? 0.1 : 0.17);
    // the water comes into the village at the lower left, where the boat is
    this.bay = up ? { x: v.left + w * 0.38, y: this.horizon + ground * 0.62 } : { x: v.left + w * 0.27, y: this.horizon + ground * 0.6 };
    this.places = up ? [at(0.25, 0.66), at(0.7, 0.5), at(0.68, 0.82)] : [at(0.17, 0.74), at(0.48, 0.72), at(0.8, 0.79)];
    this.corners = [];
    this.home = up ? at(0.42, 0.93) : at(0.34, 0.93);
    this.houses = up ? [Object.assign(at(0.23, 0.3), { k: 1.05 }), Object.assign(at(0.56, 0.21), { k: 0.72 })] : [Object.assign(at(0.33, 0.44), { k: 0.95 }), Object.assign(at(0.56, 0.34), { k: 0.72 })];
    this.church = Object.assign(up ? at(0.84, 0.27) : at(0.8, 0.45), { k: up ? 0.78 : 0.82 });
    this.nest = Object.assign(up ? at(0.05, 0.3) : at(0.1, 0.42), { k: 0.95 });
    this.boat = { x: this.places[0].x - (up ? 20 : 60), y: this.places[0].y + 108 * this.size / 0.62, k: 0.8 * this.size / 0.62 };
  }

  jobs() {
    return [
      ...super.jobs(),
      this.picture('sails', [-100, -100, 200, 200], 0.62, paintSails),
      this.picture('stork', [-72, -190, 150, 196], this.nest.k, c => paintStork(c, false)),
      this.picture('clatter', [-72, -190, 150, 196], this.nest.k, c => paintStork(c, true)),
      this.picture('boat', [-170, -100, 340, 116], this.boat.k, c => paintBoat(c)),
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

  ground(p) {
    return p.y > this.shore + 40 && (p.x > this.bay.x + 60 || p.y < this.bay.y - 20);
  }

  touch(p) {
    const { audio, particles } = this.game;
    if (Math.abs(p.x - this.nest.x) < 80 && Math.abs(p.y - this.nest.y + 260) < 130) {
      this.stork = 1.3;
      audio.effect('clatter');
      return true;
    }
    if (Math.abs(p.x - this.boat.x) < 150 * this.boat.k && Math.abs(p.y - this.boat.y + 30) < 70) {
      this.rock = 1;
      audio.effect('splash');
      particles.burst('drop', p.x, this.boat.y, 9, 190, 0.7, 500);
      return true;
    }
    return false;
  }

  update(dt) {
    super.update(dt);
    this.stork -= dt;
    this.rock = approach(this.rock, 0, 1.6, dt);
    this.pelican += dt * 0.035;
    if (this.pelican > 1.25) this.pelican = -0.2;
  }

  drawLife(c) {
    const v = this.view;
    const m = millAt(v, this.horizon);
    this.stamp(c, 'sails', m.x, m.y - 125 * m.k, 1, this.time * 0.6);
    for (let i = 0; i < 3; i++) {
      const x = v.left + (v.right - v.left) * (this.pelican - i * 0.055);
      const y = v.top + (this.horizon - v.top) * 0.62 + Math.abs(i - 1) * 26 + Math.sin(this.time * 0.8 + i) * 8;
      const beat = (this.time * 0.8 + i * 0.3) % 3;
      this.stamp(c, 'pelican' + (beat > 1.6 ? 1 : [0, 1, 2, 1][Math.floor(beat / 0.4) % 4]), x, y);
    }
    this.stamp(c, this.stork > 0 ? 'clatter' : 'stork', this.nest.x, this.nest.y - 196);
    this.stamp(c, 'boat', this.boat.x, this.boat.y + Math.sin(this.time * 1.6) * 3, 1, Math.sin(this.time * 1.3) * 0.02 + Math.sin(this.time * 9) * 0.09 * this.rock);
  }
}
