/**
 * @file Mission: the basket for the church. Grandmother tells riddles; what
 * they are about lies on the table and goes into the basket.
 */

import { approach } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { paintRoom, paintTable, paintWindow } from '../art/regions.js';
import { THINGS } from '../art/things.js';
import { paintBasket } from '../art/village.js';
import { Mission, shuffle } from './mission.js';

/** [what it is, the riddle, a help for whoever cannot find it] */
const EASY = [
  ['egg', 'Casă mică, fără ușă. De Paște poartă haină roșie.', 'Se ciocnește!'],
  ['salt', 'E albă ca zăpada, dar nu se topește la soare. Fără ea, mâncarea n-are gust.', 'Se pune în mâncare.'],
  ['candle', 'Cu cât luminează mai mult, cu atât e mai mică.', 'O aprindem la Înviere.'],
  ['cheese', 'Întâi a fost lapte. Acum se taie felii.', 'Le place și șoarecilor.'],
  ['pasca', 'E rotundă, are margine împletită și o cruce în mijloc.', 'Domnica tocmai a împletit una.'],
  ['towel', 'Acoperă coșul. Are flori cusute cu ață roșie.', 'E din pânză.'],
];
const HARD = [
  ['candle', 'Plânge fără ochi și se topește, dar întunericul fuge de ea.', 'O aprindem la Înviere.'],
  ['salt', 'S-a născut din apă. Dacă o pui înapoi în apă, n-o mai vezi.', 'Fără ea, mâncarea n-are gust.'],
  ['jug', 'Are gură, dar nu vorbește. Are o ureche, dar nu aude.', 'L-a făcut un olar.'],
  ['egg', 'Toată lumea îl lovește, dar nimeni nu se supără când crapă.', 'De Paște e roșu.'],
  ['spoon', 'Intră plină în gură și iese goală.', 'Stă lângă farfurie.'],
  ['towel', 'Cu cât usucă mai mult, cu atât e mai ud.', 'E din pânză.'],
  ['cozonac', 'A crescut fără să mănânce și a ieșit rumen din foc.', 'Are nucă înăuntru.'],
  ['coin', 'E rotund și n-are picioare, dar trece din mână în mână.', 'Stă în buzunar.'],
];
const MORE = { easy: ['jug', 'spoon'], hard: ['cheese', 'pasca', 'bowl', 'basil'] };
const LINES = ['Asta era!', 'Direct în coș!', 'Bunica zâmbește!', 'Ce repede ghicești!', 'Încă una!', 'Bravo ție!', 'Pe asta n-o știam nici eu!', 'Coșul e plin!'];

export class Basket extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = [new Kid('casian', 0.72, ['wave'])];
    this.bubu = new Bubu(140);
    this.riddles = hard ? HARD : EASY;
    this.things = shuffle(this.riddles.map(r => r[0]).concat(MORE[hard ? 'hard' : 'easy'])).map(name => ({ name, x: 0, y: 0, in: false, shake: 0 }));
    this.now = 0;
    this.misses = 0;
    this.flying = null;
  }

  get room() {
    return { wide: [1240, 660], tall: [880, 1180] };
  }

  arrange(tall) {
    const n = this.things.length;
    const per = tall ? (n > 8 ? 4 : 3) : n / 2;
    const rows = Math.ceil(n / per);
    const dx = tall ? 840 / per : (n > 8 ? 138 : 176);
    const dy = 176;
    this.k = tall ? 1.42 : 1.3;
    this.shelf = [];
    const x0 = tall ? 0 : 130;
    const y0 = tall ? -420 : -190;
    this.things.forEach((t, i) => {
      const row = Math.floor(i / per);
      const count = Math.min(per, n - row * per);
      t.x = x0 + (i % per - (count - 1) / 2) * dx;
      t.y = y0 + row * dy;
      if (i % per === 0) this.shelf.push(t.y + 66);
    });
    this.wide = tall ? 420 : dx * per / 2 + 30;
    this.x0 = x0;
    this.place = tall ? { x: 0, y: y0 + rows * dy + 250 } : { x: 130, y: 318 };
    this.kids[0].size = tall ? 0.9 : 0.86;
    this.bubu.size = tall ? 190 : 160;
    this.kids[0].put(tall ? -300 : -430, tall ? 560 : 305);
    this.bubu.put(tall ? 300 : 440, tall ? 560 : 312);
    this.slots = this.riddles.map((_, i) => ({ x: this.place.x + (i - (this.riddles.length - 1) / 2) * 32, y: this.place.y - 142 - (i % 2) * 16 }));
  }

  scenery(c, e) {
    const { tall } = this;
    paintRoom(c, e, tall ? 420 : 210, { wall: '#ead7b6' });
    if (!tall) paintWindow(c, -480, -150, 190, 230, true);
    this.shelf.forEach(y => paintTable(c, this.x0 - this.wide, this.x0 + this.wide, y, 60));
  }

  paintings() {
    return this.things.map(t => this.picture(t.name, [-56, -62, 112, 124], this.k, THINGS[t.name]))
      .concat(this.picture('basket', [-130, -140, 260, 156], 1.1, c => paintBasket(c, 250, 128)));
  }

  start() {
    super.start();
    this.ask();
  }

  /** @private Grandmother says the next riddle. */
  ask() {
    this.misses = 0;
    this.game.ui.setCounter(`${this.now}/${this.riddles.length}`);
    this.game.ui.showNote(this.riddles[this.now][1]);
  }

  press(p) {
    if (this.flying) return;
    const t = this.things.find(q => !q.in && Math.abs(p.x - q.x) < 72 && Math.abs(p.y - q.y) < 84);
    if (!t) {
      if (this.bubu.hit(p)) this.bubu.cheer();
      else if (this.kids[0].hit(p)) this.kids[0].feel('wave', 1);
      return;
    }
    const [name, , help] = this.riddles[this.now];
    if (t.name !== name) {
      t.shake = 1;
      this.misses++;
      this.sound('oops');
      this.bubu.wonder();
      if (this.misses === 2) this.game.ui.showNote(`${this.riddles[this.now][1]} ${help}`);
      return;
    }
    this.sound('hop');
    t.in = true;
    this.flying = { t, u: 0, slot: this.slots[this.now] };
  }

  step(dt) {
    for (const t of this.things) t.shake = approach(t.shake, 0, 4, dt);
    const f = this.flying;
    if (!f || (f.u += dt * 1.7) < 1) return;
    this.flying = null;
    this.sound('collect', this.now);
    this.burst('star', this.place.x, this.place.y - 150, 9, 220);
    this.kids[0].cheer(1);
    this.chat('casian', LINES[this.now === this.riddles.length - 1 ? 7 : this.now]);
    this.now++;
    if (this.now === this.riddles.length) {
      this.game.ui.setCounter(`${this.now}/${this.riddles.length}`);
      this.win(2.2);
    } else this.hold(1.3, () => this.ask());
  }

  paint(c) {
    const { place, now } = this;
    const f = this.flying;
    this.things.forEach(t => {
      if (t.in) return;
      // after three wrong ones the right one shows itself
      if (this.misses > 2 && t.name === this.riddles[now][0]) this.glow(c, t.x, t.y, 0.85);
      this.stamp(c, t.name, t.x + Math.sin(this.time * 40) * t.shake * 9, t.y, this.k);
    });
    this.riddles.slice(0, now).forEach(([name], i) => this.stamp(c, name, this.slots[i].x, this.slots[i].y, 0.95, (i - 3) * 0.05));
    this.stamp(c, 'basket', place.x, place.y);
    this.kids[0].draw(c);
    this.bubu.draw(c);
    if (f) {
      const u = f.u * f.u * (3 - 2 * f.u);
      this.stamp(c, f.t.name, f.t.x + (f.slot.x - f.t.x) * u, f.t.y + (f.slot.y - f.t.y) * u - Math.sin(u * Math.PI) * 120, this.k + (0.95 - this.k) * u);
    }
  }
}
