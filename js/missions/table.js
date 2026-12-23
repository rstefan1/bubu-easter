/**
 * @file Mission: enough for everybody. The eggs in the basket are shared so
 * that every plate has as many. Then somebody else comes to the table, and
 * they are shared once more. In the harder version the plates are not empty.
 */

import { TAU, approach } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { furnish, paintRoom, paintTable, paintWindow } from '../art/regions.js';
import { THINGS, draw } from '../art/things.js';
import { paintBasket } from '../art/village.js';
import { Mission } from './mission.js';

/** The eggs in the basket and on the plates; `comes`: Bubu is at the table as well. */
const EASY = [
  { basket: 6, plates: [0, 0, 0] },
  { basket: 12, plates: [0, 0, 0] },
  { basket: 0, plates: [4, 4, 4, 0], comes: true },
];
const HARD = [
  { basket: 6, plates: [3, 0, 1, 2] },
  { basket: 4, plates: [5, 1, 0, 2] },
  { basket: 2, plates: [6, 4, 2, 1, 0], comes: true },
];
const WHO = ['traian', 'lia', 'florica', 'luca'];

export class Table extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = WHO.slice(0, hard ? 4 : 3).map(who => new Kid(who, 0.66, ['wave', 'wow']));
    this.bubu = new Bubu(150);
    this.rounds = hard ? HARD : EASY;
    this.round = -1;
    this.flying = [];
    this.next();
  }

  get room() {
    return { wide: [1300, 700], tall: [880, 1240] };
  }

  /** @private */
  next() {
    this.round++;
    const r = this.rounds[this.round];
    this.basket = r.basket;
    this.plates = r.plates.map((has, i) => ({ has, x: 0, y: 0, who: r.comes && i === r.plates.length - 1 ? 'bubu' : WHO[i], late: 0 }));
    this.goal = (r.basket + r.plates.reduce((a, b) => a + b, 0)) / r.plates.length;
    if (this.edge) this.places();
  }

  arrange(tall) {
    this.places();
  }

  /** @private */
  places() {
    const { tall, plates } = this;
    const n = plates.length;
    const rows = tall && n > 3 ? 2 : 1;
    const per = Math.ceil(n / rows);
    this.k = tall ? (rows > 1 ? 1 : 0.94) : n > 4 ? 0.98 : 1.18;
    const step = tall ? 264 : n > 4 ? 246 : 292;
    this.tableY = tall ? (rows > 1 ? [-120, 270] : [80]) : [40];
    plates.forEach((p, i) => {
      const row = Math.floor(i / per);
      const count = row ? n - per : per;
      p.x = (i % per - (count - 1) / 2) * step;
      p.y = this.tableY[row] + 34;
      const body = p.who === 'bubu' ? this.bubu : this.kids[WHO.indexOf(p.who)];
      if (body === this.bubu) body.size = 170 * this.k;
      else body.size = 0.72 * this.k;
      // behind the table, seen from the waist up
      body.put(p.x, this.tableY[row] + (body === this.bubu ? 4 : 62));
    });
    if (!this.rounds[this.round].comes) {
      this.bubu.size = tall ? 170 : 140;
      this.bubu.put(tall ? 330 : 560, tall ? 610 : 340);
    }
    this.store = tall ? { x: 0, y: rows > 1 ? 570 : 480 } : { x: 0, y: 338 };
  }

  scenery(c, e) {
    const { tall } = this;
    paintRoom(c, e, tall ? 330 : 170, { wall: '#ecdabc' });
    paintWindow(c, 0, tall ? -500 : -240, tall ? 190 : 170, tall ? 200 : 150);
    if (tall) furnish(c, [['bowl', -270, -470, 1.2], ['icon', 270, -480, 1.4]]);
    else furnish(c, [['bowl', -500, -200, 1.2], ['icon', -290, -220, 1.3], ['clock', 290, -220, 1.3], ['bowl', 500, -200, 1.2]]);
  }

  paintings() {
    return [
      this.picture('egg', [-42, -50, 84, 100], 0.6, THINGS.egg),
      this.picture('plate', [-46, -32, 92, 64], 2.3, c => {
        // a plain plate, so that the eggs are easy to count
        c.fillStyle = 'rgba(60,30,20,.25)';
        c.beginPath();
        c.ellipse(0, 5, 45, 25, 0, 0, TAU);
        c.fill();
        for (const [r, colour] of [[45, '#2f6aa8'], [43, '#fffdf6'], [33, '#cfe0ee'], [31.5, '#fffdf6']]) {
          c.fillStyle = colour;
          c.beginPath();
          c.ellipse(0, 0, r, r * 0.56, 0, 0, TAU);
          c.fill();
        }
      }),
      this.picture('basket', [-110, -130, 220, 146], 1.2, c => paintBasket(c, 210, 118)),
      this.picture('minus', [-34, -34, 68, 70], 1, c => {
        c.fillStyle = '#23508a';
        c.beginPath();
        c.arc(0, 3, 30, 0, TAU);
        c.fill();
        c.fillStyle = '#fffaf0';
        c.beginPath();
        c.arc(0, 0, 28, 0, TAU);
        c.fill();
        draw(c, 'M-13 0H13', null, '#23508a', 8);
      }),
      this.picture('cloth', [-470, -30, 940, 150], 1, c => paintTable(c, -460, 460, 0, 110, true)),
    ];
  }

  start() {
    super.start();
    this.tell();
  }

  /** @private */
  tell() {
    const { ui } = this.game;
    ui.setCounter(`${this.round + 1}/${this.rounds.length}`);
    if (this.rounds[this.round].comes) this.chat('traian', this.hard ? 'Vine și Bubu la masă! Cum împărțim?' : 'Vine și Bubu la masă! Ia înapoi câteva ouă cu butonul minus.');
    else ui.showNote(this.hard ? 'Minus ia un ou înapoi. Toți să aibă la fel!' : 'Atinge farfuriile. Toți să aibă la fel de multe ouă!');
  }

  press(p) {
    const { k } = this;
    for (const plate of this.plates) {
      // the button under the plate takes one back
      if (plate.has && Math.hypot(p.x - plate.x - 84 * k, p.y - plate.y - 62 * k) < 44) {
        plate.has--;
        this.flying.push({ from: plate, to: null, t: 0 });
        this.sound('hop');
        return;
      }
    }
    const plate = this.plates.find(q => Math.abs(p.x - q.x) < 120 * k && p.y > q.y - 250 * k && p.y < q.y + 90 * k);
    if (!plate) {
      if (this.bubu.hit(p)) this.bubu.cheer();
      return;
    }
    if (!this.basket) {
      this.sound('oops');
      this.chat('traian', 'Coșul e gol. Ia un ou de la cine are prea multe!');
      return;
    }
    if (plate.has >= 9) return;
    this.basket--;
    this.flying.push({ from: null, to: plate, t: 0 });
    this.sound('hop');
  }

  /** @private Is it fair now? */
  check() {
    if (this.basket || this.flying.length || this.held) return;
    if (this.plates.some(p => p.has !== this.goal)) {
      if (this.told !== this.round) {
        this.told = this.round;
        const poor = this.plates.reduce((a, b) => (b.has < a.has ? b : a));
        const kid = this.kids.find(q => q.who === poor.who);
        if (kid) kid.feel('wow', 1.6);
        else this.bubu.wonder(1.6);
        this.game.ui.showNote('Încă nu au toți la fel. Unde sunt prea multe?');
      }
      return;
    }
    this.sound('found');
    this.plates.forEach((p, i) => this.burst('star', p.x, p.y - 20, 6, 170));
    this.kids.forEach((kid, i) => this.later(i * 0.1, () => kid.cheer(1.7)));
    this.bubu.cheer(1.7);
    this.chat('traian', ['Câte două de fiecare!', 'Ajunge pentru toți!', 'Câte trei, ca între frați!'][this.hard ? 2 : this.round]);
    if (this.round === this.rounds.length - 1) {
      this.win(2.3);
      return;
    }
    this.hold(2.1, () => {
      this.next();
      if (this.rounds[this.round].comes) {
        this.sound('knock');
        this.bubu.cheer(2);
      }
      this.tell();
    });
  }

  step(dt) {
    let landed = false;
    for (const f of this.flying) {
      f.t += dt * 3.2;
      if (f.t < 1) continue;
      landed = true;
      if (f.to) f.to.has++;
      else this.basket++;
      this.sound('knock');
    }
    if (landed) {
      this.flying = this.flying.filter(f => f.t < 1);
      this.check();
    }
    for (const p of this.plates) p.late = approach(p.late, p.has, 10, dt);
  }

  /** @private Eggs in a small heap. */
  heap(c, n, x, y, per, k) {
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / per);
      const count = Math.min(per, n - row * per);
      this.stamp(c, 'egg', x + (i % per - (count - 1) / 2) * 46 * k, y - row * 34 * k, 0.62 * k);
    }
  }

  paint(c) {
    const { k, store, tableY, tall } = this;
    const two = tableY.length > 1;
    if (!this.rounds[this.round].comes) this.bubu.draw(c);
    tableY.forEach((y, row) => {
      const per = Math.ceil(this.plates.length / tableY.length);
      const here = this.plates.slice(row * per, row * per + per);
      for (const p of here) {
        if (p.who === 'bubu') this.bubu.draw(c, false);
        else this.kids[WHO.indexOf(p.who)].draw(c, false);
      }
      const wide = two ? here.length * 264 + 60 : tall ? 850 : this.plates.length * (here.length > 4 ? 246 : 292) + 40;
      this.stamp(c, 'cloth', here.reduce((a, b) => a + b.x, 0) / here.length, y + 14, wide / 920, 0, 1);
      for (const p of here) {
        this.stamp(c, 'plate', p.x, p.y, 1 * k);
        this.heap(c, p.has, p.x, p.y - 12 * k, 4, k);
        if (p.has) this.stamp(c, 'minus', p.x + 84 * k, p.y + 62 * k, 1);
        c.fillStyle = '#fffaf0';
        c.strokeStyle = '#c42b3a';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(p.x - 10 * k, p.y + 66 * k, 27, 0, TAU);
        c.fill();
        c.stroke();
        c.fillStyle = '#3b2436';
        c.font = '800 36px "Baloo 2", sans-serif';
        c.textAlign = 'center';
        c.fillText(String(p.has), p.x - 10 * k, p.y + 79 * k);
      }
    });
    if (this.started && this.basket && !this.held && this.round === 0 && this.plates.every(p => !p.has)) this.glow(c, this.plates[0].x, this.plates[0].y, 1.2, 0.6);
    this.heap(c, this.basket, store.x, store.y - 146, 5, 0.92);
    this.stamp(c, 'basket', store.x, store.y);
    for (const f of this.flying) {
      const a = f.from || { x: store.x, y: store.y - 120 };
      const b = f.to || { x: store.x, y: store.y - 120 };
      this.stamp(c, 'egg', a.x + (b.x - a.x) * f.t, a.y + (b.y - a.y) * f.t - Math.sin(f.t * Math.PI) * 130, 0.62);
    }
  }
}
