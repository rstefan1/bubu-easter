/**
 * @file The village of a chapter. The children who need Bubu stand in it,
 * each with a sign over the head; a tap sends Bubu to one of them. Friends
 * of the group stand there too and have something to say. The rest of the
 * village can be touched as well: the bell, the animals.
 */

import { clamp } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { paintCat, paintDonkey, paintDuck, paintGoose, paintHare, paintHen, paintLamb } from '../art/animals.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, paintParish, plant } from '../art/regions.js';
import { paintGlow, paintSign } from '../art/signs.js';
import { THINGS } from '../art/things.js';
import { paintBasket, paintFence, paintSheaf } from '../art/village.js';
import { CHAPTERS, FRIENDS, NAMES } from '../game/story.js';
import { Scene } from './scene.js';

/** The animals of the villages: the picture, its box, the sound, the size. */
const ANIMALS = {
  lamb: [c => paintLamb(c), [-92, -140, 184, 148], 'baa', 0.62],
  dark: [c => paintLamb(c, true), [-92, -140, 184, 148], 'baa', 0.62],
  hen: [c => paintHen(c), [-92, -146, 184, 152], 'hen', 0.42],
  rooster: [c => paintHen(c, true), [-92, -150, 184, 156], 'rooster', 0.48],
  hare: [paintHare, [-60, -170, 120, 176], 'rustle', 0.42],
  donkey: [c => paintDonkey(c, '#c42b3a'), [-125, -205, 270, 212], 'bray', 0.78],
  goose: [paintGoose, [-68, -140, 144, 146], 'honk', 0.6],
  cat: [paintCat, [-66, -122, 110, 128], 'meow', 0.55],
  duck: [c => paintDuck(c, false), [-70, -90, 140, 96], 'quack', 0.6],
};

/** Who lives in the village of a region, and the light of that day. */
const VILLAGES = {
  muntenia: { animals: ['lamb', 'hen', 'dark'] },
  oltenia: { animals: ['donkey', 'rooster', 'hen'] },
  banat: { animals: ['goose', 'cat', 'hen'] },
  crisana: { animals: ['duck', 'cat', 'hen'] },
  maramures: { animals: ['hare', 'lamb', 'cat'], light: 'cloudy' },
  bucovina: { animals: ['cat', 'hen', 'goose'], light: 'evening' },
  moldova: { animals: ['rooster', 'lamb', 'hen'], light: 'dawn' },
  transilvania: { animals: ['donkey', 'goose', 'rooster'] },
};

/** What stands beside a child: things of their work. */
const PROPS = {
  whitewash: ['bucket', 'brush'], lambs: ['lamb'], tidy: ['rug', 'clock'],
  pottery: ['pot', 'bowl'], pour: ['jug', 'lamp'], orders: ['bowl', 'jug'],
  chain: ['log', 'log'], logs: ['log'], shadows: ['candle'],
  toaca: ['toaca'], dye: ['pot', 'onion'], table: ['chair', 'bowl'],
  wax: ['candle', 'egg'], trail: ['lantern'], gate: ['gate'],
  braid: ['bowl', 'braid'], basket: ['basil', 'cheese'], light: ['lantern', 'candle'],
  basin: ['bowl', 'towel'], knock: ['egg', 'whiteEgg'], hora: ['basil', 'towel'],
  rhymes: ['scroll'], sprinkle: ['bucket', 'flask'], seats: ['chair', 'chair'],
};

export class Village extends Scene {
  /**
   * @param {import('./scene.js').Game} game
   * @param {import('../game/story.js').Chapter} chapter
   * @param {boolean[]} done    the missions finished
   * @param {string[]} [group]  the friends already in the group
   */
  constructor(game, chapter, done, group = []) {
    super(game);
    this.chapter = chapter;
    this.doneMissions = done;
    this.kids = chapter.missions.map(m => new Kid(m.kid, 0.6, ['wave', 'shy']));
    this.kids[0].pose = done[0] ? 'stand' : 'shy';
    // the last three who joined; the others are somewhere in the village
    this.friends = group.slice(-3).map(who => new Kid(who, 0.55, ['wave']));
    this.said = 0;
    this.bubu = new Bubu(130);
    this.bell = 0;
    this.animals = [];
    this.settle();
  }

  /** Finds the places for the first time and puts Bubu at home. */
  settle() {
    const own = VILLAGES[this.chapter.id];
    if (own) this.animals = own.animals.map((name, i) => ({ name, x: 0, y: 0, hop: 0, flip: i % 2 ? -1 : 1, time: i * 2 }));
    this.light = LIGHTS[(own && own.light) || 'day'];
    this.layout();
    this.bubu.put(this.home.x, this.home.y);
  }

  layout() {
    const { stage } = this.game;
    const v = this.view;
    const w = v.right - v.left;
    const h = v.bottom - v.top;
    const up = stage.upright;
    this.horizon = v.top + h * (up ? 0.27 : 0.33);
    const ground = v.bottom - this.horizon;
    // every other village is laid out the other way round
    const turned = CHAPTERS.indexOf(this.chapter) % 2 === 1;
    const at = (x, y) => ({ x: v.left + w * (turned ? 1 - x : x), y: this.horizon + ground * y });
    this.shore = this.horizon;
    /** How big people are: bigger on phones. */
    this.size = 0.62 * (1 + (stage.ui - 1) * (up ? 0.62 : 0.4));
    this.arrange(at, up, v, w, ground);
    this.kids.forEach((kid, i) => {
      kid.size = this.size;
      kid.put(this.places[i].x, this.places[i].y);
    });
    this.friends.forEach((kid, i) => {
      kid.size = this.size * 0.9;
      kid.put(this.corners[i].x, this.corners[i].y);
    });
    this.bubu.size = 215 * this.size;
    if (!this.bubu.goal) this.bubu.put(this.home.x, this.home.y);
    this.bubu.speed = 520 * (0.6 + this.size * 0.6);
  }

  /** The places of the village on this screen. */
  arrange(at, up) {
    this.places = up ? [at(0.22, 0.57), at(0.74, 0.5), at(0.7, 0.8)] : [at(0.2, 0.74), at(0.49, 0.7), at(0.8, 0.75)];
    this.corners = up ? [at(0.13, 0.86), at(0.34, 0.95), at(0.88, 0.97)] : [at(0.06, 0.95), at(0.345, 0.96), at(0.935, 0.96)];
    this.home = up ? at(0.5, 0.71) : at(0.62, 0.95);
    this.houses = up ? [Object.assign(at(0.23, 0.3), { k: 1.1 }), Object.assign(at(0.56, 0.2), { k: 0.76 })] : [Object.assign(at(0.2, 0.42), { k: 1 }), Object.assign(at(0.44, 0.28), { k: 0.74 })];
    this.church = Object.assign(up ? at(0.83, 0.27) : at(0.72, 0.42), { k: up ? 0.84 : 0.94 });
    const spots = up ? [at(0.47, 0.42), at(0.47, 0.55), at(0.62, 0.95)] : [at(0.345, 0.56), at(0.645, 0.64), at(0.94, 0.5)];
    this.animals.forEach((a, i) => Object.assign(a, spots[i]));
  }

  jobs() {
    const pixels = this.game.stage.pixelRatio;
    const { size } = this;
    return [
      ...this.kids.concat(this.friends).reduce((all, kid) => all.concat(kid.jobs(pixels)), []),
      ...this.chapter.missions.map((m, i) => this.picture('sign' + i, [-62, -136, 128, 140], 0.95 * size / 0.62, c => paintSign(c, m.id, this.doneMissions[i]))),
      ...this.animals.map(a => this.picture(a.name, ANIMALS[a.name][1], ANIMALS[a.name][3] * size / 0.62, ANIMALS[a.name][0])),
      this.picture('glow', [-100, -100, 200, 200], size, paintGlow),
    ];
  }

  paintBack(c, v) {
    const { horizon, light, size } = this;
    const region = this.chapter.id;
    const s = size / 0.62;
    paintLand(c, v, { region, horizon, light, sunX: 0.36, sunY: 0.4, far: true });
    const put = (p, k, paint) => {
      c.save();
      c.translate(p.x, p.y);
      c.scale(k, k);
      paint(c);
      c.restore();
    };
    // the paths, trodden into the grass
    c.strokeStyle = region === 'maramures' ? 'rgba(196,184,150,.7)' : 'rgba(226,205,150,.75)';
    c.lineCap = c.lineJoin = 'round';
    c.lineWidth = 46 * s;
    const { home, church, houses } = this;
    for (const p of [houses[0], { x: church.x - 85 * church.k, y: church.y }, ...this.places]) {
      c.beginPath();
      c.moveTo(home.x, home.y - 10);
      c.quadraticCurveTo((home.x + p.x) / 2, p.y + 40, p.x, p.y + 10);
      c.stroke();
    }
    plant(c, region, houses[0].x < church.x ? v.right - 30 : v.left + 30, church.y + 26, 330, 'hub');
    put(houses[1], houses[1].k, cc => paintHome(cc, region, 'b'));
    put(church, church.k, cc => paintParish(cc, region));
    plant(c, region, (houses[1].x + church.x) / 2, houses[1].y + 26, 190, 'mid');
    put(houses[0], houses[0].k, cc => paintHome(cc, region, 'a'));
    const inside = houses[0].x < church.x ? 1 : -1;
    put({ x: houses[0].x + (inside > 0 ? 150 : -280) * houses[0].k, y: houses[0].y + 12 }, houses[0].k, cc => paintFence(cc, 130, region));
    plant(c, region, inside > 0 ? v.left - 6 : v.right + 6, houses[0].y + 34, 280, 'edge');
    if (region === 'muntenia' || region === 'crisana') put({ x: houses[0].x + inside * 200 * houses[0].k, y: houses[0].y + 34 }, 0.6, cc => paintSheaf(cc, region));
    // what the children have around them
    this.chapter.missions.forEach((m, i) => {
      const p = this.places[i];
      const upright = this.game.stage.upright;
      const side = p.x > v.left + (v.right - v.left) * (upright ? 0.5 : 0.82) ? -1 : 1;
      if (m.id === 'basket') put({ x: p.x + side * 104 * s, y: p.y + 4 }, 0.72 * s, cc => paintBasket(cc));
      else PROPS[m.id].forEach((name, n) => put({ x: p.x + side * (96 + n * 72) * s, y: p.y - (34 - n * 16) * s }, (name === 'gate' || name === 'toaca' ? 1.15 : 0.86) * s, THINGS[name]));
    });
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
    const { church, bubu, view } = this;
    const friend = this.friends.find(f => f.hit(p, 0));
    const i = friend ? -1 : this.kidAt(p);
    if (i >= 0) this.visit(i);
    else if (friend) this.greet(friend);
    else if (bubu.hit(p)) {
      bubu.cheer();
      audio.effect('hop');
    } else if (this.touch(p)) {
      // something of this village has answered
    } else if (Math.abs(p.x - church.x) < 170 * church.k && p.y < church.y && p.y > church.y - 400 * church.k) {
      this.ring();
    } else if (this.ground(p)) {
      audio.effect('hop');
      bubu.goTo(clamp(p.x, view.left + 60, view.right - 60), Math.min(p.y, view.bottom - 20));
    }
  }

  /** @private Bubu goes to a child who needs help. */
  visit(i) {
    const kid = this.kids[i];
    this.done = true;
    this.game.ui.hideNote();
    this.game.audio.effect('hop');
    const side = kid.x > (this.view.left + this.view.right) / 2 || i === 0 ? 1 : -1;
    this.bubu.goTo(kid.x + (i === 0 ? 95 : 90 * side) * this.size / 0.62, kid.y + 22, () => {
      kid.feel('wave', 2);
      this.bubu.cheer();
      this.later(0.35, () => this.finish(i));
    });
  }

  /** @private A friend of the group says something. */
  greet(friend) {
    const lines = FRIENDS[friend.who].hi;
    friend.cheer();
    this.game.audio.effect('giggle', this.said);
    this.game.ui.showNote(`${NAMES[friend.who]}: „${lines[this.said++ % lines.length]}”`);
    const mine = this.said;
    this.later(5, () => {
      if (mine === this.said) this.game.ui.hideNote();
    });
  }

  /** The church answers: with the bell, or with the toacă on the days when bells are silent. */
  ring() {
    const { church } = this;
    const quiet = this.chapter.id === 'maramures' || this.chapter.id === 'bucovina';
    this.game.audio.effect(quiet ? 'toaca' : 'bell', 1);
    this.game.particles.burst('glow', church.x - 82 * church.k, church.y - 215 * church.k, 8, 150, 0.7);
  }

  /** Can Bubu walk there? */
  ground(p) {
    return p.y > this.horizon + (this.view.bottom - this.horizon) * 0.42;
  }

  /** Something of the village was touched. @returns {boolean} */
  touch(p) {
    const s = this.size / 0.62;
    const animal = this.animals.find(a => {
      const [, box, , k] = ANIMALS[a.name];
      return Math.abs(p.x - a.x) < box[2] * 0.42 * k * s + 16 && p.y < a.y + 18 && p.y > a.y - box[3] * k * s - 16;
    });
    if (!animal) return false;
    animal.hop = 1;
    this.game.audio.effect(ANIMALS[animal.name][2]);
    return true;
  }

  update(dt) {
    this.kids.forEach(k => k.update(dt));
    this.friends.forEach(k => k.update(dt));
    this.bubu.update(dt);
    for (const a of this.animals) {
      a.time += dt;
      a.hop = Math.max(0, a.hop - dt * 1.6);
      if (a.time > 7) {
        a.time = Math.random() * 3;
        a.flip = -a.flip;
      }
    }
  }

  /** What lives in this village, behind the children. @param {CanvasRenderingContext2D} c */
  drawLife(c) {
    for (const a of this.animals) this.stamp(c, a.name, a.x, a.y - Math.abs(Math.sin(a.hop * Math.PI * 2)) * 34 * a.hop, a.flip, 0, 1 + Math.sin(a.time * 2.4) * 0.015);
  }

  draw(c) {
    this.drawLife(c);
    const next = this.doneMissions.indexOf(false);
    if (next >= 0) this.stamp(c, 'glow', this.kids[next].x, this.kids[next].y - 10, 1.05 + Math.sin(this.time * 4) * 0.08, 0, 0.36);
    const { bubu } = this;
    for (const kid of this.kids) if (kid.y <= bubu.y) kid.draw(c);
    for (const kid of this.friends) if (kid.y <= bubu.y) kid.draw(c);
    bubu.draw(c);
    for (const kid of this.kids) if (kid.y > bubu.y) kid.draw(c);
    for (const kid of this.friends) if (kid.y > bubu.y) kid.draw(c);
    this.kids.forEach((kid, i) => {
      const lift = this.doneMissions[i] ? 0 : Math.abs(Math.sin(this.time * 2.4 + i)) * 12;
      this.stamp(c, 'sign' + i, kid.x, kid.y - 300 * this.size - lift, this.doneMissions[i] ? 0.82 : 1);
    });
    this.game.particles.draw(c);
  }

  dispose() {
    super.dispose();
    this.kids.concat(this.friends).forEach(k => k.dispose());
  }
}
