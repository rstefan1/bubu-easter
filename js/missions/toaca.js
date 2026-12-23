/**
 * @file Mission: the wooden toacă. Florica strikes it, the child strikes the
 * same places in the same order. Two sounds, and three in the harder version.
 */

import { approach } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { vertical } from '../art/colour.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, paintParish, plant } from '../art/regions.js';
import { draw } from '../art/things.js';
import { paintHammer } from '../art/yard.js';
import { Mission } from './mission.js';

/** Where to strike, and the beats after which the next stroke comes. */
const EASY = [
  [[0, 1, 0], [1, 1, 1]],
  [[0, 0, 1, 1], [0.5, 1, 0.5, 1]],
  [[0, 1, 1, 0, 1], [1, 0.5, 0.5, 1, 1]],
  [[1, 0, 0, 1, 0, 0], [1, 0.5, 0.5, 1, 0.5, 0.5]],
];
const HARD = [
  [[0, 1, 2, 1], [1, 1, 1, 1]],
  [[2, 2, 0, 1, 0], [0.5, 0.5, 1, 1, 1]],
  [[0, 2, 1, 1, 2, 0], [1, 1, 0.5, 0.5, 1, 1]],
  [[1, 0, 2, 2, 1, 0, 2], [1, 0.5, 0.5, 1, 0.5, 0.5, 1]],
];
const BEAT = 0.62;
const LINES = ['Întocmai!', 'Ce frumos sună!', 'Te aude tot satul!', 'Mai bine nici eu nu băteam!'];
const TINTS = ['#c42b3a', '#2f77b8', '#4f8a3f'];

export class Toaca extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = [new Kid('florica', 0.8, ['wave']), new Kid('lia', 0.6), new Kid('traian', 0.6)];
    this.bubu = new Bubu(140);
    this.songs = hard ? HARD : EASY;
    this.round = 0;
    this.at = 0;
    this.listening = true;
    this.misses = 0;
    /** How bright each place is. */
    this.light = [0, 0, 0];
    this.swing = 0;
    this.hammer = { x: 0, y: 0, blow: 0 };
  }

  get room() {
    return { wide: [1240, 700], tall: [880, 1200] };
  }

  arrange(tall) {
    // a wide board, hung between two posts
    this.board = tall ? { x: 0, y: -40, w: 760, h: 124 } : { x: 60, y: -40, w: 760, h: 116 };
    const n = this.hard ? 3 : 2;
    this.spots = [];
    for (let i = 0; i < n; i++) this.spots.push({ x: this.board.x + (i - (n - 1) / 2) * this.board.w / (n + 0.15), y: this.board.y });
    const [florica, lia, traian] = this.kids;
    florica.size = tall ? 1 : 0.8;
    lia.size = traian.size = tall ? 0.74 : 0.6;
    florica.put(tall ? -290 : -480, tall ? 480 : 250);
    lia.put(tall ? 60 : 540, tall ? 530 : 230);
    traian.put(tall ? 260 : 380, tall ? 500 : 300);
    this.bubu.size = tall ? 190 : 150;
    this.bubu.put(tall ? -80 : -120, tall ? 560 : 310);
    if (!this.started) Object.assign(this.hammer, { x: this.board.x, y: this.board.y + 210 });
  }

  scenery(c, e) {
    const { board, tall } = this;
    const horizon = board.y + (tall ? 60 : 30);
    paintLand(c, e, { region: 'crisana', horizon, light: LIGHTS.day, sunX: 0.16, sunY: 0.3, far: true });
    c.save();
    c.translate(tall ? -170 : -440, horizon + 60);
    c.scale(tall ? 1.05 : 0.9, tall ? 1.05 : 0.9);
    paintParish(c, 'crisana');
    c.restore();
    c.save();
    c.translate(tall ? 310 : 530, horizon + 60);
    c.scale(0.9, 0.9);
    paintHome(c, 'crisana', 't');
    c.restore();
    plant(c, 'crisana', tall ? 120 : 250, horizon + 40, 230, 't1');
    const { x, y, w, h } = board;
    c.fillStyle = 'rgba(40,60,40,.25)';
    c.beginPath();
    c.ellipse(x, y + 230, w * 0.56, 22, 0, 0, 7);
    c.fill();
    for (const s of [-1, 1]) {
      draw(c, `M${x + s * (w / 2 + 34)} ${y + 230}V${y - 178}M${x + s * (w / 2 + 34)} ${y + 120}L${x + s * (w / 2 + 6)} ${y + 232}`, null, '#5f3a20', 30);
      draw(c, `M${x + s * (w / 2 + 34)} ${y + 226}V${y - 176}`, null, '#8f6340', 20);
    }
    draw(c, `M${x - w / 2 - 56} ${y - 170}H${x + w / 2 + 56}`, null, '#5f3a20', 34);
    draw(c, `M${x - w / 2 - 54} ${y - 173}H${x + w / 2 + 54}`, null, '#a8784a', 22);
    this.h = h;
  }

  paintings() {
    const { w, h } = this.board;
    const n = this.spots.length;
    return [
      this.picture('board', [-w / 2 - 10, -h / 2 - 90, w + 20, h + 110], 1, c => {
        for (const s of [-1, 1]) draw(c, `M${s * w * 0.4} ${-h / 2 - 80}V${-h / 2 + 24}`, null, '#e2c48c', 9);
        const b = `M${-w / 2 + 8} ${-h / 2}Q${-w / 2 - 6} 0 ${-w / 2 + 8} ${h / 2}Q${-w * 0.2} ${h / 2 + 6} 0 ${h / 2 - 16}Q${w * 0.2} ${h / 2 + 6} ${w / 2 - 8} ${h / 2}Q${w / 2 + 6} 0 ${w / 2 - 8} ${-h / 2}Q${w * 0.2} ${-h / 2 - 6} 0 ${-h / 2 + 16}Q${-w * 0.2} ${-h / 2 - 6} ${-w / 2 + 8} ${-h / 2}Z`;
        draw(c, b, vertical(c, -h / 2, h / 2, ['#ecc489', '#c8935a', '#94602f']), '#6e4526', 6);
        c.save();
        c.clip(new Path2D(b));
        for (let i = 0; i < 9; i++) draw(c, `M${-w / 2 + 20 + (i * 97) % 200} ${-h / 2 + 14 + i * 12}q${w * 0.3} ${i % 2 ? 10 : -10} ${w * 0.62} 0`, null, 'rgba(110,66,30,.28)', 3);
        c.restore();
        for (let i = 0; i < n; i++) {
          const x = this.spots[i].x - this.board.x;
          c.fillStyle = 'rgba(255,246,224,.5)';
          c.beginPath();
          c.arc(x, 0, 46, 0, 7);
          c.fill();
          c.strokeStyle = TINTS[i];
          c.lineWidth = 7;
          c.stroke();
          // bigger flowers for the deep sound
          for (let k = 0; k < 6; k++) {
            c.fillStyle = TINTS[i];
            c.beginPath();
            c.ellipse(x + Math.cos(k * 1.047) * 17, Math.sin(k * 1.047) * 17, 13, 8, k * 1.047, 0, 7);
            c.fill();
          }
          c.fillStyle = '#ffd34d';
          c.beginPath();
          c.arc(x, 0, 9, 0, 7);
          c.fill();
        }
      }),
      this.picture('hammer', [-32, -32, 78, 88], 2, paintHammer),
    ];
  }

  start() {
    super.start();
    this.play(0.5);
  }

  /** @private Florica shows how it goes. */
  play(wait) {
    const [where, beats] = this.songs[this.round];
    this.listening = true;
    this.at = 0;
    this.game.ui.setCounter(`${this.round + 1}/${this.songs.length}`);
    this.game.ui.showNote('Ascultă și privește!');
    const beat = this.misses > 1 ? BEAT * 1.35 : BEAT;
    let t = wait;
    where.forEach((spot, i) => {
      this.later(t, () => {
        this.strike(spot);
        this.kids[0].feel('wave', 0.3);
      });
      t += beats[i] * beat;
    });
    this.later(t + 0.15, () => {
      this.listening = false;
      this.game.ui.showNote('Acum bate și tu la fel!');
    });
  }

  /** @private */
  strike(i) {
    const s = this.spots[i];
    this.sound('toaca', this.hard ? i : i * 2);
    this.light[i] = 1;
    this.swing = 1;
    Object.assign(this.hammer, { x: s.x, y: s.y, blow: 1 });
    this.burst('glow', s.x, s.y, 5, 170, 0.6);
  }

  press(p) {
    if (this.listening) return;
    if (this.kids[0].hit(p, 0) || this.bubu.hit(p, 0)) {
      this.play(0.4);
      return;
    }
    const { board } = this;
    if (Math.abs(p.y - board.y) > board.h || Math.abs(p.x - board.x) > board.w / 2 + 20) return;
    let i = 0;
    this.spots.forEach((s, n) => { if (Math.abs(p.x - s.x) < Math.abs(p.x - this.spots[i].x)) i = n; });
    this.strike(i);
    const [where] = this.songs[this.round];
    if (where[this.at] !== i) {
      this.misses++;
      this.listening = true;
      this.bubu.wonder();
      this.later(0.35, () => this.sound('oops'));
      this.chat('florica', this.misses > 1 ? 'Mai bat o dată, mai rar!' : 'Aproape! Mai ascultă o dată!');
      this.play(1.7);
      return;
    }
    this.at++;
    if (this.at < where.length) return;
    this.listening = true;
    this.misses = 0;
    this.kids[0].cheer(1.6);
    this.kids[1].cheer(1.4);
    this.kids[2].cheer(1.4);
    this.bubu.cheer();
    this.later(0.4, () => this.sound('collect', this.round * 2));
    this.chat('florica', LINES[this.round]);
    this.round++;
    if (this.round === this.songs.length) this.win(2.2);
    else this.later(2, () => this.play(0.3));
  }

  step(dt) {
    for (let i = 0; i < 3; i++) this.light[i] = approach(this.light[i], 0, 5, dt);
    this.swing = approach(this.swing, 0, 2.4, dt);
    this.hammer.blow = approach(this.hammer.blow, 0, 6, dt);
  }

  paint(c) {
    const { board, hammer } = this;
    const turn = Math.sin(this.time * 13) * this.swing * 0.012;
    this.stamp(c, 'board', board.x, board.y, 1, turn);
    this.spots.forEach((s, i) => {
      if (this.light[i] < 0.03) return;
      c.globalAlpha = this.light[i];
      this.stamp(c, 'glow', s.x, s.y, 1.15);
      c.globalAlpha = 1;
    });
    // the strokes already given, as beads under the board
    if (this.started && !this.done && this.round < this.songs.length) {
      const [where] = this.songs[this.round];
      where.forEach((_, i) => {
        c.fillStyle = i < this.at ? '#7fb24a' : 'rgba(255,250,240,.85)';
        c.strokeStyle = '#7a4c26';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(board.x + (i - (where.length - 1) / 2) * 44, board.y - 128, 13, 0, 7);
        c.fill();
        c.stroke();
      });
    }
    if (hammer.blow > 0.02) this.stamp(c, 'hammer', hammer.x + 44, hammer.y + 16, 1.7, (1 - hammer.blow) * 0.9);
    for (const kid of [this.kids[1], this.kids[2], this.kids[0]]) kid.draw(c);
    this.bubu.draw(c);
  }
}
