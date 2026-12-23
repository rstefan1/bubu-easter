/**
 * @file Mission: oil for the lamps. While the finger is down the oil runs;
 * it must stop at the mark. The harder version is a riddle: with a jar of
 * five cups and one of three, exactly four must be measured.
 */

import { TAU, approach, clamp } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { vertical } from '../art/colour.js';
import { furnish, paintRoom, paintTable, paintWindow } from '../art/regions.js';
import { THINGS, draw } from '../art/things.js';
import { paintBarrel } from '../art/village.js';
import { Mission } from './mission.js';

/** The lamps: half width, height, where the mark is, how fast the oil rises, the colour of the glass. */
const LAMPS = [
  { w: 74, h: 150, mark: 0.7, rate: 0.34, glass: 'rgba(200,60,74,.42)', metal: '#c98f2c' },
  { w: 50, h: 170, mark: 0.55, rate: 0.52, glass: 'rgba(60,120,190,.42)', metal: '#a8803a' },
  { w: 88, h: 120, mark: 0.8, rate: 0.27, glass: 'rgba(80,150,90,.42)', metal: '#c98f2c' },
  { w: 62, h: 160, mark: 0.42, rate: 0.4, glass: 'rgba(140,90,180,.42)', metal: '#a8803a' },
];
/** How far from the mark is still right. */
const NEAR = 0.075;

const cup = (w, h) => `M${-w} ${-h}C${-w * 1.1} ${-h * 0.4} ${-w * 0.7} 0 0 0C${w * 0.7} 0 ${w * 1.1} ${-h * 0.4} ${w} ${-h}Z`;

export class Pour extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = [new Kid('lenuta', 0.6, ['wave'])];
    this.bubu = new Bubu(130);
    this.lamps = LAMPS.map(l => Object.assign({ x: 0, y: 0, level: 0, down: 0, lit: false, flow: 0 }, l));
    this.jug = { x: 0, y: 0, tilt: 0 };
    this.at = -1;
    this.last = 0;
    // the harder version: cups of oil in the two jars
    this.jars = [{ size: 5, has: 0, show: 0 }, { size: 3, has: 0, show: 0 }];
    this.moves = 0;
    this.picked = -1;
    this.stream = null;
    game.ui.showNote(hard ? 'Atinge vasul din care torni, apoi vasul în care torni.' : 'Ține apăsat pe candelă. Ridică degetul la semnul roșu!');
  }

  get room() {
    return { wide: [1300, 720], tall: [880, 1220] };
  }

  arrange(tall) {
    this.lamps.forEach((l, i) => {
      l.x = tall ? (i % 2 ? 215 : -215) : (i - 1.5) * 290;
      l.y = tall ? -170 + Math.floor(i / 2) * 430 : 110;
    });
    this.kids[0].size = tall ? 0.8 : 0.6;
    this.bubu.size = tall ? 170 : 130;
    this.kids[0].put(tall ? -330 : -590, tall ? 600 : 345);
    this.bubu.put(tall ? 330 : 590, tall ? 598 : 345);
    if (!this.pressed) Object.assign(this.jug, tall ? { x: 0, y: 40 } : { x: 0, y: -210 });
    // the harder version
    this.unit = tall ? 62 : 58;
    const y = tall ? 200 : 180;
    this.spots = tall ? [{ x: -30, y }, { x: 265, y }, { x: -300, y }] : [{ x: 60, y }, { x: 380, y }, { x: -340, y }];
  }

  scenery(c, e) {
    const floor = this.tall ? (this.hard ? 330 : 400) : 250;
    paintRoom(c, e, floor, { wall: this.hard ? '#ead6b8' : '#8f6a5c' });
    if (this.hard) {
      paintTable(c, e.left + 20, e.right - 20, this.spots[0].y + 18, 170);
      if (this.tall) furnish(c, [['icon', -270, -400, 1.4], ['towel', 270, -400, 1.4], ['bowl', -270, -240, 1.2], ['bowl', 270, -240, 1.2]]);
      else furnish(c, [['icon', -560, -150, 1.4], ['towel', -400, -150, 1.4], ['bowl', 560, -190, 1.2], ['bowl', 560, -50, 1.2]]);
      paintWindow(c, this.tall ? 0 : -180, this.tall ? -330 : -140, 200, 210);
      return;
    }
    // icons in the half dark, and the beam from which the lamps hang
    const rows = this.tall ? [-420, 10] : [-190];
    rows.forEach((y, r) => {
      c.fillStyle = '#5f3a24';
      c.fillRect(e.left, y - 110, e.right - e.left, 24);
      for (let i = 0; i < 2; i++) {
        const l = this.lamps[r * 2 + i];
        c.save();
        c.translate(this.tall ? 0 : (l.x + this.lamps[r * 2 + i + 1].x) / 2 + (i ? 290 : 0), y + 10);
        c.scale(1.24, 1.24);
        if (!this.tall || !i) THINGS.icon(c);
        c.restore();
      }
    });
    for (const l of this.lamps) {
      const top = this.tall ? (l.y < 0 ? -500 : -70) : -276;
      for (const s of [-1, 0, 1]) draw(c, `M${l.x + s * 5} ${top}L${l.x + s * l.w} ${l.y - l.h}`, null, l.metal, 4);
    }
  }

  paintings() {
    const jobs = [
      this.picture('jug', [-54, -52, 110, 104], 1.5, THINGS.jug),
      this.picture('halo', [-130, -130, 260, 260], 1, c => {
        const g = c.createRadialGradient(0, 0, 6, 0, 0, 130);
        g.addColorStop(0, 'rgba(255,232,150,.8)');
        g.addColorStop(0.4, 'rgba(255,214,120,.28)');
        g.addColorStop(1, 'rgba(255,200,100,0)');
        c.fillStyle = g;
        c.fillRect(-130, -130, 260, 260);
      }),
      this.picture('flame', [-14, -34, 28, 40], 1.5, c => {
        draw(c, 'M0 -30C12 -12 11 4 0 4C-11 4 -12 -12 0 -30Z', '#ffb03a');
        draw(c, 'M0 -16C6 -6 5 2 0 2C-5 2 -6 -6 0 -16Z', '#fff3b0');
      }),
    ];
    this.lamps.forEach((l, i) => jobs.push(this.picture('glass' + i, [-l.w - 24, -l.h - 20, l.w * 2 + 48, l.h + 60], 1, c => {
      draw(c, cup(l.w, l.h), l.glass, l.metal, 6);
      draw(c, `M${-l.w - 6} ${-l.h}H${l.w + 6}`, null, l.metal, 12);
      draw(c, `M${-l.w * 0.62} ${-l.h * 0.84}Q${-l.w * 0.72} ${-l.h * 0.5} ${-l.w * 0.44} ${-l.h * 0.26}`, null, 'rgba(255,255,255,.6)', 7);
      draw(c, 'M-20 4H20L8 26H-8Z', l.metal);
      // the mark
      const y = -l.h * l.mark;
      draw(c, `M${-l.w - 12} ${y}H${l.w + 12}`, null, '#ffffff', 11);
      draw(c, `M${-l.w - 10} ${y}H${l.w + 10}`, null, '#d2202f', 6);
    })));
    if (this.hard) {
      jobs.push(this.picture('barrel', [-66, -140, 132, 156], this.tall ? 1.4 : 1.7, paintBarrel));
      this.jars.forEach((jar, i) => {
        const h = jar.size * this.unit + 34;
        const w = this.jarWidth(jar);
        jobs.push(this.picture('jar' + i, [-w - 20, -h - 20, w * 2 + 40, h + 34], 1, c => {
          draw(c, `M${-w} ${-h}V-16Q${-w} 0 ${-w + 16} 0H${w - 16}Q${w} 0 ${w} -16V${-h}`, 'rgba(210,232,240,.34)', '#7f9fb0', 8);
          for (let n = 1; n <= jar.size; n++) draw(c, `M${w - 30} ${-n * this.unit}H${w - 5}`, null, '#23508a', 5);
          draw(c, `M${-w + 18} ${-h + 18}V-40`, null, 'rgba(255,255,255,.6)', 9);
        }));
      });
    }
    return jobs;
  }

  /** @private */
  jarWidth(jar) {
    return (jar.size === 5 ? 96 : 84) * (this.tall ? 0.94 : 1);
  }

  start() {
    super.start();
    this.game.ui.setCounter(this.hard ? '' : `0/${this.lamps.length}`);
  }

  press(p) {
    if (this.bubu.hit(p, 0)) this.bubu.cheer();
    if (this.hard) {
      this.choose(p);
      return;
    }
    const i = this.lamps.findIndex(l => Math.abs(p.x - l.x) < l.w + 40 && p.y < l.y + 60 && p.y > l.y - l.h - 130);
    if (i < 0) return;
    if (this.lamps[i].lit) {
      this.sound('flame', i);
      this.burst('glow', this.lamps[i].x, this.lamps[i].y - 60, 8, 160);
      return;
    }
    this.at = i;
  }

  release() {
    const l = this.lamps[this.at];
    this.at = -1;
    if (!l || this.hard || l.lit || l.down) return;
    if (l.level >= l.mark - NEAR && l.level <= l.mark + NEAR * 1.4) {
      l.lit = true;
      l.level = l.mark;
      const n = this.lamps.filter(o => o.lit).length;
      this.sound('flame', n);
      this.later(0.25, () => this.sound('collect', n));
      this.burst('glow', l.x, l.y - l.h * l.mark - 30, 12, 200);
      this.kids[0].cheer(1);
      this.game.ui.setCounter(`${n}/${this.lamps.length}`);
      this.chat('lenuta', ['Bravo, s-a aprins!', 'Ce lumină caldă!', 'Încă una și gata!', 'Toate luminează!'][n - 1]);
      if (n === this.lamps.length) this.win(2.4);
    } else if (l.level < l.mark && l.level > 0.1) this.chat('lenuta', 'Mai trebuie puțin!');
  }

  // ---------- the riddle with the jars ----------

  /** @private 0 and 1: the jars, 2: the barrel. */
  choose(p) {
    const i = this.spots.findIndex(s => Math.abs(p.x - s.x) < 128 && p.y < s.y + 60 && p.y > s.y - 400);
    if (i < 0) return;
    if (this.picked < 0) {
      if (i < 2 && !this.jars[i].has) {
        this.sound('oops');
        this.chat('lenuta', 'Vasul ăsta e gol. Începe cu butoiul!');
        return;
      }
      this.picked = i;
      this.sound('hop');
      return;
    }
    const from = this.picked;
    this.picked = -1;
    if (i === from) return;
    const a = this.jars[from];
    const b = this.jars[i];
    const much = Math.min(a ? a.has : 9, b ? b.size - b.has : 9);
    if (!much) {
      this.sound('oops');
      this.chat('lenuta', 'Aici nu mai încape niciun strop!');
      return;
    }
    if (a) a.has -= much;
    if (b) b.has += much;
    this.moves++;
    this.stream = { from, to: i, left: 0.9 };
    this.sound('pour', 1);
    this.hold(1.1, () => this.measured());
  }

  /** @private */
  measured() {
    const [five] = this.jars;
    if (five.has === 4) {
      this.game.ui.hideNote();
      this.sound('win');
      this.burst('star', this.spots[0].x, this.spots[0].y - 150, 14, 260);
      this.chat('lenuta', 'Exact patru căni! Ești isteață foc!');
      this.win(2.8);
      return;
    }
    if (this.moves === 6) this.chat('lenuta', 'Umple vasul mare, apoi toarnă în cel mic. Cât rămâne?');
    else if (this.moves === 12) this.chat('lenuta', 'Golește vasul mic în butoi și toarnă în el ce a rămas!');
    else if (this.moves === 18) this.chat('lenuta', 'Umple iar vasul mare și completează-l pe cel mic!');
  }

  step(dt) {
    for (const j of this.jars) j.show = approach(j.show, j.has, 5, dt);
    if (this.stream && (this.stream.left -= dt) < 0) this.stream = null;
    if (this.hard) return;
    const l = this.lamps[this.at];
    const { jug } = this;
    if (l && !l.lit && !l.down) {
      jug.x = approach(jug.x, l.x - 74, 12, dt);
      jug.y = approach(jug.y, l.y - l.h - 96, 12, dt);
      const ready = Math.abs(jug.x - l.x + 74) < 16 && Math.abs(jug.y - l.y + l.h + 96) < 24;
      jug.tilt = approach(jug.tilt, ready ? 1 : 0, 9, dt);
      l.flow = jug.tilt > 0.6 ? 1 : 0;
      if (l.flow) {
        // it runs a little slower near the mark, so there is time to stop
        const rest = clamp((l.mark - l.level) / 0.3, 0, 1);
        l.level += l.rate * (0.38 + 0.62 * rest) * dt;
        if (this.time - this.last > 0.24) {
          this.last = this.time;
          this.sound('pour', l.level * 6);
        }
        if (l.level > l.mark + NEAR * 1.4) {
          l.down = 1;
          l.flow = 0;
          // the finger has to press again, already while the oil goes down
          this.at = -1;
          this.sound('oops');
          this.bubu.wonder();
          this.chat('lenuta', 'Prea mult! Luăm puțin înapoi.');
        }
      }
    } else jug.tilt = approach(jug.tilt, 0, 9, dt);
    for (const o of this.lamps) {
      if (o !== l) o.flow = 0;
      if (!o.down) continue;
      o.level -= dt * 0.5;
      if (o.level < o.mark - 0.34) {
        o.level = Math.max(0, o.mark - 0.34);
        o.down = 0;
      }
    }
  }

  paint(c) {
    if (this.hard) {
      this.paintJars(c);
      this.kids[0].draw(c);
      this.bubu.draw(c);
      return;
    }
    const next = this.lamps.find(l => !l.lit);
    if (this.started && !this.pressed && next && !this.done) this.glow(c, next.x, next.y - next.h * 0.5, 1.35);
    this.lamps.forEach((l, i) => {
      if (l.lit) this.stamp(c, 'halo', l.x, l.y - l.h * l.mark - 24, 1.3 + Math.sin(this.time * 7 + i) * 0.04);
      if (l.level > 0.01) {
        c.save();
        c.translate(l.x, l.y);
        if (!l.shape) l.shape = new Path2D(cup(l.w, l.h));
        c.clip(l.shape);
        const y = -l.h * l.level;
        c.fillStyle = '#e8b43a';
        c.fillRect(-l.w - 10, y, l.w * 2 + 20, l.h);
        c.fillStyle = '#ffe08a';
        c.beginPath();
        c.ellipse(0, y, l.w, 7 + Math.sin(this.time * 12) * 2 * l.flow, 0, 0, TAU);
        c.fill();
        c.restore();
      }
      this.stamp(c, 'glass' + i, l.x, l.y);
      if (l.lit) this.stamp(c, 'flame', l.x, l.y - l.h * l.mark - 6, 1, Math.sin(this.time * 6 + i * 2) * 0.09);
      if (l.flow) {
        c.strokeStyle = '#ecbe48';
        c.lineWidth = 9;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(this.jug.x + 60, this.jug.y + 2);
        c.quadraticCurveTo(l.x, this.jug.y + 20, l.x, l.y - l.h * l.level);
        c.stroke();
      }
    });
    this.kids[0].draw(c);
    this.bubu.draw(c);
    if (!this.done) this.stamp(c, 'jug', this.jug.x, this.jug.y, -1, this.jug.tilt * 1.0, 1);
  }

  /** @private */
  paintJars(c) {
    const { spots, unit } = this;
    if (this.started && !this.held && !this.done) {
      if (this.picked < 0) {
        if (!this.moves) this.glow(c, spots[2].x, spots[2].y - 100, 1.9);
      } else spots.forEach((s, i) => { if (i !== this.picked) this.glow(c, s.x, s.y + 4, 1.3, 0.3); });
    }
    const up = i => (this.picked === i ? 26 + Math.sin(this.time * 6) * 4 : 0);
    this.stamp(c, 'barrel', spots[2].x, spots[2].y + 6 - up(2));
    this.jars.forEach((jar, i) => {
      const { x } = spots[i];
      const y = spots[i].y - up(i);
      const w = this.jarWidth(jar);
      if (jar.show > 0.02) {
        const h = jar.show * unit;
        c.fillStyle = '#e8b43a';
        c.fillRect(x - w + 4, y - h, w * 2 - 8, h - 4);
        c.fillStyle = '#ffe08a';
        c.fillRect(x - w + 4, y - h - 3, w * 2 - 8, 8);
      }
      this.stamp(c, 'jar' + i, x, y);
      c.fillStyle = '#fffaf0';
      c.fillRect(x - 58, y + 18 + up(i), 116, 52);
      c.fillStyle = '#3b2436';
      c.font = '800 44px "Baloo 2", sans-serif';
      c.textAlign = 'center';
      c.fillText(`${jar.has} / ${jar.size}`, x, y + 58 + up(i));
    });
    if (this.stream) {
      const a = spots[this.stream.from];
      const b = spots[this.stream.to];
      const ya = a.y - (this.stream.from === 2 ? 210 : this.jars[this.stream.from].size * unit + 40);
      const yb = b.y - (this.stream.to === 2 ? 190 : this.jars[this.stream.to].show * unit);
      c.strokeStyle = '#ecbe48';
      c.lineWidth = 13;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(a.x, ya);
      c.quadraticCurveTo(b.x, Math.min(ya, yb) - 150, b.x, yb);
      c.stroke();
    }
  }
}
