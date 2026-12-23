/**
 * @file Mission: the morning water with a red egg and a coin. The petals are
 * pushed aside with a finger, and what lies under them is taken out. In the
 * harder version the petals drift back.
 */

import { TAU, approach, clamp } from '../core/math.js';
import { rngFor } from '../core/random.js';
import { Bubu, Kid } from '../art/actors.js';
import { ball } from '../art/colour.js';
import { paintBlossom } from '../art/kids.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, plant } from '../art/regions.js';
import { THINGS, draw } from '../art/things.js';
import { Mission } from './mission.js';

/** What lies in the water, round after round. */
const EASY = [['egg', 'whiteEgg', 'coin'], ['coin', 'egg', 'whiteEgg', 'basil']];
const HARD = [['egg', 'whiteEgg', 'coin', 'basil'], ['coin', 'spoon', 'egg', 'whiteEgg', 'basil', 'heart']];
const PETALS = ['#ffffff', '#ffd3e0', '#ffb8cc', '#fff0b8', '#f4a6bd'];
/** How far from the finger the petals are pushed. */
const REACH = 104;

export class Basin extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = [new Kid('mariuca', 0.66, ['wave']), new Kid('costache', 0.6)];
    this.bubu = new Bubu(140);
    this.rounds = hard ? HARD : EASY;
    this.round = 0;
    this.things = [];
    this.petals = [];
    this.wet = 0;
    this.ripples = [];
    this.last = 0;
    game.ui.showNote('Dă petalele la o parte și atinge ce găsești!');
  }

  get room() {
    return { wide: [1240, 700], tall: [880, 1230] };
  }

  arrange(tall) {
    const old = this.tub;
    // looked at from above
    this.tub = tall ? { x: 0, y: 60, rx: 400, ry: 380 } : { x: 60, y: 40, rx: 400, ry: 290 };
    this.list = tall ? { x: 0, y: -470, dx: 118, dy: 0 } : { x: 555, y: 0, dx: 0, dy: 104 };
    this.kids[0].size = tall ? 0.86 : 0.78;
    this.kids[1].size = tall ? 0.8 : 0.7;
    this.bubu.size = tall ? 180 : 150;
    this.kids[0].put(tall ? -320 : -500, tall ? 600 : 130);
    this.kids[1].put(tall ? 330 : -400, tall ? 600 : 320);
    this.bubu.put(tall ? 0 : -540, tall ? 620 : 335);
    if (!old) this.fill();
    else {
      // the screen was turned: everything keeps its place in the water
      const move = q => {
        q.x = this.tub.x + (q.x - old.x) / old.rx * this.tub.rx;
        q.y = this.tub.y + (q.y - old.y) / old.ry * this.tub.ry;
      };
      this.things.forEach(move);
      this.petals.forEach(q => {
        move(q);
        q.hx = q.x;
        q.hy = q.y;
      });
    }
  }

  /** @private Things on the bottom, petals over them. */
  fill() {
    const { x, y, rx, ry } = this.tub;
    const names = this.rounds[this.round];
    const turn = Math.random() * TAU;
    this.things = names.map((name, i) => {
      const a = turn + i / names.length * TAU;
      const r = 0.36 + Math.random() * 0.28;
      return { name, x: x + Math.cos(a) * rx * r, y: y + Math.sin(a) * ry * r, turn: Math.random() * 1.2 - 0.6, found: false, fly: 0 };
    });
    this.petals = [];
    // on a slow device fewer petals, but bigger
    const { light } = this.game.stage;
    const n = light ? 62 : 110;
    this.petal = light ? 1.34 : 1.02;
    for (let i = 0; i < n; i++) {
      // evenly over the whole water
      const a = i * 2.39996;
      const r = Math.sqrt((i + 0.5) / n) * 0.93;
      const p = { x: x + Math.cos(a) * rx * r, y: y + Math.sin(a) * ry * r, vx: 0, vy: 0, turn: Math.random() * TAU, kind: i % 6 };
      p.hx = p.x;
      p.hy = p.y;
      this.petals.push(p);
    }
    this.stale = true;
  }

  scenery(c, e) {
    const { tub, tall } = this;
    const horizon = tall ? -400 : -250;
    paintLand(c, e, { region: 'moldova', horizon, light: LIGHTS.dawn || LIGHTS.day, sunX: 0.24, sunY: 0.5 });
    c.save();
    c.translate(tall ? -260 : -470, horizon + 70);
    c.scale(0.86, 0.86);
    paintHome(c, 'moldova', 'b');
    c.restore();
    plant(c, 'moldova', tall ? 340 : 480, horizon + 60, 240, 'b1');
    // the wooden tub with two iron rings
    const { x, y, rx, ry } = tub;
    c.fillStyle = 'rgba(40,60,30,.3)';
    c.beginPath();
    c.ellipse(x + 6, y + 40, rx + 40, ry + 26, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#7a4e2a';
    c.beginPath();
    c.ellipse(x, y + 22, rx + 34, ry + 30, 0, 0, TAU);
    c.fill();
    c.strokeStyle = '#6a6f7c';
    c.lineWidth = 9;
    c.beginPath();
    c.ellipse(x, y + 18, rx + 33, ry + 29, 0, 0.1, Math.PI - 0.1);
    c.stroke();
    c.fillStyle = ball(c, x, y, rx, '#e0b078', '#a8743e');
    c.beginPath();
    c.ellipse(x, y, rx + 32, ry + 28, 0, 0, TAU);
    c.fill();
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU;
      draw(c, `M${x + Math.cos(a) * (rx + 4)} ${y + Math.sin(a) * (ry + 2)}L${x + Math.cos(a) * (rx + 31)} ${y + Math.sin(a) * (ry + 27)}`, null, 'rgba(90,52,24,.5)', 3);
    }
    c.fillStyle = '#4b7f92';
    c.beginPath();
    c.ellipse(x, y, rx + 4, ry + 3, 0, 0, TAU);
    c.fill();
    const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.3, 20, x, y, rx);
    g.addColorStop(0, '#c9eef2');
    g.addColorStop(0.7, '#8fcfdb');
    g.addColorStop(1, '#68aebf');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y + 4, rx, ry, 0, 0, TAU);
    c.fill();
    const rng = rngFor('tub');
    for (let i = 0; i < 16; i++) {
      const a = rng() * TAU;
      const r = rng() * 0.8;
      draw(c, `M${x + Math.cos(a) * rx * r - 24} ${y + Math.sin(a) * ry * r}q24 -9 48 0`, null, 'rgba(255,255,255,.5)', 4);
    }
    // the list of what is looked for, on a towel
    const { list } = this;
    const n = this.rounds[this.rounds.length - 1].length;
    const w = list.dx ? n * list.dx + 30 : 116;
    const h = list.dy ? n * list.dy + 30 : 116;
    draw(c, `M${list.x - w / 2} ${list.y - h / 2}H${list.x + w / 2}V${list.y + h / 2}H${list.x - w / 2}Z`, '#fffaf0', '#c42b3a', 6);
    draw(c, `M${list.x - w / 2 + 9} ${list.y - h / 2 + 9}H${list.x + w / 2 - 9}V${list.y + h / 2 - 9}H${list.x - w / 2 + 9}Z`, null, '#23508a', 3);
  }

  paintings() {
    const names = this.rounds.reduce((all, r) => all.concat(r), []).filter((q, i, all) => all.indexOf(q) === i);
    const jobs = names.map(name => this.picture(name, [-52, -56, 104, 112], 1.05, THINGS[name]));
    PETALS.forEach((colour, i) => jobs.push(this.picture('petal' + i, [-46, -34, 92, 68], 1, c => {
      c.fillStyle = 'rgba(30,80,100,.2)';
      c.beginPath();
      c.ellipse(4, 7, 40, 25, 0, 0, TAU);
      c.fill();
      draw(c, 'M-40 0C-30 -30 16 -34 40 -6Q32 0 40 8C16 32 -30 28 -40 0Z', ball(c, -6, -6, 44, '#ffffff', colour));
      draw(c, 'M-32 0Q0 -6 26 0', null, 'rgba(200,110,140,.35)', 2.5);
    })));
    jobs.push(this.picture('petal5', [-50, -50, 100, 100], 1, c => {
      c.fillStyle = 'rgba(30,80,100,.2)';
      c.beginPath();
      c.arc(4, 7, 40, 0, TAU);
      c.fill();
      paintBlossom(c, 0, 0, 44, '#ffe3ec', '#f6b51e');
    }));
    // on a slow device the petals at rest are one picture
    const { rx, ry } = this.tub;
    jobs.push(this.picture('petals', [-rx - 50, -ry - 50, 2 * rx + 100, 2 * ry + 100], 1, () => {
      this.stale = true;
    }));
    return jobs;
  }

  start() {
    super.start();
    this.count();
  }

  /** @private */
  count() {
    this.game.ui.setCounter(`${this.things.filter(t => t.found).length}/${this.things.length}`);
  }

  /** @private How many petals lie over a thing. */
  covered(t) {
    let n = 0;
    for (const p of this.petals) if (Math.hypot(p.x - t.x, p.y - t.y) < 58) n++;
    return n;
  }

  press(p) {
    if (this.kids[0].hit(p, 0)) this.kids[0].feel('wave', 1);
    if (this.bubu.hit(p, 0)) this.bubu.cheer();
    const t = this.things.find(q => !q.found && Math.hypot(q.x - p.x, q.y - p.y) < 66);
    if (t && this.covered(t) < 3) {
      this.take(t);
      return;
    }
    this.finger = { x: p.x, y: p.y };
    this.drag(p);
  }

  drag(p) {
    if (!this.finger) return;
    const { x, y, rx, ry } = this.tub;
    this.finger = { x: p.x, y: p.y };
    if (Math.pow((p.x - x) / rx, 2) + Math.pow((p.y - y) / ry, 2) > 1.05) return;
    if (this.time - this.last > 0.3) {
      this.last = this.time;
      this.sound('splash');
      this.ripples.push({ x: p.x, y: p.y, t: 0 });
      if (this.ripples.length > 5) this.ripples.shift();
    }
  }

  release(p) {
    this.finger = null;
    // a thing just uncovered can be taken by lifting the finger over it
    const t = this.things.find(q => !q.found && Math.hypot(q.x - p.x, q.y - p.y) < 58);
    if (t && this.covered(t) < 2) this.take(t);
  }

  /** @private */
  take(t) {
    t.found = true;
    this.finger = null;
    const n = this.things.filter(q => q.found).length;
    this.sound(t.name === 'coin' ? 'found' : 'collect', n);
    this.burst('drop', t.x, t.y, 10, 260, 0.7, 700);
    this.burst('star', t.x, t.y, 8, 200);
    this.kids[0].cheer(1);
    this.count();
    if (n < this.things.length) {
      this.chat('mariuca', { egg: 'Oul roșu! Pentru obraji rumeni!', whiteEgg: 'Oul alb! Pentru sănătate!', coin: 'Bănuțul! Pentru noroc!', basil: 'Busuioc! Ce miros!', spoon: 'Cine a scăpat lingura aici?', heart: 'O inimioară! O punem în piept!' }[t.name]);
      return;
    }
    this.held = true;
    this.later(1.1, () => {
      this.wet = 1;
      this.sound('splash');
      this.burst('drop', this.kids[this.round ? 1 : 0].x, this.kids[this.round ? 1 : 0].y - 150, 14, 260, 0.8, 600);
      this.sound('giggle', 1);
      this.chat(this.round ? 'costache' : 'mariuca', this.round ? 'Brrr, ce rece e! Dar ce bine e!' : 'Gata, m-am spălat! Acum e rândul lui Costache!');
      this.kids.forEach(kid => kid.cheer(1.6));
      this.bubu.cheer();
    });
    if (this.round === this.rounds.length - 1) {
      this.later(1.6, () => this.win(2));
      return;
    }
    this.later(3, () => {
      this.round++;
      this.fill();
      this.count();
      this.held = false;
      this.sound('splash');
      this.game.ui.showNote(this.hard ? 'Acum sunt și mai multe lucruri ascunse!' : 'Găsește-le și pentru Costache!');
    });
  }

  step(dt) {
    const { x, y, rx, ry } = this.tub;
    const f = this.finger;
    let moving = false;
    for (const p of this.petals) {
      if (f) {
        const dx = p.x - f.x;
        const dy = p.y - f.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < REACH) {
          const push = (REACH - d) * 15;
          p.vx += dx / d * push * dt * 9;
          p.vy += dy / d * push * dt * 9;
        }
      }
      if (this.hard && !this.held) {
        p.vx += (p.hx - p.x) * dt * 1.5;
        p.vy += (p.hy - p.y) * dt * 1.5;
      }
      p.vx = approach(p.vx, 0, 4, dt);
      p.vy = approach(p.vy, 0, 4, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.turn += (p.vx - p.vy) * dt * 0.004;
      if (Math.abs(p.vx) + Math.abs(p.vy) > 2) moving = true;
      // the edge of the tub
      const u = Math.hypot((p.x - x) / rx, (p.y - y) / ry);
      if (u > 0.95) {
        p.x = x + (p.x - x) / u * 0.95;
        p.y = y + (p.y - y) / u * 0.95;
      }
    }
    if (moving) this.stale = true;
    for (const t of this.things) if (t.found) t.fly = Math.min(1, t.fly + dt * 1.6);
    for (const r of this.ripples) r.t += dt;
    if (this.ripples.length && this.ripples[0].t > 0.9) this.ripples.shift();
  }

  /** @private @param {number} swing  how much the water rocks them */
  paintPetals(c, swing) {
    for (const p of this.petals) {
      this.stamp(c, 'petal' + p.kind, p.x, p.y + Math.sin(this.time * 1.6 + p.hx) * swing, this.petal * (p.kind === 5 ? 0.84 : 1), p.turn);
    }
  }

  /** @private The petals as one picture, painted again, every other frame, only while they move. */
  paintResting(c) {
    const { x, y } = this.tub;
    const layer = this.pictures.petals;
    this.odd = !this.odd;
    if (this.stale && this.odd) {
      this.stale = false;
      const q = layer.canvas.getContext('2d');
      q.clearRect(layer.x, layer.y, layer.w, layer.h);
      q.save();
      q.translate(-x, -y);
      this.paintPetals(q, 0);
      q.restore();
    }
    this.stamp(c, 'petals', x, y);
  }

  paint(c) {
    const { list, things } = this;
    const place = i => ({ x: list.x + (i - (things.length - 1) / 2) * list.dx, y: list.y + (i - (things.length - 1) / 2) * list.dy });
    for (const t of things) {
      if (t.found) continue;
      // seen through the water
      c.globalAlpha = 0.82;
      this.stamp(c, t.name, t.x, t.y, 1.05, t.turn + Math.sin(this.time * 1.3 + t.x) * 0.05);
      c.globalAlpha = 1;
    }
    c.lineWidth = 4;
    for (const r of this.ripples) {
      c.strokeStyle = `rgba(255,255,255,${0.6 * clamp(1 - r.t / 0.9, 0, 1)})`;
      c.beginPath();
      c.ellipse(r.x, r.y, 30 + r.t * 110, 24 + r.t * 90, 0, 0, TAU);
      c.stroke();
    }
    if (this.game.stage.light) this.paintResting(c);
    else this.paintPetals(c, 3);
    things.forEach((t, i) => {
      const q = place(i);
      if (t.fly < 1) {
        c.globalAlpha = 0.28;
        this.stamp(c, t.name, q.x, q.y, 0.78);
        c.globalAlpha = 1;
      }
      if (!t.found) return;
      const u = t.fly * t.fly * (3 - 2 * t.fly);
      this.stamp(c, t.name, t.x + (q.x - t.x) * u, t.y + (q.y - t.y) * u - Math.sin(u * Math.PI) * 90, 1.05 - 0.27 * u);
    });
    this.kids[0].draw(c);
    this.kids[1].draw(c);
    this.bubu.draw(c);
  }
}
