/**
 * @file Mission: places at the table. Every child has a wish; they are led
 * to the chairs so that all the wishes come true.
 */

import { TAU, approach } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { paintKid } from '../art/kids.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, paintTable, plant } from '../art/regions.js';
import { THINGS } from '../art/things.js';
import { paintGarland } from '../art/yard.js';
import { NAMES } from '../game/story.js';
import { Mission } from './mission.js';

/**
 * The wishes: [who, the words, the rule]. The rules are about places counted
 * from the left: `at` of somebody, `n` the number of chairs.
 */
const beside = (at, a, b) => Math.abs(at[a] - at[b]) === 1;
const edge = (at, a, n) => at[a] === 0 || at[a] === n - 1;
const ANY = 'Mie îmi place oriunde!';
const EASY = [
  [
    ['matei', 'Vreau în stânga de tot.', at => at.matei === 0],
    ['crina', 'Vreau în mijloc.', at => at.crina === 1],
    ['horia', ANY, () => true],
  ],
  [
    ['bubu', 'Vreau în dreapta de tot.', (at, n) => at.bubu === n - 1],
    ['crina', 'Vreau lângă Bubu.', at => beside(at, 'crina', 'bubu')],
    ['matei', 'Nu vreau lângă Crina. Mă gâdilă!', at => !beside(at, 'matei', 'crina')],
    ['horia', ANY, () => true],
  ],
  [
    ['bubu', 'Vreau în stânga de tot.', at => at.bubu === 0],
    ['matei', 'Vreau între Crina și Horia.', at => beside(at, 'matei', 'crina') && beside(at, 'matei', 'horia')],
    ['horia', 'Nu vreau la margine.', (at, n) => !edge(at, 'horia', n)],
    ['crina', ANY, () => true],
  ],
];
const HARD = [
  [
    ['bubu', 'Vreau în mijloc.', at => at.bubu === 2],
    ['crina', 'Vreau la margine.', (at, n) => edge(at, 'crina', n)],
    ['matei', 'Vreau lângă Crina.', at => beside(at, 'matei', 'crina')],
    ['horia', 'Vreau în stânga de tot.', at => at.horia === 0],
    ['ana', ANY, () => true],
  ],
  [
    ['luca', 'Vreau între Crina și Bubu.', at => beside(at, 'luca', 'crina') && beside(at, 'luca', 'bubu')],
    ['matei', 'Vreau în dreapta de tot.', (at, n) => at.matei === n - 1],
    ['horia', 'Nu vreau lângă Matei. Cântă la masă!', at => !beside(at, 'horia', 'matei')],
    ['bubu', 'Vreau lângă Matei.', at => beside(at, 'bubu', 'matei')],
    ['crina', 'Nu vreau la margine.', (at, n) => !edge(at, 'crina', n)],
  ],
  [
    ['ana', 'Vreau la margine.', (at, n) => edge(at, 'ana', n)],
    ['bubu', 'Vreau între Ana și Luca.', at => beside(at, 'bubu', 'ana') && beside(at, 'bubu', 'luca')],
    ['matei', 'Vreau între Luca și Crina.', at => beside(at, 'matei', 'luca') && beside(at, 'matei', 'crina')],
    ['crina', 'Vreau lângă Horia.', at => beside(at, 'crina', 'horia')],
    ['horia', 'Vreau la margine.', (at, n) => edge(at, 'horia', n)],
    ['luca', 'Nu vreau la margine.', (at, n) => !edge(at, 'luca', n)],
  ],
];

export class Seats extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    const who = hard ? ['crina', 'matei', 'horia', 'luca', 'ana'] : ['crina', 'matei', 'horia'];
    this.kids = who.map(name => new Kid(name, 0.6, ['wow']));
    this.bubu = new Bubu(120);
    this.levels = hard ? HARD : EASY;
    this.round = -1;
    this.taken = null;
    this.next();
    game.ui.showNote('Citește dorințele, apoi trage copiii pe scaune!');
  }

  get room() {
    return { wide: [1300, 730], tall: [880, 1290] };
  }

  /** @private */
  body(who) {
    return who === 'bubu' ? this.bubu : this.kids.find(k => k.who === who);
  }

  /** @private */
  next() {
    this.round++;
    this.wishes = this.levels[this.round];
    this.n = this.wishes.length;
    /** Who is here: the body, the chair (-1: none), the place in the row of those who wait. */
    this.guests = this.wishes.map(([who], i) => ({ who, body: this.body(who), chair: -1, wait: i, x: 0, y: 0, sad: 0 }));
    this.wrong = [];
    if (this.edge) {
      this.places();
      this.paintLong();
      this.game.stage.paintBack(c => this.paintBack(c));
    }
  }

  arrange(tall) {
    this.places();
  }

  /** @private */
  places() {
    const { tall, n } = this;
    const step = Math.min(tall ? 210 : 196, (tall ? 850 : 1180) / n);
    this.size = Math.min(tall ? 0.76 : 0.66, step / 205);
    this.floor = tall ? 175 : 116;
    this.chairs = this.guests.map((_, i) => ({ x: (i - (n - 1) / 2) * step, y: this.floor }));
    this.waits = this.guests.map((_, i) => ({ x: (i - (n - 1) / 2) * step, y: tall ? 560 : 316 }));
    const cols = tall ? 1 : 2;
    const rows = Math.ceil(n / cols);
    this.list = { cols, rows, line: tall ? 74 : 62, w: tall ? 860 : 1180, y: tall ? -610 : -350, size: tall ? 38 : 31 };
    this.guests.forEach(g => {
      if (g.body !== this.bubu) g.body.size = this.size;
      if (g === this.taken) return;
      const p = this.home(g);
      g.x = p.x;
      g.y = p.y;
    });
    this.bubu.size = 215 * this.size;
  }

  /** @private Where somebody belongs now. */
  home(g) {
    return g.chair >= 0 ? this.chairs[g.chair] : this.waits[g.wait];
  }

  scenery(c, e) {
    const { tall } = this;
    const horizon = this.floor - (tall ? 330 : 250);
    paintLand(c, e, { region: 'transilvania', horizon, light: LIGHTS.day, sunX: 0.8, sunY: 0.2, far: true });
    for (const [x, k] of tall ? [[-300, 0.8]] : [[-570, 0.9], [560, 0.85]]) {
      c.save();
      c.translate(x, horizon + 60);
      c.scale(k, k);
      paintHome(c, 'transilvania', 'v' + x);
      c.restore();
    }
    plant(c, 'transilvania', tall ? 330 : 380, horizon + 46, 240, 'v1');
    c.save();
    c.translate(0, horizon + (tall ? -40 : 10));
    paintGarland(c, tall ? 860 : 1000);
    c.restore();
    const { chairs } = this;
    const w = Math.abs(chairs[0].x) + 120 * this.size + 70;
    c.fillStyle = 'rgba(40,60,30,.25)';
    c.beginPath();
    c.ellipse(0, this.floor + 74, w, 22, 0, 0, TAU);
    c.fill();
    for (const q of chairs) {
      c.save();
      c.translate(q.x, q.y - 98 * this.size);
      c.scale(2.7 * this.size, 2.3 * this.size);
      THINGS.chair(c);
      c.restore();
    }
  }

  paintings() {
    const jobs = [() => this.paintLong()];
    ['egg', 'pasca', 'jug', 'salt', 'cozonac'].forEach(name => jobs.push(this.picture(name, [-54, -54, 108, 108], 0.8, THINGS[name])));
    this.kids.forEach(kid => jobs.push(this.picture('face-' + kid.who, [-76, -330, 152, 152], 0.5, c => {
      c.beginPath();
      c.arc(0, -254, 74, 0, TAU);
      c.fillStyle = '#dff0f7';
      c.fill();
      c.clip();
      paintKid(c, kid.who, 'stand');
    })));
    return jobs;
  }

  /** @private The table, as long as this round needs it. */
  paintLong() {
    this.picture('table', [-660, -40, 1320, 150], 1, c => {
      const w = Math.abs(this.chairs[0].x) + 120 * this.size + 40;
      paintTable(c, -w, w, 0, 92, true);
    })();
  }

  start() {
    super.start();
    this.count();
  }

  /** @private */
  count() {
    this.game.ui.setCounter(`${this.round + 1}/${this.levels.length}`);
  }

  press(p) {
    const s = this.size;
    // the ones in front first
    const g = this.guests.slice().sort((a, b) => b.y - a.y).find(q => Math.abs(p.x - q.x) < 98 * s + 8 && p.y < q.y + 26 && p.y > q.y - 320 * s);
    if (this.picked && (!g || g.chair >= 0)) {
      // touched before, now the chair
      const chair = this.under(p);
      if (chair >= 0) {
        this.seat(this.picked, chair);
        this.picked = null;
        return;
      }
    }
    this.picked = null;
    if (!g) return;
    this.taken = g;
    this.grip = { x: p.x - g.x, y: p.y - g.y };
    this.from = { x: p.x, y: p.y };
    this.wrong = [];
    this.sound('hop');
  }

  drag(p) {
    if (!this.taken) return;
    this.taken.x = p.x - this.grip.x;
    this.taken.y = p.y - this.grip.y;
  }

  /** @private The chair at a point, or -1. */
  under(p) {
    const { chairs } = this;
    if (p.y < this.floor - 360 * this.size || p.y > this.floor + 110) return -1;
    let best = -1;
    let near = Math.max(80, (chairs[1].x - chairs[0].x) * 0.62);
    chairs.forEach((q, i) => {
      const d = Math.abs(p.x - q.x);
      if (d < near) {
        near = d;
        best = i;
      }
    });
    return best;
  }

  release(p) {
    const g = this.taken;
    this.taken = null;
    if (!g) return;
    if (Math.hypot(p.x - this.from.x, p.y - this.from.y) < 16) {
      this.picked = g;
      return;
    }
    const chair = this.under({ x: g.x, y: g.y - 60 * this.size });
    if (chair >= 0) this.seat(g, chair);
    else {
      g.chair = -1;
      this.sound('rustle');
    }
  }

  /** @private Somebody sits down; whoever was there takes the other place. */
  seat(g, chair) {
    const other = this.guests.find(q => q.chair === chair && q !== g);
    if (other) other.chair = g.chair;
    g.chair = chair;
    this.sound('knock');
    this.burst('star', this.chairs[chair].x, this.chairs[chair].y - 160 * this.size, 5, 140);
    if (this.guests.every(q => q.chair >= 0)) this.check();
  }

  /** @private The places, by name. */
  seats() {
    const at = {};
    this.guests.forEach(g => { at[g.who] = g.chair; });
    return at;
  }

  /** @private Has everybody got what they wished for? */
  check() {
    const at = this.seats();
    this.wrong = this.wishes.filter(([, , rule]) => !rule(at, this.n)).map(([who]) => who);
    if (this.wrong.length) {
      this.sound('oops');
      this.wrong.forEach(who => {
        const { body } = this.guests.find(g => g.who === who);
        if (body === this.bubu) body.wonder(1.6);
        else body.feel('wow', 1.6);
      });
      this.game.ui.showNote(this.wrong.length > 1 ? 'Câțiva nu stau unde și-au dorit. Mai citește o dată!' : `${this.name(this.wrong[0])} și-a dorit altceva. Mai citește o dată!`);
      return;
    }
    this.sound('found');
    this.guests.forEach((g, i) => this.later(i * 0.1, () => g.body.cheer(1.8)));
    this.chat('crina', ['Toți zâmbesc!', 'Ce bine stau împreună!', 'E cea mai veselă masă!'][this.round]);
    if (this.round === this.levels.length - 1) {
      this.win(2.6);
      return;
    }
    this.hold(2.4, () => {
      this.next();
      this.count();
      this.game.ui.showNote(this.hard ? 'Mai vine cineva! Citește toate dorințele.' : 'Vine și Bubu la masă! Ce își dorește fiecare?');
    });
  }

  /** @private */
  name(who) {
    return who === 'bubu' ? 'Bubu' : NAMES[who];
  }

  step(dt) {
    for (const g of this.guests) {
      if (g === this.taken) continue;
      const p = this.home(g);
      g.x = approach(g.x, p.x, 11, dt);
      g.y = approach(g.y, p.y, 11, dt);
    }
  }

  /** @private */
  guest(c, g) {
    const { body } = g;
    // drawn where it is now, without walking
    body.x = g.x;
    body.y = g.y - (g === this.taken ? 18 : 0);
    if (g === this.picked) this.glow(c, g.x, g.y - 6, 1.2 * this.size, 0.4);
    body.draw(c, g.chair < 0 || g === this.taken);
    if (g.chair >= 0 && g !== this.taken) return;
    const y = g.y + 28;
    c.font = '800 30px "Baloo 2", sans-serif';
    c.textAlign = 'center';
    const w = c.measureText(this.name(g.who)).width + 26;
    c.fillStyle = 'rgba(255,250,240,.92)';
    c.fillRect(g.x - w / 2, y - 27, w, 36);
    c.fillStyle = '#3b2436';
    c.fillText(this.name(g.who), g.x, y);
  }

  paint(c) {
    const { guests, list, floor, size, n } = this;
    guests.filter(g => g.chair >= 0 && g !== this.taken).forEach(g => this.guest(c, g));
    this.stamp(c, 'table', 0, floor - 14);
    ['egg', 'pasca', 'jug', 'salt', 'cozonac'].slice(0, n).forEach((name, i) => this.stamp(c, name, (i - (Math.min(5, n) - 1) / 2) * (this.chairs[1].x - this.chairs[0].x) + 40 * size, floor - 40, 0.62));
    // the wishes
    const h = list.rows * list.line + 24;
    c.fillStyle = 'rgba(50,40,60,.2)';
    c.fillRect(-list.w / 2 + 5, list.y + 8, list.w, h);
    c.fillStyle = '#fffdf6';
    c.fillRect(-list.w / 2, list.y, list.w, h);
    c.strokeStyle = '#e5a72e';
    c.lineWidth = 6;
    c.strokeRect(-list.w / 2, list.y, list.w, h);
    const at = this.seats();
    const full = guests.every(g => g.chair >= 0 && g !== this.taken);
    this.wishes.forEach(([who, text, rule], i) => {
      const col = Math.floor(i / list.rows);
      const x = -list.w / 2 + col * list.w / list.cols + 44;
      const y = list.y + 12 + (i % list.rows + 0.5) * list.line;
      const r = list.line * 0.44;
      if (who === 'bubu') {
        // her picture, small
        const b = this.face || (this.face = new Bubu(1));
        b.size = r * 2.3;
        b.time = 1;
        b.put(x, y + r);
        b.draw(c, false);
      } else this.stamp(c, 'face-' + who, x, y + 254 * r / 76, r / 76 / 0.5);
      const good = full && rule(at, n);
      const bad = this.wrong.includes(who);
      c.textAlign = 'left';
      let px = list.size;
      const words = `${this.name(who)}: ${text}`;
      c.font = `700 ${px}px "Baloo 2", sans-serif`;
      const room = list.w / list.cols - 100;
      const w = c.measureText(words).width;
      if (w > room) {
        px = Math.floor(px * room / w);
        c.font = `700 ${px}px "Baloo 2", sans-serif`;
      }
      c.fillStyle = bad ? '#c42b3a' : good ? '#2f7a34' : '#3b2436';
      c.fillText(words, x + r + 14, y + px * 0.34);
    });
    guests.filter(g => g.chair < 0 && g !== this.taken).forEach(g => this.guest(c, g));
    if (this.started && !this.held && !this.taken && !this.round && guests.every(g => g.chair < 0)) this.glow(c, this.chairs[0].x, floor - 90 * size, 1.1 * size);
    if (this.taken) {
      const chair = this.under({ x: this.taken.x, y: this.taken.y - 60 * size });
      if (chair >= 0) this.glow(c, this.chairs[chair].x, floor - 90 * size, 1.1 * size);
      this.guest(c, this.taken);
    }
  }
}
