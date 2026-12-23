/**
 * @file Mission: the carved gate has come apart. Two pieces change places
 * when they are touched one after the other. The harder version has more
 * pieces, and nothing tells which one is already in its place.
 */

import { TAU } from '../core/math.js';
import { rngFor } from '../core/random.js';
import { Bubu, Kid } from '../art/actors.js';
import { vertical } from '../art/colour.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, plant } from '../art/regions.js';
import { draw } from '../art/things.js';
import { sun } from '../art/yard.js';
import { Mission, shuffle } from './mission.js';

const SIDE = 600;
const CARVED = '#ffe2a8';

/** The gate, 600 × 600 from (0, 0). Left and right are not the same. */
function paintCarved(c) {
  c.fillStyle = vertical(c, 0, SIDE, ['#a9d4ea', '#dcecdf', '#a9c87c']);
  c.fillRect(0, 0, SIDE, SIDE);
  c.fillStyle = '#7fae55';
  c.fillRect(0, 548, SIDE, 52);
  const wood = (y0, y1) => vertical(c, y0, y1, ['#b98552', '#8f5f36', '#6b4222']);
  const post = (x, w) => {
    draw(c, `M${x} 150H${x + w}V570H${x}Z`, wood(150, 570), '#4a2c18', 4);
    // the rope that never ends
    for (let y = 172; y < 560; y += 28) draw(c, `M${x + 8} ${y + 20}Q${x + w / 2} ${y + 14} ${x + w - 8} ${y - 6}`, null, CARVED, 6);
    draw(c, `M${x + 5} 156V564M${x + w - 5} 156V564`, null, 'rgba(60,30,14,.5)', 3);
  };
  // the small door on the left, the big one on the right
  draw(c, 'M58 250Q120 206 182 250V566H58Z', wood(230, 566), '#4a2c18', 4);
  draw(c, 'M232 262Q386 172 540 262V566H232Z', wood(220, 566), '#4a2c18', 4);
  for (let x = 272; x < 540; x += 40) draw(c, `M${x} ${250 - 30 * Math.sin((x - 232) / 308 * Math.PI)}V566`, null, 'rgba(50,26,12,.4)', 3);
  for (const x of [98, 140]) draw(c, `M${x} 236V566`, null, 'rgba(50,26,12,.4)', 3);
  // the tree of life
  draw(c, 'M120 548V330M120 500Q88 486 82 452M120 500Q152 486 158 452M120 440Q92 426 86 396M120 440Q148 426 154 396M120 384Q100 372 98 348M120 384Q140 372 142 348', null, CARVED, 7);
  c.fillStyle = CARVED;
  for (const [x, y] of [[82, 446], [158, 446], [86, 390], [154, 390], [98, 342], [142, 342], [120, 318]]) {
    c.beginPath();
    c.arc(x, y, 9, 0, TAU);
    c.fill();
  }
  draw(c, 'M92 556H148', null, CARVED, 7);
  // the sun, the moon, a bird
  c.save();
  c.translate(320, 400);
  sun(c, 78);
  c.restore();
  draw(c, 'M470 290A40 40 0 1 0 500 356A34 34 0 1 1 470 290Z', CARVED);
  draw(c, 'M428 500Q446 462 486 470Q504 452 516 468L530 474L516 482Q512 520 474 522Q444 522 428 500ZM470 522v18M488 520v18', CARVED, CARVED, 3);
  draw(c, 'M456 494Q474 506 494 488', null, '#7a4c26', 4);
  c.fillStyle = CARVED;
  for (let x = 252; x < 540; x += 30) {
    c.beginPath();
    c.arc(x, 552, 6, 0, TAU);
    c.fill();
  }
  post(12, 46);
  post(184, 46);
  post(542, 46);
  // the beam and the roof of shingles
  draw(c, 'M0 128H600V172H0Z', wood(128, 172), '#4a2c18', 4);
  for (let x = 18, i = 0; x < 600; x += 47, i++) {
    if (i % 2) draw(c, `M${x - 16} 150L${x} 136L${x + 16} 150L${x} 164Z`, CARVED);
    else draw(c, `M${x - 12} 162Q${x} 128 ${x + 12} 162`, null, CARVED, 6);
  }
  draw(c, 'M-10 128L46 40H554L610 128Z', vertical(c, 40, 128, ['#7a6250', '#544034']), '#3a281e', 4);
  const rng = rngFor('shingles');
  for (let r = 0; r < 4; r++) for (let x = 6 + (r % 2) * 11; x < 600; x += 22) draw(c, `M${x} ${50 + r * 20}V${68 + r * 20 + rng() * 5}`, null, r % 2 ? 'rgba(255,230,200,.25)' : 'rgba(30,16,10,.4)', 3);
  // the small roof of the pigeons, not in the middle
  draw(c, 'M360 42V20H470V42Z', wood(14, 42), '#4a2c18', 3);
  draw(c, 'M340 22L415 -14L490 22Z', '#5f4a3a', '#3a281e', 3);
  for (const x of [385, 415, 445]) {
    c.fillStyle = '#3a2418';
    c.beginPath();
    c.arc(x, 32, 7, 0, TAU);
    c.fill();
  }
  draw(c, 'M120 40Q128 14 146 20Q152 10 160 18L170 21L160 26Q156 40 140 40Z', '#ffffff', '#8a94a4', 2.5);
}

export class Gate extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.quiet = true;
    this.kids = [new Kid('vasile', 0.66, ['wave'])];
    this.bubu = new Bubu(140);
    this.n = hard ? 4 : 3;
    const all = this.n * this.n;
    /** order[place] = the piece that lies there; none of them where it should be */
    this.order = [];
    for (let i = 0; i < all; i++) this.order.push(i);
    do shuffle(this.order); while (this.order.some((q, i) => q === i));
    this.picked = -1;
    this.moving = null;
    this.moves = 0;
    this.whole = 0;
  }

  get room() {
    return { wide: [1240, 730], tall: [880, 1290] };
  }

  arrange(tall) {
    this.size = tall ? 800 : 640;
    this.board = tall ? { x: -400, y: -200 } : { x: -230, y: -315 };
    this.model = tall ? { x: 190, y: -440, w: 380 } : { x: -440, y: -170, w: 290 };
    this.cell = this.size / this.n;
    this.kids[0].size = tall ? 0.9 : 0.66;
    this.bubu.size = tall ? 180 : 140;
    this.kids[0].put(tall ? -310 : -500, tall ? -250 : 340);
    this.bubu.put(tall ? -120 : -350, tall ? -240 : 348);
  }

  scenery(c, e) {
    const { board, size, model, tall } = this;
    paintLand(c, e, { region: 'maramures', horizon: tall ? -470 : -120, light: LIGHTS.cloudy || LIGHTS.day, flowers: 0.8 });
    if (!tall) {
      c.save();
      c.translate(570, 10);
      c.scale(0.9, 0.9);
      paintHome(c, 'maramures', 'g');
      c.restore();
    }
    plant(c, 'maramures', e.left + 60, tall ? -330 : 60, 260, 'ga');
    plant(c, 'maramures', e.right - 40, tall ? -420 : 120, 240, 'gb');
    // the planks on which the pieces lie
    draw(c, `M${board.x - 18} ${board.y - 18}H${board.x + size + 18}V${board.y + size + 18}H${board.x - 18}Z`, '#6e4526', '#4a2c18', 5);
    c.fillStyle = '#54341c';
    c.fillRect(board.x, board.y, size, size);
    // the drawing of the grandfather
    const w = model.w;
    c.save();
    c.translate(model.x, model.y);
    c.rotate(tall ? 0 : -0.03);
    draw(c, `M${-w / 2 - 16} ${-w / 2 - 16}H${w / 2 + 16}V${w / 2 + 16}H${-w / 2 - 16}Z`, '#fffaf0', '#d0b48a', 4);
    c.save();
    c.beginPath();
    c.rect(-w / 2, -w / 2, w, w);
    c.clip();
    c.translate(-w / 2, -w / 2);
    c.scale(w / SIDE, w / SIDE);
    paintCarved(c);
    c.restore();
    c.fillStyle = '#c42b3a';
    c.beginPath();
    c.arc(0, -w / 2 - 6, 9, 0, TAU);
    c.fill();
    c.restore();
  }

  paintings() {
    const { size } = this;
    return [this.picture('gate', [0, 0, size, size], 1, c => {
      c.beginPath();
      c.rect(0, 0, size, size);
      c.clip();
      c.scale(size / SIDE, size / SIDE);
      paintCarved(c);
    })];
  }

  start() {
    super.start();
    this.count();
  }

  /** @private */
  count() {
    const good = this.order.filter((q, i) => q === i).length;
    this.game.ui.setCounter(this.hard ? '' : `${good}/${this.order.length}`);
    return good;
  }

  /** @private The place under the finger, or -1. */
  under(p) {
    const x = Math.floor((p.x - this.board.x) / this.cell);
    const y = Math.floor((p.y - this.board.y) / this.cell);
    return x >= 0 && y >= 0 && x < this.n && y < this.n ? y * this.n + x : -1;
  }

  /** @private In the easy version a piece in its place stays there. */
  fixed(i) {
    return !this.hard && this.order[i] === i;
  }

  press(p) {
    if (this.moving) return;
    if (this.bubu.hit(p, 0)) this.bubu.cheer();
    if (this.kids[0].hit(p, 0)) this.kids[0].feel('wave', 1.2);
    const i = this.under(p);
    if (i < 0 || this.fixed(i)) return;
    if (this.picked >= 0 && this.picked !== i) {
      this.swap(this.picked, i);
      return;
    }
    this.fresh = this.picked !== i;
    this.picked = i;
    this.sound('hop');
  }

  release(p) {
    if (this.moving || this.picked < 0) return;
    const i = this.under(p);
    if (i >= 0 && i !== this.picked && !this.fixed(i)) this.swap(this.picked, i);
    else if (i === this.picked && !this.fresh) this.picked = -1;
  }

  /** @private */
  swap(a, b) {
    this.moving = { a, b, t: 0 };
    this.picked = -1;
    this.moves++;
    this.sound('rustle');
  }

  /** @private */
  landed() {
    const { a, b } = this.moving;
    [this.order[a], this.order[b]] = [this.order[b], this.order[a]];
    this.moving = null;
    this.sound('knock');
    const good = this.count();
    if (!this.hard) {
      for (const i of [a, b]) {
        if (this.order[i] !== i) continue;
        this.burst('star', this.board.x + (i % this.n + 0.5) * this.cell, this.board.y + (Math.floor(i / this.n) + 0.5) * this.cell, 8, 170);
        this.later(0.1, () => this.sound('collect', good));
      }
    }
    if (good === this.order.length) {
      this.held = true;
      this.sound('found');
      this.whole = 0.01;
      this.win(2.8);
    }
  }

  step(dt) {
    if (this.whole) this.whole = Math.min(1, this.whole + dt * 1.6);
    if (this.moving && (this.moving.t += dt * 3.4) >= 1) this.landed();
  }

  /** @private */
  piece(c, i, x, y, k = 1) {
    const s = this.pictures.gate;
    if (!s) return;
    const { cell, n } = this;
    const px = s.canvas.width / n;
    const gap = 3 * (1 - this.whole);
    const w = cell * k - gap * 2;
    c.drawImage(s.canvas, i % n * px, Math.floor(i / n) * px, px, px, x + (cell - w) / 2, y + (cell - w) / 2, w, w);
  }

  paint(c) {
    const { board, cell, n, moving } = this;
    const at = i => ({ x: board.x + i % n * cell, y: board.y + Math.floor(i / n) * cell });
    this.order.forEach((q, i) => {
      if (moving && (moving.a === i || moving.b === i) || this.picked === i) return;
      const { x, y } = at(i);
      this.piece(c, q, x, y);
      if (!this.whole && !this.fixed(i)) {
        // the loose pieces have a dark edge
        c.strokeStyle = 'rgba(40,20,10,.55)';
        c.lineWidth = 5;
        c.strokeRect(x + 5, y + 5, cell - 10, cell - 10);
      }
    });
    if (this.picked >= 0) {
      const { x, y } = at(this.picked);
      this.piece(c, this.order[this.picked], x, y, 0.94 + Math.sin(this.time * 7) * 0.015);
      c.strokeStyle = '#ffd23f';
      c.lineWidth = 9;
      c.strokeRect(x + 7, y + 7, cell - 14, cell - 14);
    }
    if (moving) {
      const u = moving.t * moving.t * (3 - 2 * moving.t);
      const a = at(moving.a);
      const b = at(moving.b);
      const k = 1 - Math.sin(u * Math.PI) * 0.12;
      this.piece(c, this.order[moving.b], b.x + (a.x - b.x) * u, b.y + (a.y - b.y) * u, k);
      this.piece(c, this.order[moving.a], a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, k);
    }
    if (this.started && !this.moves && this.picked < 0 && !this.done) {
      const i = this.order.findIndex((q, place) => q !== place);
      const { x, y } = at(i);
      this.glow(c, x + cell / 2, y + cell / 2, cell / 170);
    }
    this.kids[0].draw(c);
    this.bubu.draw(c);
  }
}
