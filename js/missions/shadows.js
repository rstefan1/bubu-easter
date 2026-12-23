/**
 * @file Mission: Iva makes shadows by the fire, the child finds the animal.
 * In the harder version two shadows lie one over the other.
 */

import { TAU } from '../core/math.js';
import { makeSprite } from '../core/offscreen.js';
import { Bubu, Kid } from '../art/actors.js';
import { paintButterfly, paintCat, paintDonkey, paintDuck, paintFrog, paintGoose, paintHare, paintHen, paintLamb, paintPelican, paintStork } from '../art/animals.js';
import { LIGHTS } from '../art/nature.js';
import { paintHome, paintLand, paintStars, plant } from '../art/regions.js';
import { draw } from '../art/things.js';
import { drawFire, paintHearth } from '../art/yard.js';
import { Mission, shuffle } from './mission.js';

/** The animals: the painting, its box, the sound, those that look like it. */
const ANIMALS = {
  goose: [paintGoose, [-64, -133, 135, 138], 'honk', ['duck', 'stork', 'hen']],
  duck: [c => paintDuck(c, false), [-50, -60, 112, 67], 'quack', ['goose', 'pelican', 'hen']],
  stork: [c => paintStork(c, false), [-70, -146, 151, 154], 'clatter', ['goose', 'pelican', 'hen']],
  pelican: [c => paintPelican(c, 0.9), [-78, -60, 161, 74], 'whoosh', ['stork', 'goose', 'butterfly']],
  hen: [c => paintHen(c), [-64, -95, 120, 99], 'hen', ['rooster', 'duck', 'goose']],
  rooster: [c => paintHen(c, true), [-63, -103, 119, 107], 'rooster', ['hen', 'goose', 'duck']],
  cat: [paintCat, [-61, -118, 103, 123], 'meow', ['hare', 'lamb', 'frog']],
  hare: [paintHare, [-37, -118, 76, 121], 'rustle', ['cat', 'donkey', 'frog']],
  lamb: [c => paintLamb(c), [-56, -99, 124, 101], 'baa', ['donkey', 'cat', 'hen']],
  donkey: [c => paintDonkey(c, '#c42b3a'), [-88, -205, 226, 209], 'bray', ['lamb', 'hare', 'cat']],
  frog: [paintFrog, [-40, -44, 80, 48], 'croak', ['cat', 'duck', 'lamb']],
  butterfly: [c => paintButterfly(c, '#e8892f'), [-22, -18, 44, 32], 'whoosh', ['pelican', 'frog', 'hen']],
};
const NAMES = Object.keys(ANIMALS);
const ROUNDS = 6;
const LINES = ['Ai ghicit!', 'Ce ochi ageri ai!', 'Da, da, da!', 'Pe asta credeam că n-o știi!', 'Încă una!', 'Le știi pe toate!'];

/** A picture of an animal for a button, as big as fits. */
function portrait(name, px) {
  const [paint, [x, y, w, h]] = ANIMALS[name];
  const k = Math.min(px / w, px / h);
  const s = makeSprite(x - (px / k - w) / 2, y - (px / k - h) / 2, px / k, px / k, k * Math.min(2, window.devicePixelRatio || 1), paint);
  s.canvas.style.width = s.canvas.style.height = px + 'px';
  return s.canvas;
}

export class Shadows extends Mission {
  constructor(game, hard) {
    super(game, hard);
    this.notes = true;
    this.kids = [new Kid('iva', 0.66, ['wave']), new Kid('petru', 0.6), new Kid('sava', 0.6)];
    this.bubu = new Bubu(140);
    this.order = shuffle(NAMES.slice());
    this.round = -1;
    this.show = 0;
    this.found = [];
    this.next();
    game.ui.showNote(hard ? 'Sunt două umbre! Găsește ambele animale.' : 'Ce animal face umbra asta?');
  }

  get room() {
    return { wide: [1240, 620], tall: [880, 1040] };
  }

  /** @private */
  next() {
    this.round++;
    this.show = 0;
    this.found = [];
    const { ui } = this.game;
    if (this.hard) this.answer = [this.order[this.round * 2], this.order[this.round * 2 + 1]];
    else this.answer = [this.order[this.round]];
    const others = this.hard
      ? shuffle(NAMES.filter(n => !this.answer.includes(n))).slice(0, 3)
      : ANIMALS[this.answer[0]][3];
    this.options = shuffle(this.answer.concat(others));
    this.turned = this.round % 2 ? -1 : 1;
    const px = window.innerHeight < 520 ? 48 : window.innerWidth < 640 ? 62 : 96;
    ui.showChoices(this.options.map(n => portrait(n, px)), (i, b) => this.choose(this.options[i], b));
    ui.setCounter(`${this.round + 1}/${ROUNDS}`);
    if (this.edge) this.shades();
  }

  arrange(tall) {
    // the sheet hung between two trees
    this.sheet = tall ? { x: 0, y: -260, w: 720, h: 440 } : { x: 150, y: -100, w: 720, h: 390 };
    this.hearth = tall ? { x: 0, y: 330 } : { x: -390, y: 230 };
    const [iva, a, b] = this.kids;
    this.kids.forEach((kid, i) => { kid.size = tall ? 0.78 : i ? 0.56 : 0.66; });
    iva.put(tall ? -270 : -570, tall ? 330 : 240);
    a.put(tall ? -330 : 40, tall ? 505 : 290);
    b.put(tall ? 330 : 420, tall ? 500 : 292);
    this.bubu.size = tall ? 180 : 140;
    this.bubu.put(tall ? 260 : 230, tall ? 330 : 296);
  }

  scenery(c, e) {
    const { sheet, hearth } = this;
    const horizon = sheet.y + sheet.h / 2 - (this.tall ? 0 : 60);
    paintLand(c, e, { region: 'banat', horizon, light: LIGHTS.night, sunX: 0.1, sunY: 0.3, flowers: 0.2 });
    paintStars(c, e, horizon);
    if (!this.tall) {
      c.save();
      c.translate(-560, horizon + 60);
      c.scale(0.9, 0.9);
      paintHome(c, 'banat', 's');
      c.restore();
    }
    const { x, y, w, h } = sheet;
    for (const s of [-1, 1]) plant(c, 'banat', x + s * (w / 2 + 50), y + h / 2 + 70, h + 130, 'sh' + s);
    draw(c, `M${x - w / 2 - 50} ${y - h / 2 - 16}Q${x} ${y - h / 2 + 10} ${x + w / 2 + 50} ${y - h / 2 - 16}`, null, '#8f6340', 7);
    const cloth = `M${x - w / 2} ${y - h / 2}Q${x} ${y - h / 2 + 20} ${x + w / 2} ${y - h / 2}L${x + w / 2 - 6} ${y + h / 2}Q${x + w / 4} ${y + h / 2 - 14} ${x} ${y + h / 2}Q${x - w / 4} ${y + h / 2 + 14} ${x - w / 2 + 6} ${y + h / 2}Z`;
    const g = c.createRadialGradient(x, y, 40, x, y, w * 0.62);
    g.addColorStop(0, '#fff0c4');
    g.addColorStop(0.6, '#ffd890');
    g.addColorStop(1, '#d99a5c');
    draw(c, cloth, g);
    for (let i = 1; i < 6; i++) draw(c, `M${x - w / 2 + w * i / 6} ${y - h / 2 + 12}q${i % 2 ? 10 : -10} ${h / 2} 0 ${h - 24}`, null, 'rgba(170,110,60,.16)', 9);
    draw(c, `M${x - w / 2 + 6} ${y + h / 2 - 28}H${x + w / 2 - 8}`, null, '#c42b3a', 6);
    const f = c.createRadialGradient(hearth.x, hearth.y, 20, hearth.x, hearth.y, 460);
    f.addColorStop(0, 'rgba(255,180,90,.55)');
    f.addColorStop(1, 'rgba(255,160,80,0)');
    c.fillStyle = f;
    c.fillRect(hearth.x - 460, hearth.y - 460, 920, 920);
    c.save();
    c.translate(hearth.x, hearth.y);
    paintHearth(c);
    c.restore();
  }

  paintings() {
    return [() => this.shades()];
  }

  /** @private The shadows of this round, dark and a little soft at the edge. */
  shades() {
    this.answer.forEach((name, i) => {
      const [paint, [x, y, w, h]] = ANIMALS[name];
      const k = Math.min(this.sheet.w * 0.62 / w, this.sheet.h * 0.74 / h);
      this.picture('shade' + i, [x - 6, y - 6, w + 12, h + 12], k, c => {
        paint(c);
        c.globalCompositeOperation = 'source-in';
        c.fillStyle = '#4a2c34';
        c.fillRect(x - 6, y - 6, w + 12, h + 12);
      })();
    });
    if (!this.pictures.bug) {
      this.picture('bug', [-120, -210, 240, 230], 1.5, c => {
        // the shadow of a ladybug
        c.fillStyle = '#4a2c34';
        c.beginPath();
        c.ellipse(0, -80, 100, 84, 0, 0, TAU);
        c.ellipse(0, -130, 56, 50, 0, 0, TAU);
        c.fill();
        draw(c, 'M-26 -170Q-40 -192 -58 -190M26 -170Q40 -192 58 -190', null, '#4a2c34', 9);
        for (const [px, py] of [[-60, -190], [60, -190]]) {
          c.beginPath();
          c.arc(px, py, 11, 0, TAU);
          c.fill();
        }
        draw(c, 'M-64 -20v18M64 -20v18', null, '#4a2c34', 24);
      })();
    }
  }

  /** @private */
  choose(name, button) {
    if (!this.started || this.done || this.held || this.game.ui.busy || this.found.includes(name)) return;
    const { ui } = this.game;
    if (!this.answer.includes(name)) {
      ui.markWrong(button);
      this.sound('oops');
      this.bubu.wonder();
      return;
    }
    this.found.push(name);
    this.sound(ANIMALS[name][2]);
    button.style.opacity = '.35';
    this.kids[0].cheer(1);
    const p = this.sheet;
    this.burst('star', p.x, p.y, 10, 240);
    if (this.found.length < this.answer.length) return;
    this.later(0.3, () => this.sound('collect', this.round));
    ui.holdChoices(true);
    if (this.round < ROUNDS - 1) {
      this.chat('iva', LINES[this.round]);
      this.hold(1.6, () => this.next());
      return;
    }
    // the last shadow is Bubu herself
    this.held = true;
    this.later(1.4, () => {
      ui.hideChoices();
      this.last = true;
      this.show = 0;
      this.bubu.wonder(2);
      this.chat('iva', 'Și asta cine e? O buburuză!');
      this.sound('giggle', 3);
      this.win(3.2);
    });
  }

  step(dt) {
    this.show = Math.min(1, this.show + dt * 2.2);
  }

  paint(c) {
    const { sheet, hearth } = this;
    const flick = Math.sin(this.time * 7) * 0.012 + Math.sin(this.time * 11.3) * 0.008;
    c.globalAlpha = 0.86 * this.show;
    if (this.last) this.stamp(c, 'bug', sheet.x, sheet.y + sheet.h * 0.4, 1 + flick);
    else {
      this.answer.forEach((name, i) => {
        const s = this.pictures['shade' + i];
        if (!s) return;
        const [x, y, w, h] = ANIMALS[name][1];
        const k = s.size;
        const flip = i ? -this.turned : this.turned;
        const lean = this.hard ? (i ? -0.12 : 0.1) : (this.round > 2 ? this.turned * 0.16 : 0);
        const dx = this.answer.length > 1 ? (i ? 60 : -60) : 0;
        c.save();
        c.translate(sheet.x + dx, sheet.y);
        c.rotate(lean + flick);
        c.scale(1 + flick * 2, 1 - flick);
        this.stamp(c, 'shade' + i, -(x + w / 2) * k * flip, -(y + h / 2) * k, flip);
        c.restore();
      });
    }
    c.globalAlpha = 1;
    drawFire(c, hearth.x, hearth.y - 4, 1.05, this.time);
    this.kids[0].draw(c);
    this.kids[1].draw(c);
    this.kids[2].draw(c);
    this.bubu.draw(c);
  }
}
