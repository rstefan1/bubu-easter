/**
 * @file Mission: eggs dyed with plants. A leaf is laid on the egg, the egg
 * goes into a pot: under the leaf it stays white. Nobody knows what colour a
 * pot gives until an egg has been in it. In the harder version the colours
 * are mixed, by dyeing the egg twice.
 */

import { TAU, clamp } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { vertical } from '../art/colour.js';
import { eggPath, shade } from '../art/egg.js';
import { furnish, paintRoom, paintTable } from '../art/regions.js';
import { THINGS, draw } from '../art/things.js';
import { paintBasket } from '../art/village.js';
import { Mission, shuffle } from './mission.js';

/** The plants: the picture and the colour they give. */
const POTS = {
  onion: '#b8502a', nettle: '#6a9c3a', cabbage: '#3f78b8', sunny: '#efbe32', beet: '#c02e62',
};
/** What comes out of two pots. */
const MIXED = { 'cabbage+sunny': '#5f9c3c', 'onion+sunny': '#e8862a', 'beet+cabbage': '#7c4a9c', 'beet+sunny': '#ef7a34' };
const LEAVES = ['clover', 'fern', 'parsley'];
/** The harder eggs, by the pots they need. */
const HARD = [['cabbage'], ['cabbage', 'sunny'], ['beet', 'cabbage'], ['beet', 'sunny'], ['cabbage', 'sunny']];

const colourOf = dips => (dips.length > 1 ? MIXED[dips.slice().sort().join('+')] || '#7a5a48' : dips.length ? POTS[dips[0]] : '#fbf3e6');

/** An egg 140 tall of a colour, with the print of a leaf. */
function paintDyed(c, colour, leaf, laid) {
  c.save();
  eggPath(c, 140);
  c.fillStyle = colour;
  c.fill();
  c.clip();
  if (leaf) {
    c.save();
    c.translate(0, 8);
    c.scale(0.78, 0.78);
    if (!laid) {
      // the print: the shape of the leaf in the white of the egg
      const print = document.createElement('canvas');
      print.width = print.height = 220;
      const pc = print.getContext('2d');
      pc.translate(110, 110);
      pc.scale(2, 2);
      THINGS[leaf](pc);
      pc.globalCompositeOperation = 'source-in';
      pc.fillStyle = '#fdf6e8';
      pc.fillRect(-60, -60, 120, 120);
      c.drawImage(print, -55, -55, 110, 110);
    } else THINGS[leaf](c);
    c.restore();
  }
  shade(c, 140);
  c.restore();
}

/** A pot on the fire; the liquid has a colour once it is known. */
function paintKettle(c, plant, known) {
  c.fillStyle = 'rgba(50,26,20,.3)';
  c.beginPath();
  c.ellipse(0, 74, 84, 14, 0, 0, TAU);
  c.fill();
  draw(c, 'M-80 -30Q-104 -20 -92 6M80 -30Q104 -20 92 6', null, '#4a4250', 9);
  draw(c, 'M-82 -40C-94 30 -74 72 -40 76H40C74 72 94 30 82 -40Z', vertical(c, -40, 76, ['#8a8494', '#5f586c', '#3a3446']));
  c.fillStyle = '#3a3446';
  c.beginPath();
  c.ellipse(0, -42, 84, 22, 0, 0, TAU);
  c.fill();
  c.fillStyle = known ? POTS[plant] : '#a9a2b0';
  c.beginPath();
  c.ellipse(0, -40, 73, 16, 0, 0, TAU);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.3)';
  c.beginPath();
  c.ellipse(-22, -44, 26, 5, 0, 0, TAU);
  c.fill();
  // the plant it is made of, on a label
  c.fillStyle = '#fffaf0';
  c.beginPath();
  c.arc(0, 22, 38, 0, TAU);
  c.fill();
  c.save();
  c.translate(0, 22);
  c.scale(0.62, 0.62);
  THINGS[plant](c);
  c.restore();
}

export class Dye extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = [new Kid('lia', 0.62, ['wave'])];
    this.bubu = new Bubu(130);
    this.plants = hard ? shuffle(['sunny', 'cabbage', 'beet']) : shuffle(['onion', 'nettle', 'cabbage', 'sunny']);
    this.known = this.plants.map(() => false);
    const leaves = shuffle(LEAVES.concat(LEAVES)).slice(0, 5);
    const colours = hard ? HARD : shuffle(this.plants.slice()).concat(this.plants[0]).map(p => [p]);
    /** The eggs to be made. */
    this.models = colours.map((dips, i) => ({ dips, leaf: leaves[i] }));
    this.now = 0;
    this.fresh();
    game.ui.showNote('Alege întâi frunza de pe oul-model!');
  }

  get room() {
    return { wide: [1300, 730], tall: [880, 1240] };
  }

  /** @private A white egg. */
  fresh() {
    this.leaf = '';
    this.dips = [];
    this.move = null;
  }

  arrange(tall) {
    this.model = tall ? { x: -250, y: -400, k: 1.25 } : { x: -480, y: -190, k: 1.15 };
    this.egg = tall ? { x: 60, y: -390, k: 1.6 } : { x: -170, y: -190, k: 1.5 };
    this.leafAt = LEAVES.map((_, i) => (tall ? { x: (i - 1) * 210, y: -150 } : { x: 90 + i * 160, y: -190 }));
    const n = this.plants.length;
    this.pots = this.plants.map((_, i) => (tall ? (n === 4 ? { x: (i % 2 ? 1 : -1) * 190, y: 100 + Math.floor(i / 2) * 220 } : { x: (i - 1) * 270, y: 170 }) : { x: (i - (n - 1) / 2) * 236 + 20, y: 150 }));
    this.basket = tall ? { x: 310, y: -300 } : { x: 560, y: 60 };
    this.kids[0].size = tall ? 0.78 : 0.6;
    this.bubu.size = tall ? 165 : 130;
    this.kids[0].put(tall ? -340 : -570, tall ? 612 : 350);
    this.bubu.put(tall ? 330 : 575, tall ? 610 : 350);
  }

  scenery(c, e) {
    const { tall, model } = this;
    paintRoom(c, e, tall ? 470 : 262, { wall: '#ecdcc0', weave: false });
    // the shelf of the leaves
    const [a, , b] = this.leafAt;
    draw(c, `M${a.x - 96} ${a.y + 72}H${b.x + 96}`, null, '#8a5a34', 18);
    // the stove under the pots
    const rows = tall && this.plants.length === 4 ? [100, 320] : [this.pots[0].y];
    for (const y of rows) paintTable(c, tall ? -420 : -500, tall ? 420 : 500, y + 90, tall ? 60 : 120);
    // the model on a card pinned to the wall
    c.save();
    c.translate(model.x, model.y);
    draw(c, 'M-92 -118H92V118H-92Z', '#fffaf0', '#e5a72e', 7);
    draw(c, 'M-80 -106H80V106H-80Z', null, '#c42b3a', 3);
    c.restore();
    if (!tall) furnish(c, [['onion', 600, -320, 0.9], ['onion', 640, -280, 0.9]]);
    c.save();
    c.translate(this.basket.x, this.basket.y + 60);
    if (tall) c.scale(0.95, 0.95);
    paintBasket(c, 170, 92);
    c.restore();
  }

  paintings() {
    const box = [-58, -76, 116, 152];
    const jobs = [];
    this.models.forEach((m, i) => jobs.push(this.picture('model' + i, box, 1.25, c => paintDyed(c, colourOf(m.dips), m.leaf, false))));
    LEAVES.forEach(leaf => jobs.push(this.picture(leaf, [-54, -54, 108, 108], 1.2, THINGS[leaf])));
    this.plants.forEach((plant, i) => {
      jobs.push(this.picture('pot' + i, [-104, -70, 208, 160], 1.1, c => paintKettle(c, plant, this.hard)));
      if (!this.hard) jobs.push(this.picture('known' + i, [-104, -70, 208, 160], 1.1, c => paintKettle(c, plant, true)));
    });
    jobs.push(() => this.mine());
    return jobs;
  }

  /** @private The egg in the hands, as it is now. */
  mine() {
    const wet = this.dips.length > 0;
    this.picture('mine', [-58, -76, 116, 152], 1.6, c => paintDyed(c, colourOf(this.dips), this.leaf, !wet || (this.hard && !this.same())))();
  }

  /** @private Has the egg been in all the pots it needs? */
  same() {
    return this.dips.slice().sort().join() === this.models[this.now].dips.slice().sort().join();
  }

  start() {
    super.start();
    this.game.ui.setCounter(`0/${this.models.length}`);
  }

  press(p) {
    const { now, models } = this;
    if (this.move) return;
    const l = this.leafAt.findIndex(q => Math.abs(p.x - q.x) < 82 && Math.abs(p.y - q.y) < 88);
    if (l >= 0) {
      const leaf = LEAVES[l];
      if (leaf !== models[now].leaf) {
        this.sound('oops');
        this.chat('lia', 'Uită-te bine: pe model e altă frunză!');
        this.bubu.wonder();
        return;
      }
      if (this.leaf) return;
      this.sound('rustle');
      this.move = { kind: 'leaf', leaf, t: 0, from: this.leafAt[l] };
      return;
    }
    const i = this.pots.findIndex(q => Math.abs(p.x - q.x) < 106 && Math.abs(p.y - q.y) < 100);
    if (i >= 0) {
      if (!this.leaf) {
        this.sound('oops');
        this.chat('lia', 'Întâi lipim frunza pe ou!');
        return;
      }
      if (this.dips.includes(this.plants[i])) {
        this.sound('oops');
        this.chat('lia', 'Aici a stat deja. Încearcă altă oală!');
        return;
      }
      this.sound('hop');
      this.move = { kind: 'dip', pot: i, t: 0 };
      return;
    }
    if (this.bubu.hit(p)) this.bubu.cheer();
    else if (this.kids[0].hit(p)) this.kids[0].cheer(1);
  }

  /** @private The egg comes out of the pot. */
  out(i) {
    const model = this.models[this.now];
    this.dips.push(this.plants[i]);
    const first = !this.known[i];
    this.known[i] = true;
    this.mine();
    if (this.same()) {
      this.sound('collect', this.now);
      this.later(0.5, () => {
        this.burst('star', this.egg.x, this.egg.y, 12, 220);
        this.kids[0].cheer(1.4);
        this.chat('lia', ['Leit cu modelul!', 'Vai, ce frumos!', 'Asta e frunza mea preferată!', 'Știi toate oalele!', 'Gata coșul!'][this.now]);
      });
      return;
    }
    if (model.dips.includes(this.plants[i]) && this.dips.length < model.dips.length) {
      this.chat('lia', 'E bine! Mai trebuie o culoare. Care?');
      return;
    }
    // another colour than wanted: now at least the pot is known
    this.wrong = true;
    this.bubu.wonder();
    this.sound('oops');
    this.chat('lia', this.hard ? 'Altă culoare a ieșit! Luăm un ou nou.' : first ? 'Aha, asta e culoarea oalei! Mai încercăm.' : 'Nu e culoarea din model. Mai încercăm!');
  }

  step(dt) {
    const m = this.move;
    if (!m) return;
    m.t += dt;
    if (m.kind === 'leaf') {
      if (m.t < 0.45) return;
      this.leaf = m.leaf;
      this.move = null;
      this.mine();
      this.sound('hop');
      this.game.ui.showNote(this.hard ? 'Ce culori se amestecă pentru oul-model?' : 'Pune oul în oala potrivită!');
      return;
    }
    if (m.kind === 'dip') {
      if (!m.in && m.t > 0.55) {
        m.in = true;
        this.sound('bubble', m.pot);
        const q = this.pots[m.pot];
        this.burst('drop', q.x, q.y - 40, 9, 210, 0.6, 700);
      }
      if (!m.out && m.t > 1.25) {
        m.out = true;
        this.out(m.pot);
      }
      if (m.t < 1.85) return;
      if (this.same()) this.move = { kind: 'store', t: -0.7 };
      else if (this.wrong) this.move = { kind: 'away', t: -0.9 };
      else this.move = null;
      this.wrong = false;
      return;
    }
    if (m.t < 0.6) return;
    if (m.kind === 'store') {
      this.now++;
      this.game.ui.setCounter(`${this.now}/${this.models.length}`);
      if (this.now === this.models.length) {
        this.move = { kind: 'end', t: -99 };
        this.win(2);
        return;
      }
      this.game.ui.showNote('Ce frunză are oul următor?');
    }
    this.fresh();
    this.mine();
  }

  paint(c) {
    const { models, now, egg, move, basket } = this;
    models.slice(0, now).forEach((_, i) => this.stamp(c, 'model' + i, basket.x + (i - 2) * 33, basket.y - 48 - (i % 2) * 14, 0.5, (i - 2) * 0.12));
    const idle = this.started && !move && !this.done;
    if (now < models.length) {
      this.stamp(c, 'model' + now, this.model.x, this.model.y, this.model.k);
      if (idle && !this.leaf && !now) this.glow(c, this.model.x, this.model.y, 1.25);
    }
    LEAVES.forEach((leaf, i) => this.stamp(c, leaf, this.leafAt[i].x, this.leafAt[i].y + 8, 1.15));
    let { x, y, k } = egg;
    let hidden = -1;
    let sink = 0;
    if (move && move.kind === 'dip') {
      const q = this.pots[move.pot];
      const near = move.t < 0.55 ? move.t / 0.55 : move.t > 1.35 ? 1 - (move.t - 1.35) / 0.5 : 1;
      const u = clamp(near, 0, 1);
      const s = u * u * (3 - 2 * u);
      const up = q.y - 130;
      x += (q.x - x) * s;
      y += (up - y) * s - Math.sin(u * Math.PI) * 30;
      k += (0.95 - k) * s;
      if (move.t > 0.55 && move.t < 1.35) sink = Math.sin((move.t - 0.55) / 0.8 * Math.PI) * 110;
      hidden = move.pot;
    } else if (move && (move.kind === 'store' || move.kind === 'away')) {
      const u = clamp(move.t / 0.6, 0, 1);
      if (move.kind === 'store') {
        x += (basket.x - x) * u;
        y += (basket.y - 50 - y) * u - Math.sin(u * Math.PI) * 90;
        k += (0.5 - k) * u;
      } else y -= u * u * 700;
    }
    if (!this.done && now < models.length) {
      if (hidden >= 0) {
        // behind the edge of the pot while it is inside
        c.save();
        c.beginPath();
        c.rect(this.edge.left, this.edge.top, this.edge.right - this.edge.left, this.pots[hidden].y - 38 - this.edge.top);
        c.clip();
        this.stamp(c, 'mine', x, y + sink, k);
        c.restore();
      } else this.stamp(c, 'mine', x, y, k);
    }
    if (move && move.kind === 'leaf') {
      const u = clamp(move.t / 0.45, 0, 1);
      this.stamp(c, move.leaf, move.from.x + (egg.x - move.from.x) * u, move.from.y + (egg.y - move.from.y) * u - Math.sin(u * Math.PI) * 60, 1.2);
    }
    this.plants.forEach((_, i) => {
      const q = this.pots[i];
      if (hidden === i && sink > 0) {
        this.stamp(c, (this.known[i] && !this.hard ? 'known' : 'pot') + i, q.x, q.y);
        c.save();
        c.beginPath();
        c.rect(q.x - 60, q.y - 210, 120, 172);
        c.clip();
        this.stamp(c, 'mine', x, y + sink, k);
        c.restore();
      } else this.stamp(c, (this.known[i] && !this.hard ? 'known' : 'pot') + i, q.x, q.y);
      // steam
      c.strokeStyle = 'rgba(255,255,255,.5)';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.beginPath();
      for (const s of [-1, 1]) {
        const t = (this.time * 0.5 + i * 0.3 + s * 0.25) % 1;
        const yy = q.y - 62 - t * 44;
        const w = Math.sin(this.time * 2 + i + s) * 8;
        c.moveTo(q.x + s * 26, yy);
        c.quadraticCurveTo(q.x + s * 26 + w, yy - 10, q.x + s * 26, yy - 22 * (1 - t));
      }
      c.stroke();
    });
    this.kids[0].draw(c);
    this.bubu.draw(c);
  }
}
