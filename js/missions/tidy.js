/**
 * @file Mission: everything goes back to its place in the house. The
 * outlines show where; in the harder version there are none, only a clue
 * for the thing that is held.
 */

import { rngFor } from '../core/random.js';
import { Bubu, Kid } from '../art/actors.js';
import { vertical } from '../art/colour.js';
import { paintRoom, paintTable } from '../art/regions.js';
import { THINGS, draw } from '../art/things.js';
import { Mission, shuffle } from './mission.js';

/** Where every thing belongs: [wide x, y, tall x, y], and the clue. */
const PLACES = {
  icon: { at: [-470, -200, -320, -430], clue: 'Icoana stă sus pe perete, deasupra lăzii de zestre.' },
  lamp: { at: [-470, -76, -320, -300], clue: 'Candela atârnă chiar sub icoană.' },
  rug: { at: [-440, 34, -280, -56], clue: 'Scoarța stă întinsă pe lada de zestre.' },
  clock: { at: [40, -190, 90, -420], clue: 'Ceasul bate pe perete, lângă fereastră.' },
  jug: { at: [130, 6, 60, -66], clue: 'Ulciorul stă pe masă, la îndemână.' },
  bowl: { at: [330, -226, 300, -462], clue: 'Farfuria pictată stă sus, pe raft.' },
  towel: { at: [330, -80, 300, -318], clue: 'Ștergarul atârnă în cui, sub raft.' },
  broom: { at: [420, 66, 222, 0], clue: 'Mătura stă rezemată lângă sobă.' },
};
const NAMES = Object.keys(PLACES);
const PRAISE = ['Da, acolo stă!', 'Așa e mama mulțumită!', 'Tu ai ochi buni, Bubu!', 'Mai avem puțin!'];

/** The tiled stove, 190 wide, 300 tall, feet on (0, 0). */
function paintStove(c) {
  draw(c, 'M-95 0V-190H-70V-300H70V-190H95V0Z', vertical(c, -300, 0, ['#ffffff', '#f6ecdc', '#d9c8b0']), '#c9b496', 4);
  draw(c, 'M-104 -190H104M-78 -300H78', null, '#3f7fb0', 13);
  draw(c, 'M-44 0V-70Q0 -116 44 -70V0Z', '#3a2422', '#a5673f', 9);
  draw(c, 'M-26 -4Q-30 -34 -6 -56Q0 -38 10 -48Q30 -26 24 -4Z', '#f0702a');
  draw(c, 'M-12 -4Q-14 -22 0 -36Q14 -20 10 -4Z', '#ffd05a');
  for (const [x, y] of [[-44, -246], [0, -246], [44, -246]]) draw(c, `M${x} ${y - 17}L${x + 15} ${y}L${x} ${y + 17}L${x - 15} ${y}Z`, '#7fb0d0');
}

/** The dowry chest, 250 wide, 100 tall. */
function paintChest(c) {
  draw(c, 'M-125 -92H125V0H-125Z', vertical(c, -92, 0, ['#b5663a', '#8f4527', '#6a2f1a']));
  draw(c, 'M-134 -106H134V-88H-134Z', '#7a3a20');
  for (const x of [-78, 0, 78]) {
    draw(c, `M${x} -74C${x - 26} -74 ${x - 20} -40 ${x} -22C${x + 20} -40 ${x + 26} -74 ${x} -74Z`, x ? '#e0a83a' : '#5f9a43', '#ffe2a0', 3);
    draw(c, `M${x} -62V-32`, null, '#c42b3a', 5);
  }
  draw(c, 'M-116 0V12M116 0V12', null, '#6a2f1a', 18);
}

export class Tidy extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = [new Kid('radu', 0.55, ['wave'])];
    this.bubu = new Bubu(120);
    const order = shuffle(NAMES.map((_, i) => i));
    this.things = NAMES.map((name, i) => ({ name, tray: order[i], x: 0, y: 0, home: false, back: 0, pop: 0 }));
    this.taken = null;
    this.ready = 0;
    game.ui.showNote(hard ? 'Ține un lucru și citește unde stă!' : 'Trage fiecare lucru peste umbra lui!');
  }

  get room() {
    return { wide: [1400, 740], tall: [880, 1270] };
  }

  arrange(tall) {
    this.floor = tall ? 20 : 110;
    for (const t of this.things) {
      const p = PLACES[t.name].at;
      t.place = tall ? { x: p[2], y: p[3] } : { x: p[0], y: p[1] };
      t.spot = tall ? { x: (t.tray % 4 - 1.5) * 205, y: 215 + Math.floor(t.tray / 4) * 148 } : { x: (t.tray - 3.5) * 132, y: 290 };
      const at = t.home ? t.place : t.spot;
      if (t !== this.taken) Object.assign(t, { x: at.x, y: at.y });
    }
    this.kids[0].put(tall ? -330 : -625, tall ? 625 : 352);
    this.bubu.put(tall ? 330 : 625, tall ? 620 : 350);
  }

  scenery(c, e) {
    const { floor, tall } = this;
    paintRoom(c, e, floor);
    const put = (x, y, k, paint) => {
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      paint(c);
      c.restore();
    };
    // the window with the garden outside
    const [wx, wy, ww, wh] = tall ? [-100, -380, 190, 210] : [-190, -160, 220, 200];
    draw(c, `M${wx - ww / 2 - 15} ${wy - wh / 2 - 15}H${wx + ww / 2 + 15}V${wy + wh / 2 + 15}H${wx - ww / 2 - 15}Z`, '#8a5a34');
    c.fillStyle = vertical(c, wy - wh / 2, wy + wh / 2, ['#9bd2ef', '#e6f4ee', '#a9d47c']);
    c.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
    const rng = rngFor('garden');
    for (let i = 0; i < 26; i++) put(wx - ww / 2 + 14 + rng() * (ww - 28), wy - wh * 0.1 + rng() * wh * 0.5, 0.16 + rng() * 0.12, THINGS.blossom);
    draw(c, `M${wx} ${wy - wh / 2}V${wy + wh / 2}M${wx - ww / 2} ${wy - wh * 0.1}H${wx + ww / 2}`, null, '#8a5a34', 10);
    // the shelf
    const shelf = PLACES.bowl.at;
    const sx = tall ? shelf[2] : shelf[0];
    const sy = (tall ? shelf[3] : shelf[1]) + 56;
    draw(c, `M${sx - 130} ${sy}H${sx + 130}`, null, '#8a5a34', 16);
    draw(c, `M${sx - 104} ${sy}V${sy + 34}M${sx + 104} ${sy}V${sy + 34}`, null, '#6e4526', 10);
    put(sx - 92, sy - 36, 0.68, THINGS.pot);
    put(sx + 92, sy - 38, 0.7, THINGS.salt);
    // nails for what hangs
    for (const name of ['icon', 'clock', 'towel', 'lamp']) {
      const p = PLACES[name].at;
      put(tall ? p[2] : p[0], (tall ? p[3] : p[1]) - 56, 1, cc => draw(cc, 'M0 0V8', null, '#4a3a34', 7));
    }
    put(tall ? 345 : 590, floor + 14, tall ? 0.92 : 1.12, paintStove);
    put(tall ? -280 : -440, floor + 24, tall ? 0.98 : 1.05, paintChest);
    paintTable(c, tall ? -70 : -20, tall ? 190 : 280, tall ? -6 : 72, tall ? 60 : 80, true);
    // the blanket on which everything was taken out
    const [bx, by, bw, bh] = tall ? [0, 290, 850, 310] : [0, 292, 1080, 136];
    draw(c, `M${bx - bw / 2} ${by - bh / 2}H${bx + bw / 2}V${by + bh / 2}H${bx - bw / 2}Z`, '#e9d6b4', '#c42b3a', 8);
    draw(c, `M${bx - bw / 2 + 14} ${by - bh / 2 + 14}H${bx + bw / 2 - 14}V${by + bh / 2 - 14}H${bx - bw / 2 + 14}Z`, null, '#23508a', 4);
  }

  paintings() {
    return NAMES.reduce((all, name) => all.concat(
      this.picture(name, [-64, -64, 128, 128], 1.12, THINGS[name]),
      this.hard ? [] : this.picture('shape ' + name, [-64, -64, 128, 128], 1.12, c => {
        THINGS[name](c);
        c.globalCompositeOperation = 'source-in';
        c.fillStyle = 'rgba(70,40,50,.34)';
        c.fillRect(-64, -64, 128, 128);
      }),
    ), []);
  }

  press(p) {
    let best = null;
    let near = 92;
    for (const t of this.things) {
      if (t.home) continue;
      const d = Math.hypot(p.x - t.x, p.y - t.y);
      if (d < near) {
        near = d;
        best = t;
      }
    }
    if (!best) {
      if (this.bubu.hit(p)) this.bubu.cheer();
      return;
    }
    this.taken = best;
    this.sound('hop');
    if (this.hard) this.game.ui.showNote(PLACES[best.name].clue);
    this.drag(p);
  }

  drag(p) {
    if (!this.taken) return;
    this.taken.x = p.x;
    this.taken.y = p.y - 24;
  }

  release() {
    const t = this.taken;
    if (!t) return;
    this.taken = null;
    if (Math.hypot(t.x - t.place.x, t.y - t.place.y) < (this.hard ? 84 : 100)) {
      t.home = true;
      t.pop = 1;
      Object.assign(t, { x: t.place.x, y: t.place.y });
      this.ready++;
      this.sound('collect', this.ready);
      this.burst('star', t.x, t.y, 8, 200);
      this.kids[0].cheer(1);
      this.game.ui.setCounter(`${this.ready}/${NAMES.length}`);
      if (this.ready === NAMES.length) {
        this.game.ui.hideNote();
        this.win(2.2);
      } else if (this.ready % 2 === 0) this.chat('radu', PRAISE[this.ready / 2 - 1]);
      return;
    }
    // it lies down again on the blanket
    const moved = Math.hypot(t.x - t.spot.x, t.y - t.spot.y) > 150;
    t.back = 1;
    if (moved) {
      this.sound('oops');
      this.bubu.wonder();
    }
  }

  step(dt) {
    for (const t of this.things) {
      t.pop = Math.max(0, t.pop - dt * 2.4);
      if (!t.back || t === this.taken) continue;
      t.x += (t.spot.x - t.x) * Math.min(1, dt * 9);
      t.y += (t.spot.y - t.y) * Math.min(1, dt * 9);
      if (Math.abs(t.x - t.spot.x) + Math.abs(t.y - t.spot.y) < 1) t.back = 0;
    }
  }

  paint(c) {
    const { taken } = this;
    if (!this.hard) {
      for (const t of this.things) if (!t.home) this.stamp(c, 'shape ' + t.name, t.place.x, t.place.y);
      if (taken) this.glow(c, taken.place.x, taken.place.y, 0.95);
    }
    this.kids[0].draw(c);
    this.bubu.draw(c);
    for (const t of this.things) if (t !== taken) this.stamp(c, t.name, t.x, t.y, 1 + Math.sin(t.pop * Math.PI) * 0.22);
    if (taken) this.stamp(c, taken.name, taken.x, taken.y, 1.16, Math.sin(this.time * 6) * 0.05);
  }
}
