/**
 * @file Mission: an egg written with wax. Where the wax lies, the next colour
 * does not take: white lines first, then yellow, then red, and at the end
 * the wax is melted by the candle and all the colours can be seen. The child
 * writes on one quarter of the egg, the rest follows by itself.
 */

import { TAU, clamp } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { mix, vertical } from '../art/colour.js';
import { eggPath, shade } from '../art/egg.js';
import { furnish, paintRoom, paintTable, paintWindow } from '../art/regions.js';
import { THINGS, draw } from '../art/things.js';
import { Mission } from './mission.js';

/** The colours of the egg: as it is, and after every dip. */
const DIPS = ['#fbf3e2', '#f0b429', '#c5283d', '#33202e'];
const WAX = '#7a4a22';
/**
 * The lines, in the order they are written: the dip they come before and the
 * points, across and down on the upper right quarter (0…1 to the edge).
 */
const LINES = [
  { dip: 0, points: [[0, -0.66], [0.2, -0.46], [0.43, -0.2], [0.68, 0.08]] },
  { dip: 0, points: [[0, -0.36], [0.2, -0.32], [0.33, -0.16], [0.26, 0], [0.1, -0.02], [0.13, -0.15]] },
  { dip: 1, points: [[0.24, -0.72], [0.44, -0.5], [0.62, -0.24], [0.9, -0.08]] },
  { dip: 1, points: [[0.42, 0.03], [0.5, -0.05], [0.42, -0.1]] },
  { dip: 2, points: [[0.44, -0.75], [0.52, -0.56], [0.68, -0.6], [0.68, -0.36], [0.88, -0.38], [0.86, -0.18]] },
];
const DONE = ['Alb rămâne unde e ceară. Acum, în galben!', 'Ce era galben rămâne galben. Acum, în roșu!', 'Mai e puțin. Ultima culoare!'];
/** The middle of the pattern: what is above is written once more below. */
const MIDDLE = 0.08;
/** How far beside the line the finger may go. */
const NEAR = 52;

/** Half the width of the egg at a height (-1…1), 1 at the widest. */
const girth = v => Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.26) / (v < 0.26 ? 1.26 : 0.74), 2)));

/** A soft line through points, as many small steps. */
function smooth(points) {
  const out = [];
  const at = i => points[clamp(i, 0, points.length - 1)];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < 12; s++) {
      const t = s / 12;
      const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  out.push(at(points.length - 1));
  return out;
}

export class Wax extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.quiet = true;
    this.kids = [new Kid('ileana', 0.66, ['wave'])];
    this.bubu = new Bubu(140);
    this.steps = LINES.map(l => smooth(l.points));
    this.line = 0;
    /** How far along the line the wax is. */
    this.at = 0;
    this.dip = 0;
    /** 0…1 while a colour climbs over the egg. */
    this.wash = -1;
    this.melt = -1;
    this.pen = { x: 0, y: 0 };
    this.last = 0;
    game.ui.showNote(hard ? 'Unește punctele ca pe oul mic!' : 'Pornește de la punctul luminos și urmează linia!');
  }

  get room() {
    return { wide: [1240, 740], tall: [880, 1260] };
  }

  arrange(tall) {
    this.egg = tall ? { x: 0, y: -130, h: 820 } : { x: 0, y: -10, h: 690 };
    this.kids[0].size = tall ? 0.8 : 0.72;
    this.bubu.size = tall ? 170 : 150;
    this.kids[0].put(tall ? -310 : -470, tall ? 612 : 345);
    this.bubu.put(tall ? 310 : 470, tall ? 610 : 345);
    this.small = tall ? { x: 330, y: -500 } : { x: 440, y: -210 };
    // the lines in the units of the egg, and their paths on all four quarters
    this.real = this.steps.map(line => line.map(([u, v]) => this.place(u, v)));
    this.paths = this.steps.map(line => this.around(line, this.egg.h));
    this.dots = LINES.map(l => l.points.map(([u, v]) => this.place(u, v)));
    if (!this.pressed) this.rest();
  }

  /** @private */
  place(u, v, h = this.egg.h) {
    return [u * 0.372 * h * girth(v), v * h / 2];
  }

  /** @private A line and its three images in the mirror. */
  around(line, h) {
    const p = new Path2D();
    for (const [sx, up] of [[1, true], [-1, true], [1, false], [-1, false]]) {
      line.forEach(([u, v], i) => {
        const [x, y] = this.place(u * sx, up ? v : MIDDLE * 2 - v, h);
        if (i) p.lineTo(x, y);
        else p.moveTo(x, y);
      });
    }
    return p;
  }

  /** @private The pen waits at the beginning of the line. */
  rest() {
    const line = this.real[Math.min(this.line, this.real.length - 1)];
    const p = line[Math.min(Math.floor(this.at), line.length - 1)];
    this.pen = { x: p[0], y: p[1] };
  }

  scenery(c, e) {
    const { tall, egg } = this;
    const floor = tall ? 330 : 190;
    paintRoom(c, e, floor, { wall: '#d8c2a0' });
    if (tall) furnish(c, [['icon', -340, -500, 1.5], ['towel', -340, -330, 1.4]]);
    else {
      paintWindow(c, -470, -160, 190, 220);
      if (!this.hard) furnish(c, [['icon', 440, -200, 1.6]]);
    }
    // the table with a woven cloth and a wooden ring that holds the egg
    paintTable(c, tall ? -400 : -330, tall ? 400 : 330, egg.y + egg.h / 2 - 20, tall ? 260 : 200, true);
    c.fillStyle = vertical(c, egg.y + egg.h / 2 - 44, egg.y + egg.h / 2 + 10, ['#c99b68', '#7a4e2a']);
    c.beginPath();
    c.ellipse(egg.x, egg.y + egg.h / 2 - 12, egg.h * 0.2, 26, 0, 0, TAU);
    c.fill();
  }

  /** @private The egg in one colour, with the lines that keep the older colours. */
  colours(c, h, ground, lines) {
    c.save();
    eggPath(c, h);
    c.fillStyle = ground;
    c.fill();
    c.clip();
    c.lineCap = c.lineJoin = 'round';
    lines.forEach((path, i) => {
      c.strokeStyle = DIPS[LINES[i].dip];
      c.lineWidth = h * 0.021;
      c.stroke(path);
    });
    // small dots in the empty places
    for (const [u, v, dip] of [[0, MIDDLE, 0], [0.8, MIDDLE, 0], [0.2, -0.66, 2], [0.1, -0.84, 1], [0.62, 0.03, 1]]) {
      for (const [sx, up] of [[1, 1], [-1, 1], [1, 0], [-1, 0]]) {
        const [x, y] = this.place(u * sx, up ? v : MIDDLE * 2 - v, h);
        c.fillStyle = DIPS[dip];
        c.beginPath();
        c.arc(x, y, h * 0.014, 0, TAU);
        c.fill();
      }
    }
    shade(c, h);
    c.restore();
  }

  paintings() {
    const { h } = this.egg;
    const box = [-h * 0.4, -h / 2 - 4, h * 0.8, h + 8];
    const jobs = DIPS.map((colour, i) => this.picture('dip' + i, box, 0.9, c => {
      eggPath(c, h);
      c.fillStyle = colour;
      c.fill();
      c.save();
      c.clip();
      shade(c, h);
      c.restore();
    }));
    jobs.push(this.picture('whole', box, 0.9, c => this.colours(c, h, DIPS[3], this.paths)));
    if (this.hard) {
      const paths = this.steps.map(line => this.around(line, 230));
      jobs.push(this.picture('small', [-110, -135, 220, 270], 1.3, c => {
        draw(c, 'M-104 -130H104V130H-104Z', '#fffaf0', '#e5a72e', 6);
        this.colours(c, 230, mix(DIPS[3], '#ffffff', 0.1), paths);
      }));
      this.thin = paths;
    }
    jobs.push(this.picture('pen', [-8, -128, 100, 136], 1.4, c => {
      // the chișița: a thin pipe on a stick
      draw(c, 'M10 -14L70 -104', null, '#8a5a34', 13);
      draw(c, 'M14 -20L70 -104', null, '#c99b68', 6);
      draw(c, 'M0 0L13 -19', null, '#b9a27a', 6);
      draw(c, 'M10 -30L24 -14', null, '#d9a53a', 7);
    }));
    jobs.push(this.picture('candle', [-46, -60, 92, 110], 2, THINGS.candle));
    return jobs;
  }

  start() {
    super.start();
    this.game.ui.setCounter(`0/${LINES.length}`);
  }

  press(p) {
    if (this.bubu.hit(p, 0)) this.bubu.cheer();
    this.drag(p);
  }

  drag(p) {
    if (this.held || this.line >= LINES.length) return;
    const x = p.x - this.egg.x;
    const y = p.y - this.egg.y;
    const line = this.real[this.line];
    const from = Math.floor(this.at);
    const before = this.at;
    if (this.hard) {
      // from dot to dot, straight across
      const n = Math.floor(from / 12) + 1;
      const dot = this.dots[this.line][n];
      if (dot && Math.hypot(dot[0] - x, dot[1] - y) < 34) this.at = n * 12;
    } else {
      // the finger pulls the wax along; it cannot jump over a piece
      for (let i = from; i < Math.min(line.length, from + 9); i++) {
        if (Math.hypot(line[i][0] - x, line[i][1] - y) < NEAR && i > this.at) this.at = i;
      }
    }
    this.rest();
    if (this.at === before) return;
    if (this.time - this.last > 0.13) {
      this.last = this.time;
      this.sound(this.hard ? 'hop' : 'brush');
    }
    if (this.at >= line.length - 1) this.written();
  }

  /** @private A line is ready on all four sides. */
  written() {
    this.line++;
    this.at = 0;
    this.pressed = false;
    this.sound('collect', this.line);
    this.game.ui.setCounter(`${this.line}/${LINES.length}`);
    for (const s of [-1, 1]) this.burst('star', this.egg.x + s * 150, this.egg.y - 60, 6, 160);
    const next = LINES[this.line];
    if (next && next.dip === this.dip) {
      this.rest();
      return;
    }
    this.chat('ileana', DONE[this.dip]);
    this.held = true;
    this.later(0.9, () => {
      this.wash = 0;
      this.sound('bubble', 1);
    });
  }

  step(dt) {
    if (this.wash >= 0) {
      this.wash += dt * 0.75;
      if (this.wash >= 1) {
        this.wash = -1;
        this.dip++;
        this.sound('splash');
        if (this.line < LINES.length) {
          this.held = false;
          this.rest();
          this.game.ui.showNote(this.hard ? 'Ce linie urmează? Uită-te la oul mic!' : 'Scrie mai departe, cu răbdare!');
        } else {
          this.chat('ileana', 'Acum topim ceara la lumânare. Privește!');
          this.later(1.2, () => {
            this.melt = 0;
            this.sound('flame', 1);
          });
        }
      }
    }
    if (this.melt >= 0 && this.melt < 1) {
      this.melt = Math.min(1, this.melt + dt * 0.36);
      if (this.melt === 1) {
        this.burst('glow', this.egg.x, this.egg.y, 18, 420);
        this.win(3);
      }
    }
  }

  /** @private The egg from one height to another. */
  slice(c, name, from, to) {
    const { x, y, h } = this.egg;
    c.save();
    c.beginPath();
    c.rect(x - h * 0.42, y + from, h * 0.84, to - from);
    c.clip();
    this.stamp(c, name, x, y);
    c.restore();
  }

  paint(c) {
    const { egg, line, tall } = this;
    const { h } = egg;
    const top = -h / 2 - 6;
    const low = h / 2 + 6;
    if (this.wash >= 0) {
      const y = low - (low - top) * this.wash;
      this.slice(c, 'dip' + this.dip, top, y);
      this.slice(c, 'dip' + (this.dip + 1), y, low);
    } else this.stamp(c, 'dip' + this.dip, egg.x, egg.y);
    // the wax
    c.save();
    c.translate(egg.x, egg.y);
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = WAX;
    c.lineWidth = h * 0.021;
    for (let i = 0; i < line; i++) c.stroke(this.paths[i]);
    if (line < LINES.length && this.started && !this.held) {
      const pts = this.real[line];
      if (!this.hard) {
        c.strokeStyle = this.dip ? '#ffffff' : '#c42b3a';
        c.lineWidth = 5;
        c.setLineDash([3, 15]);
        c.beginPath();
        pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.stroke();
        c.setLineDash([]);
      } else {
        // every dot of the quarter not used yet
        LINES.forEach((l, i) => {
          if (i < line) return;
          this.dots[i].forEach(([x, y]) => {
            c.fillStyle = '#ffffff';
            c.strokeStyle = '#23508a';
            c.lineWidth = 4;
            c.beginPath();
            c.arc(x, y, 11, 0, TAU);
            c.fill();
            c.stroke();
          });
        });
      }
      // what is written so far, and its images
      if (this.at > 0) {
        c.strokeStyle = WAX;
        c.lineWidth = h * 0.021;
        c.beginPath();
        const steps = this.steps[line];
        for (const [sx, up] of [[1, true], [-1, true], [1, false], [-1, false]]) {
          for (let i = 0; i <= this.at; i++) {
            const [x, y] = this.place(steps[i][0] * sx, up ? steps[i][1] : MIDDLE * 2 - steps[i][1]);
            if (i) c.lineTo(x, y);
            else c.moveTo(x, y);
          }
        }
        c.stroke();
      }
    }
    c.restore();
    if (this.melt >= 0) {
      const y = top + (low - top) * this.melt;
      this.slice(c, 'whole', top, y);
      if (this.melt < 1) this.stamp(c, 'candle', egg.x + h * 0.42, egg.y + y + 70, 1.5);
    }
    if (this.hard && !this.done) {
      const s = this.small;
      this.stamp(c, 'small', s.x, s.y, tall ? 0.86 : 1);
      if (line < LINES.length) {
        c.save();
        c.translate(s.x, s.y);
        if (tall) c.scale(0.86, 0.86);
        c.strokeStyle = Math.sin(this.time * 5) > -0.3 ? '#5be0ff' : '#ffffff';
        c.lineWidth = 7;
        c.lineCap = 'round';
        c.stroke(this.thin[line]);
        c.restore();
      }
    }
    this.kids[0].draw(c);
    this.bubu.draw(c);
    if (line < LINES.length && this.started && !this.held) {
      const { x, y } = this.pen;
      this.glow(c, egg.x + x, egg.y + y, 0.42);
      this.stamp(c, 'pen', egg.x + x, egg.y + y, 1.1);
    }
  }
}
