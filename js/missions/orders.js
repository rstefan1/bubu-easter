/**
 * @file Mission: every child wants another lamp. Look, keep it in mind, then
 * give each the right one. Touching a child brings the wish back for a
 * moment. In the harder version there are more children and the lamps look
 * more alike.
 */

import { TAU, approach } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { mix, vertical } from '../art/colour.js';
import { furnish, paintRoom, paintWindow } from '../art/regions.js';
import { draw } from '../art/things.js';
import { Mission, shuffle } from './mission.js';

const COLOURS = ['#c42b3a', '#2f77b8', '#4f8a3f', '#e0a22c', '#8a4fa8'];
const PATTERNS = ['stripes', 'dots', 'zigzag', 'hearts'];
const WHO = ['dinu', 'lenuta', 'ghita', 'ilinca', 'luca'];
const GLAD = ['Asta e! Mulțumesc!', 'Exact pe asta o voiam!', 'Ce frumoasă e!', 'Ai ținut minte!', 'O pun lângă icoană!'];

/** A clay lamp, 110 wide, about 150 tall. */
function paintLamp(c, colour, pattern) {
  for (const s of [-1, 0, 1]) draw(c, `M0 -78L${s * 46} -18`, null, '#b98a3a', 3);
  const bowl = 'M-52 -18C-54 30 -26 46 -10 54H10C26 46 54 30 52 -18Z';
  draw(c, bowl, vertical(c, -18, 54, [mix(colour, '#ffffff', 0.3), colour, mix(colour, '#1c0c10', 0.3)]));
  c.save();
  c.clip(new Path2D(bowl));
  if (pattern === 'stripes') for (const x of [-36, -12, 12, 36]) draw(c, `M${x} -20Q${x * 0.8} 20 ${x * 0.3} 56`, null, '#fff6e0', 7);
  if (pattern === 'dots') {
    c.fillStyle = '#fff6e0';
    for (const [x, y] of [[-34, -2], [-11, -2], [11, -2], [34, -2], [-22, 18], [0, 18], [22, 18], [-9, 36], [9, 36]]) {
      c.beginPath();
      c.arc(x, y, 6.5, 0, TAU);
      c.fill();
    }
  }
  if (pattern === 'zigzag') for (const y of [4, 24]) draw(c, `M-56 ${y}L-40 ${y - 13}L-24 ${y}L-8 ${y - 13}L8 ${y}L24 ${y - 13}L40 ${y}L56 ${y - 13}`, null, '#fff6e0', 6);
  if (pattern === 'hearts') for (const x of [-28, 0, 28]) draw(c, `M${x} 24C${x - 20} 8 ${x - 10} -8 ${x} 4C${x + 10} -8 ${x + 20} 8 ${x} 24Z`, '#fff6e0');
  c.restore();
  draw(c, 'M-56 -20H56', null, '#c98f2c', 9);
  draw(c, 'M-12 54H12L6 66H-6Z', '#c98f2c');
  draw(c, 'M0 -52C12 -34 10 -20 0 -20C-10 -20 -12 -34 0 -52Z', '#ffb03a');
  draw(c, 'M0 -40C6 -30 5 -22 0 -22C-5 -22 -6 -30 0 -40Z', '#fff3b0');
}

export class Orders extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = WHO.map(who => new Kid(who, 0.62, ['wave']));
    this.bubu = new Bubu(130);
    /** Every lamp there can be, as pictures. */
    this.lamps = [];
    const colours = hard ? 3 : 4;
    for (let i = 0; i < colours; i++) for (let k = 0; k < (hard ? 3 : 2); k++) this.lamps.push({ colour: COLOURS[i], pattern: PATTERNS[hard ? k : (i + k) % 4] });
    this.round = -1;
    this.sizes = hard ? [3, 4, 5] : [2, 3, 4];
    this.next();
  }

  get room() {
    return { wide: [1300, 720], tall: [880, 1240] };
  }

  /** @private The children of the next round and what they want. */
  next() {
    this.round++;
    const n = this.sizes[this.round];
    // the ones who stand here now are the first in the list, in another order every time
    this.here = shuffle(this.kids.slice()).slice(0, n);
    const picks = shuffle(this.lamps.map((_, i) => i));
    this.want = picks.slice(0, n);
    // on the shelf: what they want and some others
    this.shelf = shuffle(picks.slice(0, this.hard ? 8 : Math.min(8, n + 2 + this.round)));
    this.gone = this.shelf.map(() => false);
    this.turn = 0;
    /** The wishes can be seen. */
    this.looking = true;
    this.peek = this.here.map(() => 0);
    this.flying = null;
    if (this.edge) this.places();
  }

  arrange(tall) {
    this.places();
    this.bubu.size = tall ? 165 : 130;
    this.bubu.put(tall ? 350 : 600, tall ? 225 : 120);
  }

  /** @private */
  places() {
    const { tall } = this;
    const n = this.here.length;
    const two = tall && n > 3;
    const size = tall ? (two ? 0.7 : 0.84) : 0.74;
    this.here.forEach((kid, i) => {
      const row = two ? Math.floor(i / Math.ceil(n / 2)) : 0;
      const per = two ? (row ? n - Math.ceil(n / 2) : Math.ceil(n / 2)) : n;
      const col = two ? i - row * Math.ceil(n / 2) : i;
      const step = tall ? Math.min(290, 760 / per) : Math.min(260, 1080 / per);
      kid.size = size;
      kid.put((col - (per - 1) / 2) * step - (tall ? 0 : 40), tall ? (two ? -170 + row * 380 : 130) : 118);
    });
    const m = this.shelf.length;
    const per = tall ? 4 : 8;
    const step = tall ? 205 : 142;
    this.slots = this.shelf.map((_, i) => {
      const row = Math.floor(i / per);
      const count = Math.min(per, m - row * per);
      return { x: (i % per - (count - 1) / 2) * step, y: tall ? 350 + row * 180 : 262 };
    });
  }

  scenery(c, e) {
    paintRoom(c, e, this.tall ? 235 : 150, { wall: '#e9d3b2' });
    const top = this.tall ? -400 : -170;
    paintWindow(c, this.tall ? 0 : -470, this.tall ? top - 40 : -90, 190, 200);
    if (this.tall) furnish(c, [['bowl', -300, top - 60, 1.3], ['clock', 300, top - 60, 1.4]]);
    else furnish(c, [['bowl', 470, top, 1.2], ['bowl', 600, top, 1.2], ['icon', 535, top + 130, 1.2]]);
    const board = y => {
      draw(c, `M${e.left} ${y}H${e.right}V${y + 22}H${e.left}Z`, vertical(c, y, y + 22, ['#c99b68', '#8a5a34']));
      c.fillStyle = 'rgba(60,30,20,.2)';
      c.fillRect(e.left, y + 22, e.right - e.left, 12);
    };
    if (this.tall) [424, 604].forEach(board);
    else board(336);
  }

  paintings() {
    return this.lamps.map((l, i) => this.picture('lamp' + i, [-64, -84, 128, 156], this.tall ? 1.12 : 0.98, c => paintLamp(c, l.colour, l.pattern)))
      .concat(this.picture('bubble', [-92, -100, 184, 224], 1, c => draw(c, 'M-62 -92H62Q86 -92 86 -66V62Q86 88 62 88H18L0 118L-18 88H-62Q-86 88 -86 62V-66Q-86 -92 -62 -92Z', '#fffdf6', '#e5a72e', 6)));
  }

  start() {
    super.start();
    this.look();
  }

  /** @private The wishes stay as long as the child wants. */
  look() {
    const { ui } = this.game;
    ui.setCounter(`${this.round + 1}/${this.sizes.length}`);
    ui.showNote('Ține minte ce candelă vrea fiecare!');
    this.here.forEach((kid, i) => this.later(0.2 + i * 0.25, () => kid.feel('wave', 1.6)));
    ui.showNext('Am ținut minte!').then(() => {
      if (this.done || !this.looking) return;
      this.looking = false;
      ui.showNote('Dă-i candela copilului care strălucește!');
    });
  }

  press(p) {
    if (this.looking || this.flying) return;
    const i = this.shelf.findIndex((_, n) => !this.gone[n] && Math.abs(p.x - this.slots[n].x) < 74 && Math.abs(p.y - this.slots[n].y) < 92);
    if (i >= 0) {
      const slot = this.slots[i];
      this.flying = { i, x: slot.x, y: slot.y, back: false };
      this.sound('hop');
      return;
    }
    const kid = this.here.find(k => k.hit(p, 0));
    if (kid) {
      this.peek[this.here.indexOf(kid)] = 1.6;
      kid.feel('wave', 1);
      this.sound('giggle', this.kids.indexOf(kid));
    } else if (this.bubu.hit(p)) this.bubu.cheer();
  }

  /** @private The lamp has reached the child. */
  arrived() {
    const { flying } = this;
    const kid = this.here[this.turn];
    if (this.shelf[flying.i] !== this.want[this.turn]) {
      flying.back = true;
      this.sound('oops');
      this.bubu.wonder();
      this.chat(kid.who, 'Nu e a mea. Uite ce voiam!');
      this.peek[this.turn] = 2;
      return;
    }
    this.gone[flying.i] = true;
    this.flying = null;
    this.sound('collect', this.turn + this.round);
    this.burst('glow', kid.x, kid.y - 120, 9, 180);
    kid.cheer(1.6);
    this.chat(kid.who, GLAD[(this.turn + this.round) % GLAD.length]);
    this.turn++;
    if (this.turn < this.here.length) return;
    this.sound('found');
    this.here.forEach((k, i) => this.later(i * 0.1, () => k.cheer(1.6)));
    if (this.round === this.sizes.length - 1) {
      this.win(2.2);
      return;
    }
    this.hold(1.9, () => {
      this.next();
      this.look();
    });
  }

  step(dt) {
    for (let i = 0; i < this.peek.length; i++) this.peek[i] -= dt;
    const f = this.flying;
    if (!f) return;
    const kid = this.here[this.turn];
    const to = f.back ? this.slots[f.i] : { x: kid.x, y: kid.y - 100 };
    f.x = approach(f.x, to.x, 9, dt);
    f.y = approach(f.y, to.y, 9, dt);
    if (Math.hypot(f.x - to.x, f.y - to.y) > 10) return;
    if (f.back) this.flying = null;
    else this.arrived();
  }

  paint(c) {
    const { here } = this;
    if (!this.looking && !this.held && !this.done && here[this.turn]) this.glow(c, here[this.turn].x, here[this.turn].y - 6, 1.15, 0.4);
    here.forEach(kid => kid.draw(c));
    this.bubu.draw(c);
    here.forEach((kid, i) => {
      const has = i < this.turn;
      if (has) this.stamp(c, 'lamp' + this.want[i], kid.x + 78 * kid.size, kid.y - 90 * kid.size, 0.62);
      if (!this.looking && this.peek[i] <= 0) return;
      const y = kid.y - 300 * kid.size - 122;
      this.stamp(c, 'bubble', kid.x, y);
      this.stamp(c, 'lamp' + this.want[i], kid.x, y + 8, this.tall ? 0.9 : 1);
    });
    this.slots.forEach((s, i) => {
      if (this.gone[i] || this.flying && this.flying.i === i) return;
      if (this.looking) return;
      this.stamp(c, 'lamp' + this.shelf[i], s.x, s.y);
    });
    if (this.flying) this.stamp(c, 'lamp' + this.shelf[this.flying.i], this.flying.x, this.flying.y, 1.08);
  }
}
