/**
 * @file Mission: the braid round the Easter bread. The strand at the edge
 * goes over the middle, once from the left, once from the right. In the
 * harder version there are four strands, and a pattern tells which is next.
 * Then the bread gets its yolk and goes into the oven.
 */

import { TAU, clamp } from '../core/math.js';
import { rngFor } from '../core/random.js';
import { Bubu, Kid } from '../art/actors.js';
import { ball, vertical } from '../art/colour.js';
import { furnish, paintRoom, paintTable, paintWindow } from '../art/regions.js';
import { THINGS, draw } from '../art/things.js';
import { Mission } from './mission.js';

const MARKS = ['sun', 'star', 'heart', 'fir'];
/** Which strand goes next, by its mark: every one of them can go where it is sent. */
const PATTERN = [0, 3, 0, 1, 2, 1, 3, 0, 3, 2];
const EASY = 9;
/** Distances between two crossings and between two strands. */
const ROW = 46;
const COL = 66;
const SPOTS = 14;

/** A ring of plaited dough with the cheese and the cross, 420 wide. @param {boolean} baked */
function paintBread(c, baked) {
  const [light, mid, dark] = baked ? ['#f6c67a', '#d98c3a', '#9a5522'] : ['#fff4d8', '#f0dcb0', '#cbab78'];
  c.fillStyle = 'rgba(60,30,16,.3)';
  c.beginPath();
  c.ellipse(4, 20, 212, 204, 0, 0, TAU);
  c.fill();
  c.fillStyle = ball(c, 0, 0, 170, baked ? '#ffe9a0' : '#fffbe8', baked ? '#eebf58' : '#f0e2bc');
  c.beginPath();
  c.arc(0, 0, 162, 0, TAU);
  c.fill();
  const rng = rngFor('raisins');
  for (let i = 0; i < 26; i++) {
    const a = rng() * TAU;
    const r = 40 + rng() * 100;
    c.fillStyle = baked ? '#6a3420' : '#7d4a30';
    c.beginPath();
    c.ellipse(Math.cos(a) * r, Math.sin(a) * r, 7, 5, a, 0, TAU);
    c.fill();
  }
  for (const turn of [0, Math.PI / 2]) {
    c.save();
    c.rotate(turn);
    draw(c, 'M-160 -20Q0 -28 160 -20V20Q0 28 -160 20Z', vertical(c, -24, 24, [light, mid, dark]), dark, 3);
    for (let x = -140; x < 150; x += 24) draw(c, `M${x} -17Q${x + 16} 0 ${x} 17`, null, dark, 3);
    c.restore();
  }
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * TAU;
    c.save();
    c.translate(Math.cos(a) * 180, Math.sin(a) * 180);
    c.rotate(a + (i % 2 ? 1.05 : 2.1));
    c.fillStyle = ball(c, -8, -8, 40, light, mid);
    c.strokeStyle = dark;
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(0, 0, 40, 21, 0, 0, TAU);
    c.fill();
    c.stroke();
    c.restore();
  }
}

export class Braid extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = [new Kid('domnica', 0.7, ['wave'])];
    this.bubu = new Bubu(140);
    this.n = hard ? 4 : 3;
    this.need = hard ? PATTERN.length : EASY;
    /** Where every strand lay after every crossing: rows[r][column] = strand. */
    this.rows = [[0, 1, 2, 3].slice(0, this.n)];
    /** For every crossing, the strand that went over and the one it passed. */
    this.over = [];
    this.last = -1;
    this.grow = 1;
    this.stage = 'braid';
    this.yolk = [];
    for (let i = 0; i < SPOTS; i++) this.yolk.push(false);
    this.bake = 0;
    this.turn = 0;
    game.ui.showNote(hard ? 'Atinge șuvița cu semnul care urmează în model!' : 'Atinge șuvița care strălucește. Apoi, pe rând, stânga și dreapta!');
  }

  get room() {
    return { wide: [1240, 740], tall: [880, 1240] };
  }

  arrange(tall) {
    this.top = tall ? { x: 0, y: -330 } : { x: 0, y: -300 };
    this.k = tall ? 1.35 : 1.02;
    this.bread = tall ? { x: 0, y: -60, k: 1.55 } : { x: 0, y: 0, k: 1.42 };
    this.kids[0].size = tall ? 0.82 : 0.76;
    this.bubu.size = tall ? 180 : 150;
    this.kids[0].put(tall ? -320 : -450, tall ? 600 : 345);
    this.bubu.put(tall ? 320 : 450, tall ? 600 : 345);
    this.model = tall ? { x: 0, y: -470, step: 76, side: false } : { x: 430, y: -230, step: 88, side: true };
  }

  scenery(c, e) {
    const { tall } = this;
    paintRoom(c, e, tall ? -120 : -60, { wall: '#efdcbc' });
    if (!tall) {
      paintWindow(c, -475, -230, 180, 170);
      if (!this.hard) furnish(c, [['bowl', 420, -240, 1.2], ['towel', 550, -240, 1.3]]);
    } else if (!this.hard) furnish(c, [['bowl', -300, -480, 1.3], ['icon', 0, -490, 1.3], ['towel', 300, -480, 1.4]]);
    // the kneading board with flour, seen from above
    const w = tall ? 420 : 330;
    const y0 = tall ? -390 : -345;
    const y1 = tall ? 420 : 350;
    draw(c, `M${-w + 20} ${y0}H${w - 20}Q${w} ${y0} ${w} ${y0 + 20}V${y1 - 20}Q${w} ${y1} ${w - 20} ${y1}H${-w + 20}Q${-w} ${y1} ${-w} ${y1 - 20}V${y0 + 20}Q${-w} ${y0} ${-w + 20} ${y0}Z`, vertical(c, y0, y1, ['#e6c08c', '#cf9f66', '#b98448']), '#8a5a30', 7);
    const rng = rngFor('flour');
    for (let i = 0; i < 10; i++) draw(c, `M${-w + 14} ${y0 + 40 + i * (y1 - y0) / 10.5}q${w} ${rng() * 26 - 13} ${w * 2 - 28} 0`, null, 'rgba(130,82,40,.22)', 3);
    for (let i = 0; i < 150; i++) {
      c.fillStyle = `rgba(255,255,255,${0.2 + rng() * 0.5})`;
      c.beginPath();
      c.arc(-w + 20 + rng() * (w * 2 - 40), y0 + 14 + rng() * (y1 - y0 - 28), 1.5 + rng() * 5, 0, TAU);
      c.fill();
    }
    if (tall) paintTable(c, e.left + 10, e.right - 10, 640, 120);
  }

  paintings() {
    const jobs = [
      this.picture('raw', [-226, -212, 452, 446], 1.35, c => paintBread(c, false)),
      this.picture('baked', [-226, -212, 452, 446], 1.35, c => paintBread(c, true)),
      this.picture('brush', [-50, -52, 100, 104], 1.7, THINGS.brush),
    ];
    if (this.hard) MARKS.forEach(m => jobs.push(this.picture(m, [-60, -60, 120, 120], 0.8, c => {
      c.fillStyle = '#c42b3a';
      c.beginPath();
      c.arc(0, 0, 58, 0, TAU);
      c.fill();
      c.fillStyle = '#fffaf0';
      c.beginPath();
      c.arc(0, 0, 52, 0, TAU);
      c.fill();
      c.scale(0.78, 0.78);
      THINGS[m](c);
    })));
    return jobs;
  }

  start() {
    super.start();
    this.count();
  }

  /** @private */
  count() {
    this.game.ui.setCounter(`${this.over.length}/${this.need}`);
  }

  /** @private Where a column lies, and the row of the loose ends. */
  column(i) {
    return this.top.x + (i - (this.n - 1) / 2) * COL * this.k;
  }

  /** @private The end of a strand: that is where it is touched. */
  end(i) {
    return { x: this.column(i) + (i - (this.n - 1) / 2) * 58 * this.k, y: this.top.y + (this.need * ROW + 96) * this.k };
  }

  press(p) {
    if (this.bubu.hit(p, 0)) {
      this.bubu.cheer();
      return;
    }
    if (this.stage === 'yolk') {
      this.drag(p);
      return;
    }
    if (this.stage !== 'braid' || this.grow < 1) return;
    const y = this.top.y + this.over.length * ROW * this.k;
    if (p.y < y - 60 || Math.abs(p.x - this.top.x) > this.n * COL * this.k * 0.5 + 90) return;
    let i = 0;
    for (let n = 1; n < this.n; n++) if (Math.abs(p.x - this.end(n).x) < Math.abs(p.x - this.end(i).x)) i = n;
    const now = this.rows[this.rows.length - 1];
    if (this.hard) {
      if (now[i] !== PATTERN[this.over.length]) {
        this.wrong('Uită-te la model: ce semn urmează?');
        return;
      }
    } else if (i === 1) {
      this.wrong('Cea din mijloc stă. Trecem o șuviță de la margine!');
      return;
    } else if (i === (this.last < 0 ? 2 : this.last)) {
      this.wrong(this.last < 0 ? 'Începem din stânga!' : i ? 'Dreapta a trecut deja. Acum, stânga!' : 'Stânga a trecut deja. Acum, dreapta!');
      return;
    }
    // over the neighbour, towards the middle
    const to = i < (this.n - 1) / 2 ? i + 1 : i - 1;
    const next = now.slice();
    [next[i], next[to]] = [now[to], now[i]];
    this.rows.push(next);
    this.over.push(now[i]);
    this.last = i;
    this.grow = 0;
    this.sound('hop');
    this.later(0.16, () => this.sound('rustle'));
    this.count();
    if (this.over.length < this.need) return;
    this.held = true;
    this.later(0.7, () => {
      this.sound('found');
      this.kids[0].cheer();
      this.chat('domnica', 'Ce cosiță! O punem roată, pe margine.');
      this.burst('star', this.top.x, this.top.y + 220, 14, 260);
    });
    this.later(2.3, () => {
      this.stage = 'yolk';
      this.held = false;
      this.game.ui.setCounter('');
      this.game.ui.showNote('Trage pensula peste pască, s-o ungi cu gălbenuș!');
    });
  }

  /** @private */
  wrong(text) {
    this.sound('oops');
    this.bubu.wonder();
    this.chat('domnica', text);
  }

  drag(p) {
    if (this.stage !== 'yolk' || this.held) return;
    this.tool = { x: p.x, y: p.y };
    const { x, y, k } = this.bread;
    let more = false;
    for (let i = 0; i < SPOTS; i++) {
      if (this.yolk[i]) continue;
      const a = i / SPOTS * TAU;
      if (Math.hypot(p.x - x - Math.cos(a) * 178 * k, p.y - y - Math.sin(a) * 178 * k) < 78) {
        this.yolk[i] = true;
        more = true;
      }
    }
    if (!more) return;
    this.sound('brush');
    this.burst('glow', p.x, p.y, 4, 120);
    if (this.yolk.some(s => !s)) return;
    this.held = true;
    this.pressed = false;
    this.stage = 'oven';
    this.sound('flame', 1);
    this.chat('domnica', 'Acum, la cuptor!');
    this.later(2.6, () => {
      this.burst('star', x, y, 18, 420);
      this.win(2.6);
    });
  }

  step(dt) {
    this.grow = Math.min(1, this.grow + dt * 3.6);
    if (this.stage !== 'braid') this.turn = Math.min(1, this.turn + dt * 1.5);
    if (this.stage === 'oven') this.bake = Math.min(1, this.bake + dt * 0.45);
  }

  /** @private A piece of a strand of dough. */
  rope(c, x0, y0, x1, y1, width) {
    const m = (y0 + y1) / 2;
    const line = (w, colour, dx) => {
      c.strokeStyle = colour;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x0 + dx, y0);
      c.bezierCurveTo(x0 + dx, m, x1 + dx, m, x1 + dx, y1);
      c.stroke();
    };
    line(width + 7, '#b98f58', 0);
    line(width, '#f1dbae', 0);
    line(width * 0.34, '#fff6de', -width * 0.17);
  }

  /** @private */
  plait(c) {
    const { k, rows, over, top } = this;
    const w = 62 * k;
    const step = ROW * k;
    c.lineCap = 'round';
    const column = i => this.column(i);
    const now = over.length;
    for (let r = 0; r < now; r++) {
      const u = r === now - 1 ? this.grow : 1;
      const y0 = top.y + r * step;
      const y1 = y0 + step;
      const list = rows[r].map((strand, i) => ({ strand, from: column(i), to: column(rows[r + 1].indexOf(strand)) }));
      list.sort((a, b) => (a.strand === over[r]) - (b.strand === over[r]));
      for (const s of list) this.rope(c, s.from, y0, s.from + (s.to - s.from) * u, y1, w);
    }
    // the loose ends
    const last = rows[now];
    const before = rows[now - 1] || last;
    const y = top.y + now * step;
    const order = last.map((strand, i) => ({ strand, i })).sort((a, b) => (a.strand === over[now - 1]) - (b.strand === over[now - 1]));
    for (const { strand, i } of order) {
      const from = before.indexOf(strand);
      const x = column(from) + (column(i) - column(from)) * this.grow;
      const a = this.end(from);
      const b = this.end(i);
      const ex = a.x + (b.x - a.x) * this.grow;
      const lift = strand === over[now - 1] ? Math.sin(this.grow * Math.PI) * 60 : 0;
      const wanted = this.hard ? now < 1 && strand === PATTERN[0] : now < 3 && i === (now % 2 ? 2 : 0);
      this.rope(c, x, y, ex, b.y - lift, w);
      if (wanted && this.started && !this.held && this.grow === 1) this.glow(c, ex, b.y - 30, 1);
      if (this.hard) this.stamp(c, MARKS[strand], ex, b.y - lift, 0.62 * k);
    }
  }

  paint(c) {
    const { bread, tall } = this;
    if (this.turn < 1) {
      c.globalAlpha = 1 - this.turn;
      this.plait(c);
      c.globalAlpha = 1;
    }
    if (this.turn > 0) {
      c.globalAlpha = this.turn;
      this.stamp(c, 'raw', bread.x, bread.y, bread.k * (0.8 + 0.2 * this.turn), (1 - this.turn) * -1.6);
      c.globalAlpha = 1;
      // the yolk shines
      c.fillStyle = 'rgba(255,190,50,.42)';
      this.yolk.forEach((on, i) => {
        if (!on || this.bake > 0.6) return;
        const a = i / SPOTS * TAU;
        c.beginPath();
        c.arc(bread.x + Math.cos(a) * 178 * bread.k, bread.y + Math.sin(a) * 178 * bread.k, 46 * bread.k, 0, TAU);
        c.fill();
      });
      if (this.bake > 0) {
        c.globalAlpha = clamp(this.bake * 1.4, 0, 1);
        this.stamp(c, 'baked', bread.x, bread.y, bread.k);
        c.globalAlpha = Math.sin(this.bake * Math.PI) * 0.8;
        this.stamp(c, 'glow', bread.x, bread.y, 3.3);
        c.globalAlpha = 1;
      }
    }
    if (this.hard && this.stage === 'braid') {
      const m = this.model;
      const now = this.over.length;
      const seen = 5;
      const from = clamp(now - 1, 0, PATTERN.length - seen);
      for (let i = from; i < from + seen; i++) {
        const d = (i - from - (m.side ? 0 : (seen - 1) / 2)) * m.step;
        const x = m.x + (m.side ? 0 : d);
        const y = m.y + (m.side ? d : 0);
        if (i === now) this.glow(c, x, y, 0.6);
        if (i < now) c.globalAlpha = 0.35;
        this.stamp(c, MARKS[PATTERN[i]], x, y, i === now ? 0.7 : 0.52);
        c.globalAlpha = 1;
      }
    }
    this.kids[0].draw(c);
    this.bubu.draw(c);
    if (this.stage === 'yolk' && this.started) {
      const t = this.tool;
      const a = this.time * 1.4 - 1.5;
      if (t) this.stamp(c, 'brush', t.x + 26, t.y - 40, tall ? 1.7 : 1.5);
      else this.stamp(c, 'brush', bread.x + Math.cos(a) * 178 * bread.k + 26, bread.y + Math.sin(a) * 178 * bread.k - 40, 1.6);
    }
  }
}
