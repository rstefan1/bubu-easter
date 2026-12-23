/**
 * @file Mission: the way to the wooden church. A stick carved by the
 * grandfather tells which sign to follow at every fork of the path. In the
 * harder version the stick is seen only for a while.
 */

import { TAU, clamp } from '../core/math.js';
import { rngFor } from '../core/random.js';
import { Bubu, Kid } from '../art/actors.js';
import { vertical } from '../art/colour.js';
import { LIGHTS, paintTuft } from '../art/nature.js';
import { paintLand, paintParish, plant } from '../art/regions.js';
import { THINGS, draw } from '../art/things.js';
import { Mission, shuffle } from './mission.js';

const SIGNS = ['sun', 'fir', 'star', 'moon', 'bird', 'heart', 'blossom'];
const RIGHT = ['Pe aici.', 'Așa e pe băț.', 'Mergem bine.', 'Se vede clopotnița.', 'Încă puțin.'];
const WRONG = ['Aici se înfundă. Ne întoarcem.', 'Tufe de mure. Nu pe aici.', 'Aici e doar un izvor. Înapoi.'];

export class Trail extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.quiet = true;
    this.kids = [new Kid('ionut', 0.7, ['wave', 'stepA', 'stepB'])];
    this.bubu = new Bubu(150);
    // one after the other never the same
    const deck = shuffle(SIGNS.slice());
    this.sticks = hard ? [deck.slice(0, 4), shuffle(SIGNS.slice()).slice(0, 6)] : [deck.slice(0, 6)];
    this.stick = 0;
    this.fork = 0;
    this.veil = 0;
    this.seen = 0;
    this.going = null;
    this.wrongs = 0;
    this.choose();
  }

  get room() {
    return { wide: [1240, 720], tall: [880, 1240] };
  }

  /** @private The signs of this fork. */
  choose() {
    const right = this.sticks[this.stick][this.fork];
    if (!right) {
      this.options = [];
      return;
    }
    // one of the wrong ones comes later on the stick
    const others = shuffle(SIGNS.filter(s => s !== right));
    const later = this.sticks[this.stick].slice(this.fork + 1);
    if (later.length) others.unshift(later[Math.floor(Math.random() * later.length)]);
    const wrong = others.filter((s, i) => others.indexOf(s) === i).slice(0, 2);
    this.options = shuffle([right].concat(wrong));
  }

  arrange(tall) {
    this.posts = (tall ? [[-285, -60], [0, -150], [285, -60]] : [[-400, 40], [0, -40], [400, 40]]).map(([x, y]) => ({ x, y }));
    this.home = tall ? { x: -70, y: 470 } : { x: -70, y: 320 };
    this.kids[0].size = tall ? 0.95 : 0.8;
    this.bubu.size = tall ? 190 : 150;
    this.bar = tall ? { x: 0, y: -500, step: 116 } : { x: 0, y: -290, step: 112 };
    if (!this.going) this.stand();
  }

  /** @private */
  stand() {
    this.kids[0].put(this.home.x, this.home.y);
    this.bubu.put(this.home.x + (this.tall ? 170 : 150), this.home.y + 10);
  }

  scenery(c, e) {
    const { tall, fork, stick } = this;
    const horizon = tall ? -190 : -90;
    const last = !this.options.length;
    paintLand(c, e, { region: 'maramures', horizon, light: LIGHTS.cloudy || LIGHTS.day, flowers: 0.7 });
    const all = this.sticks.reduce((n, s) => n + s.length, 0);
    const gone = fork + (stick ? this.sticks[0].length : 0);
    // the church is nearer and nearer
    const near = last ? (tall ? 1.5 : 1.1) : 0.24 + 0.5 * gone / all;
    c.save();
    c.translate(last ? (tall ? 60 : 160) : tall ? 120 : 210, last ? horizon + 160 : horizon + 10 + near * 20);
    c.scale(near, near);
    paintParish(c, 'maramures');
    c.restore();
    const rng = rngFor('trail' + stick + fork);
    const { home } = this;
    const paths = last ? [{ x: tall ? 60 : 160, y: horizon + 160 }] : this.posts;
    for (const [w, colour] of [[1.14, '#b39a6c'], [1, '#d9c294']]) {
      for (const p of paths) {
        const dx = p.x * 1.18;
        const y = last ? p.y : p.y + 20;
        draw(c, `M${home.x + 70 - 150 * w} ${e.bottom + 10}C${home.x + 70 - 110 * w} ${home.y - 90} ${dx - 60 * w} ${y + 170} ${dx - 26 * w} ${y}H${dx + 26 * w}C${dx + 74 * w} ${y + 170} ${home.x + 70 + 110 * w} ${home.y - 90} ${home.x + 70 + 150 * w} ${e.bottom + 10}Z`, colour);
      }
    }
    // the forest: firs of every size, not on the paths
    const trees = [];
    for (let i = 0; i < 60; i++) {
      const u = rng();
      const y = horizon + 12 + u * u * (e.bottom - horizon) * 0.62;
      const x = e.left - 40 + rng() * (e.right - e.left + 80);
      const free = last ? Math.abs(x - paths[0].x) > 260 + (y - horizon) * 0.3 : paths.every(p => Math.abs(x - p.x * 1.18) > 96 + (y - p.y) * 0.22) && Math.abs(x - home.x - 70) > 80 + (y - horizon) * 0.9;
      if (free && trees.every(t => Math.abs(t.x - x) > 50 || Math.abs(t.y - y) > 40)) trees.push({ x, y, k: 0.55 + 0.9 * (y - horizon) / (e.bottom - horizon) });
    }
    trees.sort((a, b) => a.y - b.y).forEach((t, i) => plant(c, i % 5 ? 'maramures' : 'crisana', t.x, t.y, 230 * t.k * (0.8 + rng() * 0.5), 'f' + i + fork));
    for (let i = 0; i < 26; i++) paintTuft(c, e.left + rng() * (e.right - e.left), horizon + 120 + rng() * (e.bottom - horizon - 120), 16 + rng() * 14, '#5f8a4a');
    if (last) return;
    this.posts.forEach((p, i) => {
      c.fillStyle = 'rgba(40,50,30,.3)';
      c.beginPath();
      c.ellipse(p.x, p.y + 104, 44, 9, 0, 0, TAU);
      c.fill();
      draw(c, `M${p.x - 11} ${p.y + 104}V${p.y}H${p.x + 11}V${p.y + 104}Z`, vertical(c, p.y, p.y + 104, ['#a8784a', '#6e4526']));
      draw(c, `M${p.x - 78} ${p.y - 78}L${p.x} ${p.y - 104}L${p.x + 78} ${p.y - 78}V${p.y + 62}Q${p.x} ${p.y + 76} ${p.x - 78} ${p.y + 62}Z`, vertical(c, p.y - 104, p.y + 76, ['#e2bb84', '#c0905a']), '#6e4526', 6);
      c.fillStyle = '#fff6e0';
      c.beginPath();
      c.arc(p.x, p.y - 10, 63, 0, TAU);
      c.fill();
      c.save();
      c.translate(p.x, p.y - 10);
      THINGS[this.options[i]](c);
      c.restore();
    });
  }

  paintings() {
    const n = Math.max(...this.sticks.map(s => s.length));
    const w = n * this.bar.step + 60;
    return [
      this.picture('stick', [-w / 2 - 10, -66, w + 20, 132], 1, c => {
        draw(c, `M${-w / 2} -46Q${-w / 2 - 12} 0 ${-w / 2} 46Q0 58 ${w / 2 - 30} 48L${w / 2} 0L${w / 2 - 30} -48Q0 -40 ${-w / 2} -46Z`, vertical(c, -50, 54, ['#efcf9c', '#d0a066', '#9a6a3c']), '#6e4526', 5);
        draw(c, `M${-w / 2 + 14} -36v74M${-w / 2 + 24} -36v74`, null, 'rgba(110,66,30,.6)', 4);
      }),
      ...SIGNS.map(s => this.picture('sign-' + s, [-52, -52, 104, 104], 1, c => {
        c.fillStyle = '#fff6e0';
        c.beginPath();
        c.arc(0, 0, 52, 0, TAU);
        c.fill();
        c.scale(0.84, 0.84);
        THINGS[s](c);
      })),
    ];
  }

  start() {
    super.start();
    this.show(true);
  }

  /** @private The stick is looked at. */
  show(first) {
    const { ui } = this.game;
    this.count();
    if (!this.hard) {
      ui.showNote('Atinge semnul care urmează pe băț!');
      return;
    }
    this.seen = this.sticks[this.stick].length * (first ? 1.5 : 0.9) + 1;
    ui.showNote('Ține minte semnele, în ordine!');
  }

  /** @private */
  count() {
    this.game.ui.setCounter(`${this.fork}/${this.sticks[this.stick].length}`);
  }

  press(p) {
    if (this.going || this.veil) return;
    if (this.kids[0].hit(p, 0)) {
      if (this.hard) this.show(false);
      else this.kids[0].feel('wave', 1);
      return;
    }
    if (this.bubu.hit(p, 0)) {
      this.bubu.cheer();
      return;
    }
    if (this.seen > 0 && this.hard) {
      // whoever is ready may go on
      this.seen = 0;
      this.game.ui.showNote('Pe unde o luăm?');
      return;
    }
    const i = this.posts.findIndex(q => Math.abs(p.x - q.x) < 120 && Math.abs(p.y - q.y) < 140);
    if (i < 0 || !this.options.length) return;
    const right = this.options[i] === this.sticks[this.stick][this.fork];
    const post = this.posts[i];
    this.sound('rustle');
    this.held = true;
    const to = { x: post.x * 1.1 + (post.x < 0 ? 60 : -60), y: post.y + 170 };
    this.kids[0].goTo(to.x - 40, to.y);
    this.bubu.goTo(to.x + 70, to.y + 16);
    this.going = { right, t: 0 };
    this.later(0.95, () => (right ? this.on() : this.back()));
  }

  /** @private */
  on() {
    this.sound('collect', this.fork);
    this.chat('ionut', RIGHT[Math.min(this.fork, RIGHT.length - 1)]);
    this.veiled(() => {
      this.fork++;
      this.count();
      if (this.fork === this.sticks[this.stick].length && this.stick + 1 < this.sticks.length) {
        this.stick++;
        this.fork = 0;
        this.second = true;
      }
      this.choose();
    }, () => {
      if (!this.options.length) {
        this.chat('ionut', 'Am ajuns.');
        this.sound('toaca', 1);
        this.win(3);
        return;
      }
      if (this.second) {
        this.second = false;
        this.chat('ionut', 'Mai am un băț. Pe ăsta sunt mai multe semne.');
        this.held = true;
        this.later(1.9, () => {
          this.held = false;
          this.show(true);
        });
      }
    });
  }

  /** @private */
  back() {
    this.sound('oops');
    this.bubu.wonder();
    this.chat('ionut', WRONG[this.wrongs++ % WRONG.length]);
    this.kids[0].goTo(this.home.x, this.home.y);
    this.bubu.goTo(this.home.x + (this.tall ? 170 : 150), this.home.y + 10);
    this.later(1.3, () => {
      this.going = null;
      this.held = false;
      if (this.hard && this.wrongs % 2 === 0) this.show(false);
    });
  }

  /** @private The next piece of the forest, behind a white mist. */
  veiled(change, then) {
    this.veil = 0.01;
    this.fade = 1;
    this.later(0.5, () => {
      change();
      this.game.stage.paintBack(c => this.paintBack(c));
      this.stand();
      this.fade = -1;
    });
    this.later(1, () => {
      this.fade = 0;
      this.veil = 0;
      this.going = null;
      this.held = false;
      then();
    });
  }

  step(dt) {
    if (this.fade) this.veil = clamp(this.veil + this.fade * dt * 2.3, 0.001, 1);
    if (this.seen > 0 && this.hard) {
      this.seen -= dt;
      if (this.seen <= 0) this.game.ui.showNote('Pe unde o luăm? Dacă ai uitat, atinge-l pe Ionuț.');
    }
  }

  paint(c) {
    const { bar, fork } = this;
    const signs = this.sticks[this.stick];
    if (this.started && this.options.length && (!this.hard || this.seen > 0)) {
      const k = Math.min(1, (this.edge.right - this.edge.left - 20) / (signs.length * bar.step + 60));
      const w = Math.max(...this.sticks.map(s => s.length));
      this.stamp(c, 'stick', bar.x, bar.y, k * signs.length / w, 0, k);
      signs.forEach((s, i) => {
        const x = bar.x + ((i - (signs.length - 1) / 2) * bar.step - 8) * k;
        if (!this.hard && i === fork) this.glow(c, x, bar.y, 0.62 * k);
        if (!this.hard && i < fork) c.globalAlpha = 0.35;
        this.stamp(c, 'sign-' + s, x, bar.y, 0.76 * k);
        c.globalAlpha = 1;
      });
    }
    this.kids[0].draw(c);
    this.bubu.draw(c);
    if (this.veil) {
      const e = this.edge;
      c.globalAlpha = this.veil;
      c.fillStyle = '#eef2ea';
      c.fillRect(e.left, e.top, e.right - e.left, e.bottom - e.top);
      c.globalAlpha = 1;
    }
  }
}
