/**
 * @file Mission: knocking eggs. One egg is dragged over another, the weaker
 * one cracks, until the strongest is left. Then comes a small riddle; the
 * harder version has only riddles: from what the children say, the eggs are
 * put in order.
 */

import { TAU, approach, clamp } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { mix, vertical } from '../art/colour.js';
import { eggPath, shade } from '../art/egg.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, plant } from '../art/regions.js';
import { draw } from '../art/things.js';
import { Mission, shuffle } from './mission.js';

const COLOURS = { rosu: '#c8283a', verde: '#4f9440', galben: '#efb928', albastru: '#2f74b8', mov: '#8a4aa6' };
const EGGS = Object.keys(COLOURS);
/** The eggs from the strongest to the weakest, and what the children tell. Each has only one answer. */
const LAST = { eggs: ['verde', 'rosu', 'galben'], says: ['Oul verde a spart oul roșu.', 'Oul roșu a spart oul galben.'] };
const HARD = [
  { eggs: ['verde', 'rosu', 'albastru', 'galben'], says: ['Oul roșu a spart oul albastru.', 'Oul albastru a spart oul galben.', 'Pe cel verde nu l-a spart nimeni.'] },
  { eggs: ['galben', 'mov', 'verde', 'rosu', 'albastru'], says: ['Oul verde a spart oul roșu.', 'Oul mov e mai tare decât cel verde, dar mai slab decât cel galben.', 'Oul albastru n-a spart niciun ou.'] },
  { eggs: ['albastru', 'rosu', 'galben', 'mov', 'verde'], says: ['Un singur ou e mai tare decât cel roșu.', 'Oul galben a fost spart doar de cel roșu și de cel albastru.', 'Oul verde e mai slab decât cel mov.'] },
];
const WHO = ['costache', 'mariuca', 'catinca', 'matei', 'luca'];

export class Knock extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = WHO.map(who => new Kid(who, 0.6, ['wave', 'wow']));
    this.bubu = new Bubu(130);
    this.round = 0;
    /** The eggs on the table: colour, how strong, cracked, where. */
    this.eggs = [];
    this.puzzle = null;
    this.clash = null;
    this.taken = null;
    if (hard) this.ask(HARD[0]);
    else {
      const strength = shuffle([1, 2, 3, 4, 5]);
      this.eggs = EGGS.map((colour, i) => this.egg(colour, strength[i]));
    }
  }

  get room() {
    return { wide: [1300, 720], tall: [880, 1240] };
  }

  /** @private */
  egg(colour, strong) {
    return { colour, strong, broken: false, x: 0, y: 0, hx: 0, hy: 0, shake: 0, place: -1, fade: 1 };
  }

  /** @private The children tell what happened. */
  ask(puzzle) {
    this.puzzle = puzzle;
    this.eggs = shuffle(puzzle.eggs.slice()).map(colour => this.egg(colour, puzzle.eggs.length - puzzle.eggs.indexOf(colour)));
    this.placed = 0;
    if (this.edge) this.places();
  }

  arrange(tall) {
    this.places();
  }

  /** @private */
  places() {
    const { tall, puzzle } = this;
    const n = this.eggs.length;
    this.k = this.hard && !tall ? 0.86 : 1.06;
    this.tableY = tall ? 210 : 150;
    this.eggs.forEach((q, i) => {
      if (tall && !puzzle) {
        q.hx = i < 3 ? (i - 1) * 270 : (i - 3.5) * 290;
        q.hy = this.tableY + (i < 3 ? -10 : 190);
      } else {
        const step = Math.min(tall ? 172 : 226, (tall ? 860 : 1130) / n);
        q.hx = (i - (n - 1) / 2) * step;
        q.hy = this.tableY + (tall ? 50 : puzzle ? (this.hard ? -10 : 30) : 40);
      }
      if (this.taken !== q && q.place < 0) {
        q.x = q.hx;
        q.y = q.hy;
      }
    });
    this.stand = { y: tall ? 420 : 296, step: tall ? 160 : 170 };
    // the children behind the table
    this.kids.forEach((kid, i) => {
      kid.size = 0.7;
      const step = tall ? 172 : 226;
      kid.put((i - 2) * step, this.tableY - (tall ? 40 : 20));
    });
    this.bubu.size = tall ? 180 : 140;
    this.bubu.put(tall ? 320 : 600, tall ? 600 : 345);
    this.card = tall ? { x: 0, y: -395, w: 850, h: 330, size: 41 } : { x: 0, y: -262, w: 1060, h: 200, size: 33 };
  }

  scenery(c, e) {
    const { tall, tableY } = this;
    const horizon = tableY - (tall ? 210 : 170);
    paintLand(c, e, { region: 'moldova', horizon, light: LIGHTS.day, sunX: 0.8, sunY: 0.3, far: true });
    for (const [x, k] of tall ? [[-290, 0.8]] : [[-560, 0.85], [560, 0.8]]) {
      c.save();
      c.translate(x, horizon + 40);
      c.scale(k, k);
      paintHome(c, 'moldova', 'k' + x);
      c.restore();
    }
    plant(c, 'moldova', 330, horizon + 26, 230, 'k1');
    // the long table with a white cloth
    const w = tall ? 432 : 620;
    const y0 = tableY - 60;
    const y1 = tableY + (tall ? 330 : 190);
    c.fillStyle = 'rgba(40,60,30,.28)';
    c.fillRect(-w - 4, y1 - 6, w * 2 + 8, 26);
    draw(c, `M${-w + 24} ${y0}H${w - 24}L${w} ${y1}H${-w}Z`, vertical(c, y0, y1, ['#fffdf6', '#f3e8d6']), '#d9c8ae', 3);
    for (let i = 0; i <= 40; i++) {
      const x = -w + 12 + i * (w * 2 - 24) / 40;
      draw(c, `M${x - 8} ${y1 - 20}L${x} ${y1 - 30}L${x + 8} ${y1 - 20}L${x} ${y1 - 10}Z`, i % 2 ? '#23508a' : '#c42b3a');
    }
    draw(c, `M${-w + 4} ${y1 - 40}H${w - 4}`, null, '#c42b3a', 4);
  }

  paintings() {
    const jobs = [];
    EGGS.forEach((name, n) => {
      for (const broken of [false, true]) {
        jobs.push(this.picture(name + (broken ? '-' : ''), [-62, -80, 124, 164], 1.1, c => {
          c.fillStyle = 'rgba(80,50,40,.25)';
          c.beginPath();
          c.ellipse(0, 70, 40, 10, 0, 0, TAU);
          c.fill();
          c.save();
          eggPath(c, 144);
          const colour = COLOURS[name];
          c.fillStyle = colour;
          c.fill();
          c.clip();
          const light = mix(colour, '#ffffff', 0.72);
          if (n % 2) for (const y of [-26, 26]) draw(c, `M-60 ${y}L-40 ${y - 14}L-20 ${y}L0 ${y - 14}L20 ${y}L40 ${y - 14}L60 ${y}`, null, light, 6);
          else for (const y of [-34, 36]) draw(c, `M-60 ${y - 6}Q0 ${y + 8} 60 ${y - 6}`, null, light, 7);
          for (let i = -2; i <= 2; i++) {
            c.fillStyle = light;
            c.beginPath();
            c.arc(i * 24, 4 - i * i * 2, n % 2 ? 6 : 9, 0, TAU);
            c.fill();
          }
          shade(c, 144);
          if (broken) {
            draw(c, 'M-30 -62L-12 -40L-24 -24L2 -8L-10 8M26 -58L12 -36L26 -20L6 -8M-12 -40L12 -36', null, '#3a1820', 5);
            draw(c, 'M-8 -40L10 -36L4 -14L-12 -22Z', '#fffaf0');
          }
          c.restore();
        }));
      }
    });
    return jobs;
  }

  start() {
    super.start();
    this.tell();
  }

  /** @private */
  tell() {
    const { ui } = this.game;
    if (this.puzzle) {
      ui.setCounter(this.hard ? `${this.round + 1}/${HARD.length}` : '');
      ui.showNote(this.hard ? 'Atinge ouăle de la cel mai tare la cel mai slab!' : 'Ghicitoare: care ou e cel mai tare?');
    } else ui.showNote('Trage un ou peste altul!');
  }

  press(p) {
    if (this.clash) return;
    const q = this.eggs.find(o => !o.broken && o.place < 0 && Math.abs(p.x - o.x) < 76 && Math.abs(p.y - o.y) < 92);
    if (!q) {
      const kid = this.kids.find(o => o.hit(p, 0));
      if (kid) {
        kid.cheer(1);
        this.sound('giggle', this.kids.indexOf(kid));
      } else if (this.bubu.hit(p)) this.bubu.cheer();
      return;
    }
    if (this.puzzle) {
      this.guess(q);
      return;
    }
    this.taken = q;
    this.grip = { x: p.x - q.x, y: p.y - q.y };
    this.sound('hop');
  }

  drag(p) {
    const q = this.taken;
    if (!q) return;
    q.x = p.x - this.grip.x;
    q.y = p.y - this.grip.y;
    const other = this.eggs.find(o => o !== q && !o.broken && Math.hypot(o.x - q.x, (o.y - q.y) * 0.8) < 88);
    if (other) this.meet(q, other);
  }

  release() {
    this.taken = null;
  }

  /** @private Two eggs meet. */
  meet(a, b) {
    this.taken = null;
    this.pressed = false;
    this.held = true;
    this.clash = { a, b, t: 0, side: a.x < b.x ? -1 : 1, x: b.x, y: b.y, hit: false };
    const first = this.kids[EGGS.indexOf(a.colour)];
    const second = this.kids[EGGS.indexOf(b.colour)];
    this.game.ui.showNote('„Hristos a înviat!” – „Adevărat a înviat!”');
    first.feel('glad', 1.6);
    second.feel('glad', 1.6);
  }

  /** @private */
  crack() {
    const { a, b, x, y } = this.clash;
    const loser = a.strong < b.strong ? a : b;
    loser.broken = true;
    loser.shake = 1;
    this.sound('knock');
    this.sound('crack');
    this.burst('star', x, y - 60, 10, 260);
    const kid = this.kids[EGGS.indexOf(loser.colour)];
    kid.feel('wow', 0.8);
    this.later(0.9, () => kid.feel('glad', 1.4));
  }

  /** @private */
  parted() {
    const { a, b } = this.clash;
    this.clash = null;
    this.held = false;
    const left = this.eggs.filter(q => !q.broken);
    this.game.ui.setCounter(`${this.eggs.length - left.length}/${this.eggs.length - 1}`);
    if (left.length > 1) {
      const loser = a.broken ? a : b;
      this.chat(WHO[EGGS.indexOf(loser.colour)], ['Al meu s-a spart. Îl mâncăm!', 'Bravo! E tare oul tău!', 'Ha, ha! Mi l-ai ciocnit!'][left.length % 3]);
      return;
    }
    this.sound('found');
    const kid = this.kids[EGGS.indexOf(left[0].colour)];
    kid.cheer(2);
    this.burst('star', left[0].x, left[0].y, 14, 300);
    this.chat(kid.who, 'Al meu e cel mai tare!');
    this.hold(2.2, () => {
      this.ask(LAST);
      this.tell();
    });
  }

  /** @private The next strongest egg, by what the children said. */
  guess(q) {
    const { eggs } = this.puzzle;
    if (q.colour !== eggs[this.placed]) {
      q.shake = 1;
      this.sound('oops');
      this.bubu.wonder();
      this.chat('costache', this.placed ? 'Mai e unul mai tare. Citește o dată!' : 'Pe ăsta l-a spart cineva. Citește o dată!');
      return;
    }
    this.sound('collect', this.placed);
    this.burst('star', q.x, q.y, 8, 200);
    if (!this.hard) {
      this.placed = eggs.length;
      q.shake = 0.01;
      this.kids[0].cheer();
      this.chat('costache', 'Corect! Le-ai pus cap la cap!');
      this.win(2.4);
      return;
    }
    q.place = this.placed++;
    if (this.placed < eggs.length) return;
    this.sound('found');
    this.kids.forEach((kid, i) => this.later(i * 0.1, () => kid.cheer(1.6)));
    this.round++;
    if (this.round === HARD.length) {
      this.chat('costache', 'Nimeni nu te poate păcăli!');
      this.win(2.4);
      return;
    }
    this.chat('costache', 'Așa e! Acum una mai grea.');
    this.hold(2.1, () => {
      this.ask(HARD[this.round]);
      this.tell();
    });
  }

  step(dt) {
    for (const q of this.eggs) {
      q.shake = approach(q.shake, 0, 4, dt);
      if (q.place >= 0) {
        const n = this.eggs.length;
        q.x = approach(q.x, (q.place - (n - 1) / 2) * this.stand.step, 8, dt);
        q.y = approach(q.y, this.stand.y - 20, 8, dt);
      } else if (q !== this.taken && !this.clash) {
        q.x = approach(q.x, q.hx, 8, dt);
        q.y = approach(q.y, q.hy, 8, dt);
      }
    }
    const k = this.clash;
    if (!k) return;
    k.t += dt;
    // back a little, then one against the other
    const u = clamp(k.t / 0.9, 0, 1);
    const far = u < 0.7 ? 70 + u * 110 : 147 - (u - 0.7) / 0.3 * 73;
    k.a.x = k.x + k.side * far / 2;
    k.b.x = k.x - k.side * far / 2;
    k.a.y = k.b.y = k.y;
    if (u === 1 && !k.hit) {
      k.hit = true;
      this.crack();
    }
    if (k.t > 1.9) this.parted();
  }

  /** @private What the children say, line by line. */
  lines(c) {
    const { size, w } = this.card;
    const out = [];
    c.font = `700 ${size}px "Baloo 2", sans-serif`;
    this.puzzle.says.forEach(text => {
      let line = '';
      let first = true;
      for (const word of text.split(' ')) {
        const more = line ? line + ' ' + word : word;
        if (c.measureText(more).width > w - 90 && line) {
          out.push([line, first]);
          first = false;
          line = word;
        } else line = more;
      }
      out.push([line, first]);
    });
    return out;
  }

  paint(c) {
    const { eggs, puzzle, tall, k } = this;
    this.kids.forEach(kid => kid.draw(c, false));
    // the table hides their feet
    if (puzzle) {
      const { x, y, w, size } = this.card;
      const lines = this.lines(c);
      const step = size * 1.24;
      const h = lines.length * step + 36;
      c.fillStyle = 'rgba(60,40,40,.2)';
      c.fillRect(x - w / 2 + 5, y - h / 2 + 8, w, h);
      c.fillStyle = '#fffdf6';
      c.fillRect(x - w / 2, y - h / 2, w, h);
      c.strokeStyle = '#e5a72e';
      c.lineWidth = 6;
      c.strokeRect(x - w / 2, y - h / 2, w, h);
      c.textAlign = 'left';
      lines.forEach(([text, first], i) => {
        const yy = y - h / 2 + 18 + (i + 0.78) * step;
        if (first) {
          c.fillStyle = '#c42b3a';
          c.beginPath();
          c.arc(x - w / 2 + 30, yy - size * 0.32, 8, 0, TAU);
          c.fill();
        }
        c.fillStyle = '#3b2436';
        c.fillText(text, x - w / 2 + 52, yy);
      });
      if (this.hard) {
        const n = eggs.length;
        for (let i = 0; i < n; i++) {
          const xx = (i - (n - 1) / 2) * this.stand.step;
          c.fillStyle = '#c99b68';
          c.beginPath();
          c.ellipse(xx, this.stand.y + 40, 50, 17, 0, 0, TAU);
          c.fill();
          c.fillStyle = '#7a4e2a';
          c.font = '800 34px "Baloo 2", sans-serif';
          c.textAlign = 'center';
          if (!eggs.some(q => q.place === i)) c.fillText(String(i + 1), xx, this.stand.y + 26);
        }
      }
    }
    if (this.started && !puzzle && !this.held && !this.taken && eggs.every(q => !q.broken)) this.glow(c, eggs[0].x, eggs[0].y, 1);
    for (const q of eggs.slice().sort((a, b) => (a === this.taken) - (b === this.taken))) {
      const small = q.broken && !(this.clash && (this.clash.a === q || this.clash.b === q)) ? 0.72 : 1;
      const tilt = this.clash && (this.clash.a === q || this.clash.b === q) ? (q === this.clash.a ? -1 : 1) * this.clash.side * 0.5 : 0;
      this.stamp(c, q.colour + (q.broken ? '-' : ''), q.x + Math.sin(this.time * 44) * q.shake * 9, q.y - (q === this.taken ? 16 : 0), k * small * (q.place >= 0 ? (tall ? 0.86 : 0.88) : 1), tilt);
    }
    this.bubu.draw(c);
  }
}
