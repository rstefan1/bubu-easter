/**
 * @file Mission: the wish with rhymes. The word that rhymes is chosen from
 * three; in the harder version the lines of the wish are put in order.
 */

import { approach } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, plant } from '../art/regions.js';
import { draw } from '../art/things.js';
import { paintGate } from '../art/yard.js';
import { Mission, shuffle } from './mission.js';

/** Two lines, the last word missing; the first of the words is the right one. */
const EASY = [
  { lines: ['Am venit cu stropitoare', 'să stropesc câte o …'], words: ['floare', 'casă', 'frunză'] },
  { lines: ['Azi e soare și e bine,', 'hai la joacă și cu …'], words: ['mine', 'noi', 'Matei'] },
  { lines: ['Apa rece din fântână', 'o aduc cu cana-n …'], words: ['mână', 'coș', 'brațe'] },
  { lines: ['Să fii veselă, voioasă,', 'să ai pace-n …'], words: ['casă', 'suflet', 'grădină'] },
  { lines: ['Iar acum, că te-am stropit,', 'dă-mi un ou …'], words: ['vopsit', 'roșu', 'frumos'] },
];
/** Whole wishes, in order; every pair rhymes and one thing follows from the other. */
const HARD = [
  ['Bună, bună dimineața!', 'Să vă râdă astăzi fața!', 'Sunt Matei și am venit', 'cu apă rece, la stropit.'],
  ['Întâi la fântână am plecat', 'și apă rece am luat.', 'Apoi la poartă am venit', 'și florile le-am stropit.', 'La urmă spun: „Să fiți voioși,', 'cu toți ai casei, sănătoși!”'],
];
const LINES = ['Rimează!', 'Ce frumos sună!', 'Curge ca apa!', 'Încă una!', 'Asta-i toată urarea!'];

export class Rhymes extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.kids = [new Kid('matei', 0.8, ['wave']), new Kid('crina', 0.66, ['wave'])];
    this.bubu = new Bubu(150);
    this.round = 0;
    this.found = '';
    this.open = 0;
    this.taken = null;
    if (hard) this.mixUp();
    else this.offer();
  }

  get room() {
    return { wide: [1300, 780], tall: [880, 1360] };
  }

  /** @private The three words of this round. */
  offer() {
    this.found = '';
    this.words = shuffle(EASY[this.round].words.slice()).map(text => ({ text, x: 0, y: 0, shake: 0, gone: false }));
    if (this.edge) this.places();
  }

  /** @private The lines of this wish, in another order. */
  mixUp() {
    const lines = HARD[this.round];
    const order = lines.map((_, i) => i);
    do shuffle(order); while (order[0] === 0 || order.some((n, i) => i && n === order[i - 1] + 1));
    this.strips = order.map((n, i) => ({ n, x: 0, y: 0, hx: 0, hy: 0, row: i, place: -1, shake: 0 }));
    this.placed = 0;
    if (this.edge) this.places();
  }

  arrange(tall) {
    this.places();
  }

  /** @private */
  places() {
    const { tall } = this;
    this.kids[0].size = 0.86;
    this.kids[1].size = tall ? 0.72 : 0.7;
    this.kids[0].put(tall ? -280 : -500, tall ? 650 : 360);
    this.kids[1].put(tall ? 270 : 520, tall ? 640 : 330);
    this.bubu.size = tall ? 190 : 160;
    this.bubu.put(tall ? -60 : -350, tall ? 664 : 372);
    this.paper = tall ? { x: 0, y: -290, w: 850, h: this.hard ? 560 : 330, size: 56 } : { x: 60, y: this.hard ? -150 : -190, w: 860, h: this.hard ? 440 : 260, size: this.hard ? 42 : 50 };
    if (!this.hard) {
      this.words.forEach((w, i) => {
        w.x = tall ? 0 : 60 + (i - 1) * 300;
        w.y = tall ? i * 134 : 60;
      });
      this.card = tall ? { w: 520, h: 110 } : { w: 272, h: 104 };
      return;
    }
    const n = this.strips.length;
    const { paper } = this;
    const step = Math.min(tall ? 92 : 68, (tall ? 1010 : 690) / (2 * n + 0.8));
    this.row = { h: step - 8, step, w: tall ? 850 : 860 };
    // above: the places of the wish, below: the mixed lines
    this.paper.h = n * step + 36;
    this.paper.y = tall ? -600 + this.paper.h / 2 : -375 + this.paper.h / 2;
    this.first = this.paper.y - (n - 1) / 2 * step;
    this.below = this.paper.y + this.paper.h / 2 + step * 0.5 + (tall ? 34 : 14);
    if (tall) this.kids.forEach(kid => { kid.size = 0.68; });
    this.strips.forEach(s => {
      s.hx = paper.x;
      s.hy = this.below + s.row * step;
      if (s.place < 0) {
        s.x = s.hx;
        s.y = s.hy;
      }
    });
    if (n > 4 && !tall) {
      this.kids[0].size = 0.76;
      this.kids[0].put(-530, 372);
      this.bubu.put(580, 380);
      this.kids[1].put(520, 200);
    }
  }

  scenery(c, e) {
    const { tall } = this;
    const horizon = tall ? 300 : 90;
    paintLand(c, e, { region: 'transilvania', horizon, light: LIGHTS.day, sunX: 0.14, sunY: 0.25, far: true });
    c.save();
    c.translate(tall ? 260 : 510, horizon + 60);
    c.scale(1.05, 1.05);
    paintHome(c, 'transilvania', 'r');
    c.restore();
    plant(c, 'transilvania', tall ? -340 : -560, horizon + 50, 260, 'r1');
  }

  paintings() {
    return [
      this.picture('gate', [-136, -236, 272, 246], 1.2, c => paintGate(c, false)),
      this.picture('gateOpen', [-136, -236, 272, 246], 1.2, c => paintGate(c, true)),
    ];
  }

  start() {
    super.start();
    this.count();
  }

  /** @private */
  count() {
    this.game.ui.setCounter(`${this.round + 1}/${(this.hard ? HARD : EASY).length}`);
  }

  press(p) {
    if (this.hard) {
      this.pickLine(p);
      return;
    }
    const { w, h } = this.card;
    const word = this.words.find(q => !q.gone && Math.abs(p.x - q.x) < w / 2 && Math.abs(p.y - q.y) < h / 2 + 10);
    if (!word) {
      this.greet(p);
      return;
    }
    if (word.text !== EASY[this.round].words[0]) {
      word.shake = 1;
      this.sound('oops');
      this.bubu.wonder();
      return;
    }
    word.gone = true;
    this.found = word.text;
    this.sound('collect', this.round * 2);
    this.burst('star', this.paper.x + 160, this.paper.y + 60, 10, 220);
    this.kids[0].cheer(1.4);
    this.say(LINES[this.round]);
    this.open = this.round + 1;
    this.round++;
    if (this.round === EASY.length) this.finale();
    else this.hold(2, () => {
      this.offer();
      this.count();
    });
  }

  /** @private */
  greet(p) {
    const kid = this.kids.find(k => k.hit(p, 0));
    if (kid) {
      kid.feel('wave', 1.2);
      this.sound('giggle', 2);
    } else if (this.bubu.hit(p)) this.bubu.cheer();
  }

  /** @private A few words over the head of Matei: the top belongs to the wish. */
  say(text) {
    this.speech = { text, left: 1.7 };
  }

  /** @private */
  finale() {
    this.open = 9;
    this.sound('win');
    this.later(0.6, () => this.kids[1].cheer(2));
    this.win(2.6);
  }

  /** @private The harder version: the next line of the wish. */
  pickLine(p) {
    const { row } = this;
    const s = this.strips.find(q => q.place < 0 && Math.abs(p.x - q.x) < row.w / 2 && Math.abs(p.y - q.y) < row.step / 2);
    if (!s) {
      this.greet(p);
      return;
    }
    if (s.n !== this.placed) {
      s.shake = 1;
      this.misses = (this.misses || 0) + 1;
      this.sound('oops');
      this.bubu.wonder();
      this.say(this.placed % 2 ? 'Caută ce rimează!' : ['Cu ce începe?', 'Ce urmează?', 'Ce urmează?'][Math.min(2, this.placed / 2)]);
      return;
    }
    s.place = this.placed++;
    this.misses = 0;
    this.sound('collect', this.placed);
    if (this.placed % 2 === 0) this.kids[0].cheer(1);
    if (this.placed < this.strips.length) return;
    this.round++;
    this.open = this.round;
    this.sound('found');
    this.kids[0].cheer(1.8);
    this.say('Ce urare!');
    if (this.round === HARD.length) this.finale();
    else this.hold(3, () => {
      this.mixUp();
      this.count();
    });
  }

  step(dt) {
    if (this.speech && (this.speech.left -= dt) < 0) this.speech = null;
    if (!this.hard) {
      this.words.forEach(w => { w.shake = approach(w.shake, 0, 4, dt); });
      return;
    }
    for (const s of this.strips) {
      s.shake = approach(s.shake, 0, 4, dt);
      const y = s.place < 0 ? s.hy : this.first + s.place * this.row.step;
      s.y = approach(s.y, y, 9, dt);
    }
  }

  /** @private A card with a thin border. */
  sheet(c, x, y, w, h, fill, edge) {
    c.fillStyle = 'rgba(50,40,60,.22)';
    c.fillRect(x - w / 2 + 4, y - h / 2 + 8, w, h);
    c.fillStyle = fill;
    c.fillRect(x - w / 2, y - h / 2, w, h);
    c.strokeStyle = edge;
    c.lineWidth = 5;
    c.strokeRect(x - w / 2, y - h / 2, w, h);
  }

  /** @private Text in the middle, made smaller if it is too long. */
  line(c, text, x, y, size, room, colour) {
    c.font = `800 ${size}px "Baloo 2", sans-serif`;
    const w = c.measureText(text).width;
    if (w > room) c.font = `800 ${Math.floor(size * room / w)}px "Baloo 2", sans-serif`;
    c.fillStyle = colour;
    c.textAlign = 'center';
    c.fillText(text, x, y + size * 0.34);
  }

  paint(c) {
    const { paper, tall } = this;
    // the gate opens when the wish is whole
    this.stamp(c, this.done ? 'gateOpen' : 'gate', tall ? 80 : 330, tall ? 560 : 300, 1.05);
    this.kids[1].draw(c);
    this.kids[0].draw(c);
    this.bubu.draw(c);
    this.sheet(c, paper.x, paper.y, paper.w, paper.h, '#fffdf6', '#e5a72e');
    if (this.hard) this.paintStrips(c);
    else {
      const { lines } = EASY[Math.min(this.round - (this.found ? 1 : 0), EASY.length - 1)];
      this.line(c, lines[0], paper.x, paper.y - paper.h * 0.17, paper.size, paper.w - 60, '#3b2436');
      this.line(c, lines[1].replace('…', this.found || '………'), paper.x, paper.y + paper.h * 0.17, paper.size, paper.w - 60, this.found ? '#2f7a34' : '#3b2436');
      const { w, h } = this.card;
      for (const q of this.words) {
        if (q.gone || this.found) continue;
        const x = q.x + Math.sin(this.time * 44) * q.shake * 10;
        this.sheet(c, x, q.y, w, h, q.shake > 0.1 ? '#fbdcd8' : '#fff1cf', '#c42b3a');
        this.line(c, q.text, x, q.y, 48, w - 30, '#8f1f30');
      }
    }
    if (this.speech) {
      const k = this.kids[0];
      const x = k.x + (tall ? 130 : 60);
      const y = k.y - 310 * k.size - 60;
      c.font = '800 38px "Baloo 2", sans-serif';
      const w = c.measureText(this.speech.text).width + 50;
      draw(c, `M${k.x - 12} ${y + 24}L${k.x + 8} ${y + 62}L${k.x + 26} ${y + 24}Z`, '#ffffff');
      this.sheet(c, x, y, w, 68, '#ffffff', '#23508a');
      this.line(c, this.speech.text, x, y, 38, w, '#23508a');
    }
  }

  /** @private */
  paintStrips(c) {
    const { row, strips, paper } = this;
    strips.forEach((s, i) => {
      if (i < this.placed) return;
      const y = this.first + i * row.step;
      c.strokeStyle = '#d9b27a';
      c.lineWidth = 3;
      c.setLineDash([10, 9]);
      c.beginPath();
      c.moveTo(paper.x - paper.w / 2 + 110, y + row.h * 0.32);
      c.lineTo(paper.x + paper.w / 2 - 60, y + row.h * 0.32);
      c.stroke();
      c.setLineDash([]);
      this.line(c, String(i + 1), paper.x - paper.w / 2 + 54, y, 34, 60, i === this.placed ? '#c42b3a' : '#c9a877');
    });
    for (const s of strips) {
      const x = s.x + Math.sin(this.time * 44) * s.shake * 10;
      if (s.place < 0) {
        const help = this.misses > 2 && s.n === this.placed;
        this.sheet(c, x, s.y, row.w, row.h, s.shake > 0.1 ? '#fbdcd8' : help ? '#fff0a8' : '#fff1cf', '#c42b3a');
      }
      this.line(c, HARD[Math.min(this.round - (this.placed === strips.length ? 1 : 0), HARD.length - 1)][s.n], x, s.y, Math.min(this.tall ? 44 : 36, row.step * 0.56), row.w - 50, s.place < 0 ? '#8f1f30' : '#2f7a34');
    }
  }
}
