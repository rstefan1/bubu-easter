/**
 * @file Mission: logs lie across the road. They slide only along themselves;
 * they are moved one by one until the cart can reach the gate.
 */

import { clamp } from '../core/math.js';
import { rngFor } from '../core/random.js';
import { Bubu, Kid } from '../art/actors.js';
import { ball, vertical } from '../art/colour.js';
import { LIGHTS } from '../art/nature.js';
import { paintLand, plant } from '../art/regions.js';
import { draw } from '../art/things.js';
import { Mission } from './mission.js';

const N = 6;
/**
 * The cart first, then the logs: lying (1) or upright (0), the row or the
 * column, the length, where it starts. Found and checked by a program that
 * looks for the shortest way out: 5, 7 and 9 moves, then 11, 14 and 17.
 */
const EASY = [
  [[1, 2, 2, 0], [0, 5, 3, 1], [1, 1, 3, 1], [1, 4, 2, 4], [1, 5, 2, 3], [0, 3, 2, 2], [0, 2, 2, 3]],
  [[1, 2, 2, 0], [1, 3, 3, 1], [0, 4, 2, 1], [0, 3, 3, 0], [0, 0, 3, 3], [0, 5, 2, 2]],
  [[1, 2, 2, 0], [0, 4, 3, 2], [0, 2, 2, 2], [0, 0, 2, 3], [0, 3, 3, 0], [1, 5, 2, 4], [1, 0, 2, 1], [1, 4, 3, 1]],
];
const HARD = [
  [[1, 2, 2, 0], [0, 1, 2, 4], [0, 5, 2, 2], [0, 4, 3, 1], [1, 3, 3, 1], [1, 4, 2, 2], [1, 5, 2, 2], [1, 0, 3, 1], [1, 1, 2, 0], [1, 5, 2, 4], [0, 0, 2, 3]],
  [[1, 2, 2, 0], [1, 0, 3, 1], [0, 3, 2, 4], [0, 5, 3, 2], [0, 0, 2, 3], [0, 2, 2, 2], [0, 5, 2, 0], [0, 4, 3, 0], [0, 0, 2, 0], [1, 3, 2, 3], [1, 5, 3, 0], [0, 3, 2, 1]],
  [[1, 2, 2, 0], [1, 4, 2, 1], [0, 0, 2, 3], [0, 5, 3, 3], [0, 3, 2, 0], [1, 0, 2, 0], [1, 5, 3, 2], [0, 4, 2, 2], [0, 2, 3, 0], [1, 0, 2, 4]],
];
const LINES = ['Mai încet, să nu răsturnăm căruța!', 'Unul câte unul!', 'Aproape am ajuns!'];

/** A log from above, `l` long and `w` thick, from (0, 0). */
function paintBeam(c, l, w, key) {
  const rng = rngFor(key);
  c.fillStyle = 'rgba(40,30,20,.28)';
  c.fillRect(6, 9, l - 6, w - 4);
  draw(c, `M10 4H${l - 14}Q${l} ${w / 2} ${l - 14} ${w - 4}H10Q0 ${w / 2} 10 4Z`, vertical(c, 0, w, ['#c39566', '#9a6a3e', '#6a4326']), '#5a3820', 4);
  c.fillStyle = ball(c, l - 17, w / 2, w * 0.4, '#f6dfb0', '#cd9c62');
  c.beginPath();
  c.ellipse(l - 17, w / 2, 13, w / 2 - 8, 0, 0, 7);
  c.fill();
  c.strokeStyle = 'rgba(140,90,46,.6)';
  c.lineWidth = 2.5;
  c.beginPath();
  c.ellipse(l - 17, w / 2, 6, w / 4 - 4, 0, 0, 7);
  c.stroke();
  for (let i = 0; i < l / 34; i++) {
    const x = 20 + rng() * (l - 90);
    const y = 15 + rng() * (w - 30);
    draw(c, `M${x} ${y}h${16 + rng() * 30}`, null, 'rgba(60,34,16,.4)', 3.5);
  }
}

/** The cart from above with its hay, heading right. */
function paintWagon(c, l, w) {
  c.fillStyle = 'rgba(40,30,20,.28)';
  c.fillRect(10, 12, l - 14, w - 8);
  for (const x of [l * 0.22, l * 0.7]) draw(c, `M${x - 24} 4h48M${x - 24} ${w - 4}h48`, null, '#4a2c18', 11);
  draw(c, `M12 13H${l - 24}V${w - 13}H12Z`, vertical(c, 0, w, ['#d2403c', '#a82636']), '#6e1822', 5);
  draw(c, `M26 24H${l - 38}V${w - 24}H26Z`, vertical(c, 20, w - 20, ['#f9e39a', '#dcb250']));
  const rng = rngFor('wagon');
  for (let i = 0; i < 26; i++) {
    const x = 32 + rng() * (l - 86);
    const y = 28 + rng() * (w - 58);
    draw(c, `M${x} ${y}l${rng() * 22 - 4} ${rng() * 12 - 6}`, null, 'rgba(160,110,40,.65)', 3);
  }
  draw(c, `M${l - 24} ${w / 2}H${l + 4}M${l - 12} ${w / 2 - 18}V${w / 2 + 18}`, null, '#6e4526', 8);
}

export class Logs extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.kids = [new Kid('petru', 0.62, ['wave'])];
    this.bubu = new Bubu(130);
    this.levels = hard ? HARD : EASY;
    this.round = -1;
    this.taken = null;
    this.leaving = 0;
    this.moves = 0;
    this.next();
  }

  get room() {
    return { wide: [1240, 740], tall: [880, 1250] };
  }

  /** @private */
  next() {
    this.round++;
    this.pieces = this.levels[this.round].map(([lying, line, length, at], i) => ({ lying: !!lying, line, length, at, shown: at, cart: !i }));
    this.leaving = 0;
    this.moves = 0;
  }

  arrange(tall) {
    this.cell = tall ? 130 : 116;
    const w = this.cell * N;
    this.board = tall ? { x: -w / 2 - 36, y: -320, w } : { x: -w / 2 + 40, y: -w / 2 + 10, w };
    this.kids[0].size = tall ? 0.8 : 0.66;
    this.bubu.size = tall ? 170 : 140;
    this.kids[0].put(tall ? -260 : -500, tall ? -350 : 180);
    this.bubu.put(tall ? 60 : -500, tall ? 610 : 340);
  }

  scenery(c, e) {
    const { board, cell } = this;
    const { x, y, w } = board;
    paintLand(c, e, { region: 'banat', horizon: this.tall ? y - 210 : y - 30, light: LIGHTS.day, sunX: 0.3, sunY: 0.4, far: true });
    plant(c, 'banat', this.tall ? 330 : -560, y + (this.tall ? -40 : 60), 250, 'g1');
    // the road and the yard with the logs
    const row = y + cell * 2;
    draw(c, `M${x - 6} ${row + 4}H${e.left - 20}V${row + cell - 4}H${x - 6}Z`, '#dcc490');
    draw(c, `M${x + w} ${row + 4}H${e.right + 20}V${row + cell - 4}H${x + w}Z`, '#dcc490');
    draw(c, `M${x - 18} ${y - 18}H${x + w + 18}V${y + w + 18}H${x - 18}Z`, '#8a5a34');
    c.fillStyle = vertical(c, y, y + w, ['#e9d6a8', '#d6bb82']);
    c.fillRect(x, y, w, w);
    c.fillStyle = 'rgba(120,84,40,.12)';
    for (let i = 0; i < N * N; i++) if ((i + Math.floor(i / N)) % 2) c.fillRect(x + (i % N) * cell, y + Math.floor(i / N) * cell, cell, cell);
    // the way out, between two posts
    c.fillStyle = '#e9d6a8';
    c.fillRect(x + w - 2, row, 30, cell);
    for (const yy of [row - 8, row + cell + 8]) {
      c.fillStyle = ball(c, x + w + 8, yy, 26, '#d9ac74', '#7a5232');
      c.beginPath();
      c.arc(x + w + 8, yy, 20, 0, 7);
      c.fill();
    }
    draw(c, `M${x + w + 40} ${row + cell / 2}h34v-17l28 27l-28 27v-17h-34Z`, 'rgba(196,43,58,.75)');
  }

  paintings() {
    const { cell } = this;
    const w = cell - 14;
    return [
      this.picture('cart', [0, 0, cell * 2 + 8, w + 8], 1, c => paintWagon(c, cell * 2 - 14, w)),
      ...[2, 3].map(n => this.picture('lying' + n, [0, 0, cell * n, w + 8], 1, c => paintBeam(c, cell * n - 14, w, 'beam' + n))),
      ...[2, 3].map(n => this.picture('upright' + n, [0, 0, w + 8, cell * n], 1, c => {
        // the same beam, standing: the light still comes from above on the left
        c.translate(w, 0);
        c.rotate(Math.PI / 2);
        paintBeam(c, cell * n - 14, w, 'stand' + n);
      })),
    ];
  }

  start() {
    super.start();
    this.game.ui.setCounter(`1/${this.levels.length}`);
  }

  /** @private What a piece covers: its column, row, width and height in squares. */
  box(q, at = q.at) {
    return q.lying ? [at, q.line, q.length, 1] : [q.line, at, 1, q.length];
  }

  /** @private How far a piece can go both ways. */
  limits(q) {
    let from = 0;
    let to = N - q.length;
    for (const o of this.pieces) {
      if (o === q) continue;
      const [x, y, w, h] = this.box(o);
      const across = q.lying ? y <= q.line && y + h > q.line : x <= q.line && x + w > q.line;
      if (!across) continue;
      const start = q.lying ? x : y;
      const size = q.lying ? w : h;
      if (start < q.at) from = Math.max(from, start + size);
      else to = Math.min(to, start - q.length);
    }
    return [from, to];
  }

  press(p) {
    const { board, cell } = this;
    if (this.bubu.hit(p, 0)) {
      this.bubu.cheer();
      return;
    }
    if (this.kids[0].hit(p, 0)) {
      this.kids[0].cheer();
      this.sound('giggle', 2);
      return;
    }
    const gx = (p.x - board.x) / cell;
    const gy = (p.y - board.y) / cell;
    const q = this.pieces.find(o => {
      const [x, y, w, h] = this.box(o);
      return gx >= x && gx < x + w && gy >= y && gy < y + h;
    });
    if (!q) return;
    this.taken = q;
    this.grip = (q.lying ? gx : gy) - q.at;
    this.range = this.limits(q);
    this.sound('hop');
  }

  drag(p) {
    const q = this.taken;
    if (!q) return;
    const g = q.lying ? (p.x - this.board.x) / this.cell : (p.y - this.board.y) / this.cell;
    q.shown = clamp(g - this.grip, this.range[0], this.range[1]);
  }

  release() {
    const q = this.taken;
    if (!q) return;
    this.taken = null;
    const to = Math.round(q.shown);
    if (to === q.at) return;
    q.at = to;
    this.moves++;
    this.sound('knock');
    if (q.cart && q.at === N - 2) {
      this.out();
      return;
    }
    if (this.moves === 9) this.chat('petru', 'Uită-te ce stă în fața căruței. Ce o ține pe loc?');
    if (this.moves === 13) this.game.ui.hideNote();
  }

  /** @private The cart drives through the gate. */
  out() {
    this.held = true;
    this.leaving = 0.01;
    this.sound('found');
    this.kids[0].cheer();
    this.bubu.cheer();
    this.chat('petru', this.round === this.levels.length - 1 ? 'Drumul e liber!' : LINES[this.round]);
    this.later(1.7, () => {
      if (this.round === this.levels.length - 1) {
        this.win(1.8);
        return;
      }
      this.next();
      this.held = false;
      this.game.ui.setCounter(`${this.round + 1}/${this.levels.length}`);
      this.later(1.6, () => this.game.ui.hideNote());
    });
  }

  step(dt) {
    if (this.leaving) this.leaving += dt;
    for (const q of this.pieces) if (q !== this.taken) q.shown += (q.at - q.shown) * Math.min(1, dt * 16);
  }

  paint(c) {
    const { board, cell } = this;
    this.kids[0].draw(c);
    this.bubu.draw(c);
    if (this.started && !this.moves && !this.round && !this.taken) {
      // the first one to move, for whoever has not seen such a riddle
      const q = this.pieces[0];
      this.glow(c, board.x + (q.shown + 1) * cell, board.y + (q.line + 0.5) * cell, 1.1, 0.8);
    }
    for (const q of this.pieces) {
      const [x, y] = this.box(q, q.shown);
      const away = q.cart && this.leaving ? this.leaving * this.leaving * 620 : 0;
      this.stamp(c, q.cart ? 'cart' : (q.lying ? 'lying' : 'upright') + q.length, board.x + x * cell + 7 + away, board.y + y * cell + 7 - (q === this.taken ? 5 : 0));
    }
  }
}
