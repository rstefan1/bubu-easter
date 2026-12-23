/**
 * @file Mission: hide and seek on the shore. Children hide behind boats,
 * barrels and nets; Bubu looks where the finger points. In the harder version
 * nobody peeps out, and the child finds each place from a clue.
 */

import { approach } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { paintCat, paintFrog, paintGoose } from '../art/animals.js';
import { ball, vertical } from '../art/colour.js';
import { paintDelta } from '../art/delta.js';
import { LIGHTS, paintMeadow, paintReeds, paintWillow } from '../art/nature.js';
import { NAMES } from '../game/story.js';
import { paintBarrel, paintBasket, paintFence, paintHouse, paintNets, paintSheaf, paintUpturnedBoat } from '../art/village.js';
import { Scene } from '../scenes/scene.js';

/** Logs of firewood in a pile, about 190 wide, 130 tall. */
function paintLogs(c) {
  c.fillStyle = 'rgba(40,70,40,.25)';
  c.beginPath();
  c.ellipse(0, 0, 104, 11, 0, 0, 7);
  c.fill();
  [[-66, -24], [-22, -24], [22, -24], [66, -24], [-44, -62], [0, -62], [44, -62], [-22, -100], [22, -100]].forEach(([x, y], i) => {
    c.fillStyle = vertical(c, y - 24, y + 24, ['#8d6240', '#5a3a24']);
    c.beginPath();
    c.arc(x, y, 24, 0, 7);
    c.fill();
    c.fillStyle = ball(c, x, y, 21, '#f3d9a8', '#cd9c62');
    c.beginPath();
    c.arc(x, y, 18, 0, 7);
    c.fill();
    c.strokeStyle = 'rgba(140,90,46,.55)';
    c.lineWidth = 2;
    for (const r of [6, 12]) {
      c.beginPath();
      c.arc(x + (i % 3) - 1, y, r, 0, 7);
      c.stroke();
    }
  });
}

/**
 * The hiding places: how tall and wide they are, their picture, the clue.
 * @type {Array<{id: string, tall: number, half: number, box: [number, number, number, number], paint: (c: CanvasRenderingContext2D) => void, clue: string, k?: number}>}
 */
const PLACES = [
  { id: 'boat', tall: 92, half: 150, box: [-172, -106, 344, 130], paint: c => paintUpturnedBoat(c, '#2f77b8'), clue: 'Stau după ceva care plutește și are dungă albastră.' },
  { id: 'barrel', tall: 128, half: 56, box: [-66, -140, 132, 156], paint: paintBarrel, clue: 'Locul meu e rotund, are cercuri de fier și miroase a pește.', k: 1.12 },
  { id: 'sheaf', tall: 204, half: 84, box: [-104, -236, 208, 254], paint: c => paintSheaf(c, 'hide'), clue: 'Din ce mă ascunde pe mine se fac acoperișurile caselor.', k: 0.84 },
  { id: 'nets', tall: 158, half: 126, box: [-136, -184, 272, 200], paint: paintNets, clue: 'Locul meu are sute de ochiuri și prinde pești.', k: 0.95 },
  { id: 'basket', tall: 108, half: 76, box: [-86, -118, 172, 134], paint: c => paintBasket(c), clue: 'Locul meu e împletit și îl iei cu tine la piață.', k: 1.12 },
  { id: 'logs', tall: 124, half: 92, box: [-108, -130, 216, 146], paint: paintLogs, clue: 'Ce mă ascunde pe mine încălzește casa iarna.' },
  { id: 'red', tall: 92, half: 150, box: [-172, -106, 344, 130], paint: c => paintUpturnedBoat(c, '#d2403c'), clue: 'Stau după ceva care plutește și are dungă roșie.' },
  { id: 'reeds', tall: 150, half: 84, box: [-130, -200, 260, 232], paint: c => paintReeds(c, 0, 0, 170, 165, 'hide'), clue: 'Locul meu e verde și foșnește când bate vântul.' },
  { id: 'fence', tall: 74, half: 96, box: [-112, -92, 224, 104], paint: c => { c.translate(-100, 0); paintFence(c, 200, 'hide'); }, clue: 'Stau lângă ceva care păzește grădina de găini.', k: 1.25 },
];

const KIDS = ['toma', 'dora', 'sofia', 'ilie', 'nina', 'mitrut'];
const ANIMALS = { cat: [paintCat, 'meow', [-66, -122, 110, 128]], goose: [paintGoose, 'honk', [-68, -140, 144, 146]], frog: [paintFrog, 'croak', [-42, -46, 84, 50]] };

export class HideAndSeek extends Scene {
  constructor(game, hard) {
    super(game);
    this.hard = hard;
    // who is where: shuffled every time
    const order = PLACES.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    this.spots = PLACES.map((place, i) => ({ place, x: 0, y: 0, k: 1, kid: null, animal: '', shake: 0, out: 0, up: 0, found: false, peek: 2 + Math.random() * 3 + i * 0.4 }));
    this.kids = KIDS.map((who, i) => {
      const kid = new Kid(who, 0.6);
      this.spots[order[i]].kid = kid;
      return kid;
    });
    Object.keys(ANIMALS).forEach((name, i) => { this.spots[order[KIDS.length + i]].animal = name; });
    /** In the harder version: whom the clue is about. */
    this.wanted = 0;
    this.wrong = 0;
    this.found = 0;
    this.bubu = new Bubu(130);
    this.busy = false;
    if (hard) game.ui.showNote('…');
    this.layout();
  }

  layout() {
    const { stage, ui } = this.game;
    const f = ui.free();
    const v = this.view;
    const up = stage.upright;
    const w = v.right - v.left;
    const top = f.top;
    const h = f.bottom - top;
    this.horizon = up ? top + h * 0.1 : top + h * 0.13;
    this.shore = this.horizon + h * (up ? 0.05 : 0.08);
    const rows = up
      ? [[0.26, 0.29, 0], [0.76, 0.33, 2], [0.2, 0.475, 1], [0.66, 0.51, 3], [0.27, 0.655, 7], [0.78, 0.68, 4], [0.3, 0.825, 6], [0.8, 0.86, 5], [0.24, 0.97, 8]]
      : [[0.11, 0.46, 0], [0.33, 0.42, 2], [0.55, 0.45, 3], [0.77, 0.43, 5], [0.93, 0.62, 7], [0.09, 0.88, 1], [0.27, 0.93, 8], [0.52, 0.86, 4], [0.76, 0.92, 6]];
    const base = Math.min(up ? w / 760 : w / 1500, h / (up ? 1050 : 640));
    for (const [x, y, i] of rows) {
      const s = this.spots[i];
      s.x = v.left + w * x;
      s.y = top + h * y;
      s.k = base * (s.place.k || 1);
      if (s.kid) {
        s.kid.size = 0.56 * base;
        s.kid.put(s.x, s.y);
      }
    }
    this.base = base;
    this.bubu.size = 128 * base;
    this.bubu.speed = 1150 * base;
    this.home = { x: v.left + w * (up ? 0.52 : 0.4), y: top + h * (up ? 0.76 : 0.7) };
    this.bubu.put(this.home.x, this.home.y);
    this.order = this.spots.slice().sort((a, b) => a.y - b.y);
  }

  jobs() {
    const pixels = this.game.stage.pixelRatio;
    return [
      ...this.kids.reduce((all, kid) => all.concat(kid.jobs(pixels)), []),
      ...this.spots.map(s => this.picture(s.place.id, s.place.box, s.k, s.place.paint)),
      ...Object.keys(ANIMALS).map(name => this.picture(name, ANIMALS[name][2], this.base, ANIMALS[name][0])),
    ];
  }

  paintBack(c, v) {
    const { horizon, shore } = this;
    paintDelta(c, v, { horizon, shore, sunX: 0.7 });
    paintMeadow(c, { x0: v.left, y0: shore + 14, x1: v.right, y1: v.bottom }, Math.round((v.right - v.left) * (v.bottom - shore) / 5000), LIGHTS.day, 'hide');
    const k = this.base * 0.62;
    c.save();
    c.translate(v.left + (v.right - v.left) * 0.47, shore + 26);
    c.scale(k, k);
    paintHouse(c, 'h');
    c.restore();
    paintWillow(c, v.left + (v.right - v.left) * 0.985, shore + 40, 250 * this.base, 'h');
  }

  start() {
    super.start();
    this.game.ui.setCounter(`Găsiți 0/${KIDS.length}`);
    this.game.audio.effect('giggle', 2);
    this.clue();
  }

  /** @private The next clue of the harder version. */
  clue() {
    if (!this.hard) return;
    const kid = this.kids[this.wanted];
    if (!kid) return;
    const spot = this.spots.find(s => s.kid === kid);
    this.game.ui.showNote(`${NAMES[kid.who]}: „${spot.place.clue}”`);
  }

  down(p) {
    if (!this.started || this.done || this.busy) return;
    // the one in front is touched first
    let spot = null;
    for (const s of this.order) {
      if (Math.abs(p.x - s.x) < (s.place.half + 22) * s.k && p.y < s.y + 24 && p.y > s.y - (s.place.tall + 66) * s.k) spot = s;
    }
    const { audio } = this.game;
    if (!spot) {
      if (this.bubu.hit(p)) this.bubu.cheer();
      return;
    }
    if (spot.found) {
      spot.kid.cheer();
      audio.effect('giggle', KIDS.indexOf(spot.kid.who));
      return;
    }
    this.busy = true;
    const side = spot.x > (this.view.left + this.view.right) / 2 ? -1 : 1;
    this.bubu.goTo(spot.x + side * (spot.place.half + 62) * spot.k, spot.y + 14, () => this.open(spot));
    audio.effect('hop');
  }

  /** @private Bubu looks behind it. */
  open(spot) {
    const { audio, particles } = this.game;
    this.busy = false;
    spot.shake = 1;
    audio.effect(spot.place.id === 'reeds' || spot.place.id === 'sheaf' ? 'rustle' : 'knock');
    if (spot.animal) {
      spot.out = 1.7;
      this.bubu.wonder();
      this.later(0.12, () => audio.effect(ANIMALS[spot.animal][1]));
      this.miss();
      return;
    }
    if (this.hard && spot.kid !== this.kids[this.wanted]) {
      // somebody else hides here, but the clue is about another
      this.miss();
      this.bubu.wonder();
      return;
    }
    this.wrong = 0;
    spot.found = true;
    this.found++;
    this.wanted++;
    this.later(0.1, () => audio.effect('found'));
    this.later(0.35, () => audio.effect('giggle', this.found));
    particles.burst('star', spot.x, spot.y - spot.place.tall * spot.k, 10, 230, 0.8);
    const side = spot.x > (this.view.left + this.view.right) / 2 ? 1 : -1;
    spot.kid.goTo(spot.x + side * spot.place.half * 0.3 * spot.k, spot.y + 20 * this.base, () => {
      spot.kid.cheer(1.6);
      spot.kid.pose = 'stand';
    });
    this.bubu.cheer();
    this.game.ui.setCounter(`Găsiți ${this.found}/${KIDS.length}`);
    if (this.found < KIDS.length) {
      this.later(0.9, () => this.clue());
      return;
    }
    this.done = true;
    this.game.ui.hideNote();
    this.later(1.1, () => {
      this.kids.forEach((kid, i) => this.later(i * 0.12, () => kid.cheer(3)));
      this.bubu.cheer(3);
      audio.effect('giggle', 4);
    });
    this.later(2.7, () => this.finish());
  }

  /** @private After two misses in the harder version the right one peeps out for a moment. */
  miss() {
    if (!this.hard || ++this.wrong < 2) return;
    this.wrong = 0;
    const spot = this.spots.find(s => s.kid === this.kids[this.wanted]);
    if (spot) spot.out = 1.6;
  }

  update(dt) {
    this.kids.forEach(k => k.update(dt));
    this.bubu.update(dt);
    for (const s of this.spots) {
      s.shake = approach(s.shake, 0, 3, dt);
      s.out -= dt;
      if (this.started && s.kid && !s.found && !this.hard) {
        s.peek -= dt;
        if (s.peek < 0) {
          s.out = 1.3;
          s.peek = 3.2 + Math.random() * 3.4;
          if (Math.random() < 0.35) this.game.audio.effect('giggle', KIDS.indexOf(s.kid.who));
        }
      }
      s.up = approach(s.up, s.out > 0 ? 1 : 0, 9, dt);
    }
  }

  /** @private Whoever is behind it: only what rises over the place is seen. */
  behind(c, s) {
    if (s.found || s.up < 0.02) return;
    const top = s.y - s.place.tall * s.k;
    c.save();
    c.beginPath();
    c.rect(s.x - 200 * this.base, s.y - 500 * this.base, 400 * this.base, 500 * this.base);
    c.clip();
    if (s.kid) {
      const { kid } = s;
      const x = kid.x;
      const y = kid.y;
      // the head comes out down to the eyes
      kid.put(s.x, top + (212 + 100 * (1 - s.up)) * kid.size);
      kid.draw(c, false);
      kid.put(x, y);
    } else {
      const tall = { cat: 116, goose: 132, frog: 44 }[s.animal];
      this.stamp(c, s.animal, s.x, top + tall * this.base * (1.05 - s.up) + ({ cat: 30, goose: 12, frog: -4 })[s.animal] * this.base * s.up);
    }
    c.restore();
  }

  draw(c) {
    let bubu = false;
    for (const s of this.order) {
      if (!bubu && this.bubu.y < s.y - 6) {
        this.bubu.draw(c);
        bubu = true;
      }
      this.behind(c, s);
      this.stamp(c, s.place.id, s.x, s.y, 1, Math.sin(this.time * 34) * 0.05 * s.shake);
      if (s.found) s.kid.draw(c);
    }
    if (!bubu) this.bubu.draw(c);
    this.game.particles.draw(c);
  }

  dispose() {
    super.dispose();
    this.kids.forEach(k => k.dispose());
  }
}
