/** @file The title: Bubu among her friends, on the shore, with painted eggs in the grass. */

import { Bubu, Kid } from '../art/actors.js';
import { millAt, paintDelta } from '../art/delta.js';
import { paintEgg, paintPlainEgg } from '../art/egg.js';
import { LIGHTS, paintMeadow, paintWillow } from '../art/nature.js';
import { paintSails } from '../art/village.js';
import { Scene } from './scene.js';

export class TitleScene extends Scene {
  constructor(game) {
    super(game);
    this.kids = ['viorica', 'luca', 'margareta', 'toma'].map(who => new Kid(who, 0.8, ['wave']));
    this.bubu = new Bubu(200);
    this.layout();
    this.wave(1.2);
  }

  layout() {
    const { stage, ui } = this.game;
    const v = this.view;
    const buttons = ui.titleView.querySelector('.title__buttons').getBoundingClientRect().top;
    const h1 = ui.titleView.querySelector('h1').getBoundingClientRect().bottom;
    this.ground = stage.toStage(0, buttons).y - 14;
    const room = this.ground - stage.toStage(0, h1).y;
    this.horizon = stage.upright ? this.ground - 560 : this.ground - 330;
    this.shore = this.horizon + (stage.upright ? 150 : 90);
    const size = Math.min(stage.upright ? 0.95 : 0.9, room / 330);
    const cx = (v.left + v.right) / 2;
    const places = stage.upright ? [-330, -160, 165, 330] : [-470, -245, 245, 470];
    this.kids.forEach((kid, i) => {
      kid.size = size * (i % 3 ? 1 : 0.9);
      kid.put(cx + places[i] * (stage.upright ? 1 : size + 0.1), this.ground - (i % 3 ? 26 : 52) - (stage.upright && i % 3 ? 90 : 0));
    });
    this.bubu.size = 235 * size;
    this.bubu.put(cx, this.ground);
  }

  jobs() {
    const pixels = this.game.stage.pixelRatio;
    return this.kids.reduce((all, kid) => all.concat(kid.jobs(pixels)), [])
      .concat(this.picture('sails', [-100, -100, 200, 200], 0.62, paintSails));
  }

  paintBack(c, v) {
    const { horizon, shore, ground } = this;
    paintDelta(c, v, { horizon, shore, mill: true });
    paintWillow(c, v.left + 110, shore + 70, 330, 'title');
    paintWillow(c, v.right - 90, shore + 90, 370, 'title2');
    paintMeadow(c, { x0: v.left, y0: shore + 20, x1: v.right, y1: v.bottom }, Math.round((v.right - v.left) * (v.bottom - shore) / 6500), LIGHTS.day, 'title');
    const cx = (v.left + v.right) / 2;
    const eggs = this.game.stage.upright ? [[-395, 40, 0.8], [-255, 62, 0.62], [240, 60, 0.7], [385, 34, 0.86]] : [[-600, -4, 0.85], [-350, 26, 0.62], [352, 24, 0.68], [590, -8, 0.9]];
    eggs.forEach(([x, y, k], i) => {
      c.save();
      c.translate(cx + x, ground + y);
      c.fillStyle = 'rgba(40,70,40,.25)';
      c.beginPath();
      c.ellipse(0, 0, 46 * k, 9 * k, 0, 0, 7);
      c.fill();
      c.rotate([-0.16, 0.12, -0.1, 0.18][i]);
      c.scale(k, k);
      c.translate(0, -68);
      if (i === 1 || i === 2) paintPlainEgg(c, i === 1 ? '#c8323e' : '#e0a22c');
      else paintEgg(c, 'dobrogea', [true, true, true]);
      c.restore();
    });
  }

  /** The children wave in turn. @private */
  wave(after) {
    this.later(after, () => {
      const kid = this.kids[Math.floor(Math.random() * this.kids.length)];
      kid.feel('wave', 1.6);
      if (Math.random() < 0.5) kid.jump();
      else this.bubu.cheer();
      this.wave(1.6 + Math.random() * 1.6);
    });
  }

  down(p) {
    if (this.bubu.hit(p)) {
      this.bubu.cheer();
      this.game.audio.effect('hop');
      return;
    }
    const kid = this.kids.find(k => k.hit(p));
    if (!kid) return;
    kid.cheer();
    this.game.audio.effect('giggle', this.kids.indexOf(kid));
  }

  update(dt) {
    this.kids.forEach(k => k.update(dt));
    this.bubu.update(dt);
  }

  draw(c) {
    const m = millAt(this.view, this.horizon);
    this.stamp(c, 'sails', m.x, m.y - 125 * m.k, 1, this.time * 0.5);
    this.kids.forEach(k => k.draw(c));
    this.bubu.draw(c);
    this.game.particles.draw(c);
  }

  dispose() {
    super.dispose();
    this.kids.forEach(k => k.dispose());
  }
}
