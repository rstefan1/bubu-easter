/**
 * @file The two feasts of the game. On the night of the Resurrection the
 * light goes from candle to candle in front of the church; at the end of the
 * game the whole group dances round Bubu, under the eggs of all regions.
 * There is nothing to solve: every child answers when touched.
 */

import { TAU } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { paintEgg } from '../art/egg.js';
import { LIGHTS } from '../art/nature.js';
import { LANDS, paintLand, paintParish, paintStars, plant } from '../art/regions.js';
import { THINGS, draw } from '../art/things.js';
import { paintGarland } from '../art/yard.js';
import { Mission, byDepth, ring } from '../missions/mission.js';

const GREETINGS = ['Hristos a înviat!', 'Adevărat a înviat!'];

export class Feast extends Mission {
  /** @param {import('./scene.js').Game} game @param {'night' | 'dance'} kind @param {string[]} who */
  constructor(game, kind, who) {
    super(game);
    this.notes = true;
    this.kind = kind;
    this.region = kind === 'night' ? 'bucovina' : 'transilvania';
    this.kids = who.map(name => new Kid(name, 0.56, ['wave']));
    this.bubu = new Bubu(kind === 'night' ? 130 : 190);
    /** How many candles burn. */
    this.lit = 0;
    this.said = 0;
    this.turn = 0;
    this.order = this.kids.slice();
    game.ui.showNote(kind === 'night' ? 'Lumina trece de la unul la altul.' : 'Toată ceata joacă hora!');
  }

  get room() {
    return { wide: [1500, 780], tall: [900, 1300] };
  }

  arrange(tall) {
    this.kids.forEach(kid => { kid.size = tall ? (this.kind === 'night' ? 0.7 : 0.62) : 0.56; });
    this.church = tall ? { x: 40, y: -110, k: 1.5 } : { x: 40, y: -30, k: 1.35 };
    if (this.kind === 'night') {
      const n = this.kids.length;
      const rows = tall ? 2 : 1;
      const per = Math.ceil(n / rows);
      this.kids.forEach((kid, i) => {
        const row = Math.floor(i / per);
        const u = (i % per - (per - 1) / 2) / per;
        kid.put(u * (tall ? 860 : 1380), (tall ? 230 + row * 230 : 230) + (1 - 4 * u * u) * 74);
      });
      this.bubu.put(tall ? 0 : 0, tall ? 640 : 370);
    } else {
      this.centre = tall ? { x: 0, y: 330, rx: 330, ry: 210 } : { x: 0, y: 220, rx: 560, ry: 130 };
      this.bubu.put(this.centre.x, this.centre.y + 40);
    }
    byDepth(this.order);
  }

  scenery(c, e) {
    const night = this.kind === 'night';
    const horizon = this.tall ? -230 : -130;
    paintLand(c, e, { region: this.region, horizon, light: night ? LIGHTS.night : LIGHTS.evening, sunX: 0.8, sunY: 0.3, far: true });
    if (night) paintStars(c, e, horizon, 130);
    const { church } = this;
    if (night) {
      const g = c.createRadialGradient(church.x, church.y - 80, 30, church.x, church.y - 80, 520);
      g.addColorStop(0, 'rgba(255,220,140,.5)');
      g.addColorStop(1, 'rgba(255,210,120,0)');
      c.fillStyle = g;
      c.fillRect(church.x - 520, church.y - 600, 1040, 1040);
    }
    plant(c, this.region, church.x + (this.tall ? 360 : 460), church.y + 20, 380, 'f1');
    plant(c, this.region, church.x - (this.tall ? 380 : 440), church.y + 10, 340, 'f2');
    c.save();
    c.translate(church.x, church.y);
    c.scale(church.k, church.k);
    paintParish(c, this.region);
    c.restore();
    if (night) return;
    // the eggs of all the regions hang over the dance
    const names = Object.keys(LANDS);
    const w = this.tall ? 840 : 1300;
    const y = this.tall ? -560 : -350;
    c.save();
    c.translate(0, y - 40);
    paintGarland(c, w);
    c.restore();
    names.forEach((name, i) => {
      const u = i / (names.length - 1) - 0.5;
      const x = u * w * 0.94;
      const drop = y + 60 + (0.25 - u * u) * 4 * (this.tall ? 60 : 30) + (i % 2) * (this.tall ? 90 : 30);
      draw(c, `M${x} ${y - 30 + (0.25 - u * u) * 160}V${drop - 40}`, null, '#8f6340', 3);
      c.save();
      c.translate(x, drop + 10);
      c.scale(this.tall ? 0.74 : 0.82, this.tall ? 0.74 : 0.82);
      paintEgg(c, name, [true, true, true]);
      c.restore();
    });
  }

  paintings() {
    return [
      this.picture('candle', [-34, -66, 68, 120], 0.72, THINGS.candle),
      this.picture('halo', [-90, -90, 180, 180], 1, c => {
        const g = c.createRadialGradient(0, 0, 4, 0, 0, 90);
        g.addColorStop(0, 'rgba(255,230,150,.75)');
        g.addColorStop(0.4, 'rgba(255,214,120,.26)');
        g.addColorStop(1, 'rgba(255,200,100,0)');
        c.fillStyle = g;
        c.fillRect(-90, -90, 180, 180);
      }),
      this.picture('dark', [-14, -30, 28, 72], 0.72, c => {
        draw(c, 'M-10 -18H10V38H-10Z', '#cfc4a4');
        draw(c, 'M0 -18V-26', null, '#2a2020', 3);
      }),
    ];
  }

  start() {
    super.start();
    const { ui } = this.game;
    if (this.kind === 'night') {
      this.kids.forEach((kid, i) => this.later(0.8 + i * 0.5, () => {
        this.lit = i + 1;
        this.sound('flame', i);
        this.burst('glow', kid.x + 40, kid.y - 120, 6, 90);
      }));
      const all = 1 + this.kids.length * 0.5;
      this.later(all, () => {
        ui.showNote('Bubu: „Hristos a înviat!”');
        this.bubu.cheer(3);
        for (let i = 0; i < 6; i++) this.later(i * 0.8, () => this.sound('bell'));
      });
      this.later(all + 2.4, () => {
        ui.showNote('Copiii: „Adevărat a înviat!”');
        this.kids.forEach((kid, i) => this.later(i * 0.07, () => kid.cheer(2.4)));
      });
      this.later(all + 4.5, () => this.leave('Mai departe'));
    } else {
      this.later(5, () => this.leave('Mai departe'));
    }
  }

  /** @private */
  leave(text) {
    this.game.ui.showNext(text).then(() => {
      this.done = true;
      this.finish();
    });
  }

  press(p) {
    if (this.bubu.hit(p)) {
      this.bubu.cheer();
      this.sound('hop');
      return;
    }
    const kid = this.kids.slice().reverse().find(k => k.hit(p, 6));
    if (!kid) return;
    kid.cheer();
    this.sound('giggle', this.said);
    this.chat(kid.who, this.kind === 'night' ? GREETINGS[1] : GREETINGS[this.said % 2]);
    this.said++;
    this.burst(this.kind === 'night' ? 'glow' : 'petal', kid.x, kid.y - 170, 10, 220);
  }

  step(dt) {
    if (this.kind === 'night') return;
    this.turn += dt * 0.42;
    const { x, y, rx, ry } = this.centre;
    ring(this.kids, x, y, rx, ry, this.turn);
    // a hop on every other beat
    this.kids.forEach((kid, i) => {
      kid.pose = Math.floor(this.time * 1.6 + i * 0.5) % 2 ? 'glad' : 'stand';
      kid.y -= Math.abs(Math.sin(this.time * 5 + i)) * 12;
    });
    byDepth(this.order);
    if (Math.random() < dt * 5) this.burst('petal', (Math.random() - 0.5) * 1000, this.area.top + 60, 1, 60, 0.7, 70);
  }

  paint(c) {
    let bubu = false;
    for (const kid of this.order) {
      if (!bubu && kid.y > this.bubu.y) {
        this.bubu.draw(c);
        bubu = true;
      }
      kid.draw(c);
      if (this.kind !== 'night') continue;
      const i = this.kids.indexOf(kid);
      const x = kid.x + 62 * kid.size;
      const y = kid.y - 128 * kid.size - kid.height * 36;
      if (i < this.lit) {
        this.stamp(c, 'halo', x, y - 24, 1 + Math.sin(this.time * 8 + i * TAU / 5) * 0.05);
        this.stamp(c, 'candle', x, y);
      } else this.stamp(c, 'dark', x, y);
    }
    if (!bubu) this.bubu.draw(c);
  }
}
