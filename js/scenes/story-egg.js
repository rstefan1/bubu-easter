/**
 * @file The story egg: a big painted egg the child turns with a finger. The
 * pictures run around it like a ribbon; the strips near the edge are
 * narrower, so it looks round without any 3D.
 */

import { TAU, approach, clamp } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { ball, vertical } from '../art/colour.js';
import { eggPath, shade } from '../art/egg.js';
import { PAGES, PAGE_H, PAGE_W, paintPage } from '../art/gospel.js';
import { paintGlow } from '../art/signs.js';
import { drawSprite, makeSprite, releaseSprite } from '../core/offscreen.js';
import { Scene } from './scene.js';

/** One page is this much of a turn. */
const STEP = TAU / PAGES;
/** Strips the visible half of the egg is drawn with. */
const STRIPS = 44;

export class StoryEgg extends Scene {
  /** @param {import('./scene.js').Game} game @param {import('../game/story.js').Chapter} chapter */
  constructor(game, chapter) {
    super(game);
    this.pages = chapter.egg.pages;
    this.region = chapter.id;
    this.kid = new Kid(chapter.friend, 0.6, ['wow']);
    this.bubu = new Bubu(150);
    this.angle = 0;
    this.page = 0;
    this.speed = 0;
    this.seen = this.pages.map((_, i) => i === 0);
    this.held = null;
    this.ribbon = null;
    /** The egg as it was last turned, kept so a still egg is only copied. */
    this.face = null;
    this.faceAngle = NaN;
    game.ui.showPager({ onTurn: by => this.turn(by), onDone: () => this.started && this.finish() });
    game.ui.setPage(this.pages[0].title, this.pages[0].text, false);
    this.layout();
  }

  layout() {
    const f = this.game.ui.free();
    const w = f.right - f.left;
    const h = f.bottom - f.top;
    this.size = Math.min(h * 0.93, w * 1.02);
    this.at = { x: f.left + w * 0.5, y: f.top + h * 0.5 };
    this.table = this.at.y + this.size * 0.36;
    const r = this.size * 0.37;
    const small = w < this.size * 1.5;
    this.kid.size = this.size * (small ? 0.3 : 0.42) / 300;
    this.bubu.size = this.size * (small ? 0.25 : 0.34);
    const gap = small ? 0.86 : 1.28;
    this.kid.put(Math.max(f.left + 62 * this.kid.size, this.at.x - r * gap - 50 * this.kid.size), this.at.y + this.size * (small ? 0.53 : 0.5));
    this.bubu.put(Math.min(f.right - this.bubu.size * 0.58, this.at.x + r * gap + this.bubu.size * 0.4), this.at.y + this.size * (small ? 0.53 : 0.5));
  }

  jobs() {
    const { stage } = this.game;
    const k = this.size / PAGE_H;
    const pixels = Math.min(1.4, stage.pixelRatio * k);
    const jobs = this.kid.jobs(stage.pixelRatio);
    jobs.push(() => {
      releaseSprite(this.face);
      this.face = makeSprite(-0.42, -0.52, 0.84, 1.04, stage.pixelRatio * this.size, () => undefined);
      this.faceAngle = NaN;
    });
    jobs.push(() => {
      releaseSprite(this.ribbon);
      this.ribbon = makeSprite(0, 0, PAGE_W * PAGES, PAGE_H, pixels, () => undefined);
    });
    for (let i = 0; i < PAGES; i++) {
      jobs.push(() => {
        const c = this.ribbon.canvas.getContext('2d');
        c.save();
        c.translate(i * PAGE_W, 0);
        c.beginPath();
        c.rect(0, 0, PAGE_W, PAGE_H);
        c.clip();
        paintPage(c, this.region, i);
        c.restore();
      });
    }
    jobs.push(
      this.picture('shade', [-70, -72, 140, 144], this.size / 140, c => {
        eggPath(c, 140);
        c.clip();
        // painted bands close the egg above and below the pictures
        for (const s of [-1, 1]) {
          c.fillStyle = '#a02c38';
          c.beginPath();
          c.moveTo(-60, s * 52 + 4);
          c.quadraticCurveTo(0, s * 52 + 12, 60, s * 52 + 4);
          c.lineTo(60, s * 90);
          c.lineTo(-60, s * 90);
          c.fill();
          c.strokeStyle = '#ffe9b0';
          c.lineWidth = 2;
          c.setLineDash([4, 3]);
          c.beginPath();
          c.moveTo(-60, s * 55 + 4);
          c.quadraticCurveTo(0, s * 55 + 12, 60, s * 55 + 4);
          c.stroke();
          c.setLineDash([]);
        }
        shade(c, 140);
      }),
      this.picture('glow', [-100, -100, 200, 200], this.size / 420, paintGlow));
    return jobs;
  }

  paintBack(c, v) {
    // the room in the evening: a lime-washed wall, a woven rug, the table
    const { table } = this;
    const w = v.right - v.left;
    c.fillStyle = vertical(c, v.top, table, ['#6a5570', '#a98374', '#d9ac84']);
    c.fillRect(v.left, v.top, w, table - v.top + 4);
    const glow = c.createRadialGradient(this.at.x, this.at.y, this.size * 0.2, this.at.x, this.at.y, this.size * 1.1);
    glow.addColorStop(0, 'rgba(255,226,150,.75)');
    glow.addColorStop(1, 'rgba(255,214,140,0)');
    // the rug on the wall
    const rw = Math.min(w * 0.94, this.size * 1.9);
    const rx = this.at.x - rw / 2;
    const ry = this.at.y - this.size * 0.42;
    const rh = this.size * 0.62;
    c.fillStyle = '#7d2230';
    c.fillRect(rx, ry, rw, rh);
    const cells = Math.max(6, Math.round(rw / 74));
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < cells; i++) {
        const cx = rx + (i + 0.5) * rw / cells;
        const cy = ry + (row + 0.5) * rh / 3;
        for (const [s, colour] of [[32, ['#23355c', '#2f5d4a'][(i + row) % 2]], [21, '#e5a72e'], [11, '#f6e6c8']]) {
          c.fillStyle = colour;
          c.beginPath();
          c.moveTo(cx - s, cy);
          c.lineTo(cx, cy - s);
          c.lineTo(cx + s, cy);
          c.lineTo(cx, cy + s);
          c.fill();
        }
      }
    }
    c.fillStyle = '#f0d9b0';
    for (let x = rx; x < rx + rw; x += 9) c.fillRect(x, ry + rh, 3, 16);
    c.fillStyle = glow;
    c.fillRect(v.left, v.top, w, v.bottom - v.top);
    // the table with its cloth
    c.fillStyle = vertical(c, table, v.bottom, ['#fffaf0', '#efe0cb', '#d6bfa4']);
    c.fillRect(v.left, table, w, v.bottom - table);
    for (let x = v.left; x < v.right; x += 26) {
      for (const [dy, s, colour] of [[14, 7, '#c42b3a'], [30, 4, '#23355c']]) {
        c.fillStyle = colour;
        c.beginPath();
        c.moveTo(x - s, table + dy);
        c.lineTo(x, table + dy - s);
        c.lineTo(x + s, table + dy);
        c.lineTo(x, table + dy + s);
        c.fill();
      }
    }
    // the shadow of the egg, and its stand
    const { x, y } = this.at;
    c.fillStyle = 'rgba(70,40,50,.3)';
    c.beginPath();
    c.ellipse(x, y + this.size * 0.5, this.size * 0.27, this.size * 0.045, 0, 0, TAU);
    c.fill();
    c.fillStyle = ball(c, x, y + this.size * 0.47, this.size * 0.2, '#d6a670', '#8a5a34');
    c.beginPath();
    c.ellipse(x, y + this.size * 0.475, this.size * 0.17, this.size * 0.04, 0, 0, TAU);
    c.fill();
  }

  /** Turns the egg by a page. @param {number} by */
  turn(by) {
    if (!this.started) return;
    this.page += by;
    this.game.audio.effect('whoosh');
  }

  down(p) {
    if (!this.started) return;
    if (this.bubu.hit(p)) {
      this.bubu.cheer();
      this.game.audio.effect('hop');
      return;
    }
    if (Math.abs(p.x - this.at.x) < this.size * 0.45) this.held = { x: p.x, angle: this.angle };
  }

  move(p) {
    if (this.held && this.game.input.down) this.angle = this.held.angle - (p.x - this.held.x) / (this.size * 0.37);
  }

  up(p) {
    if (!this.held) return;
    const moved = this.angle - this.held.angle;
    this.held = null;
    // a short push is enough to come to the next page
    const from = Math.round(this.angle / STEP - moved / STEP);
    this.page = Math.abs(moved) > STEP * 0.18 ? from + Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved) / STEP)) : from;
  }

  update(dt) {
    this.kid.update(dt);
    this.bubu.update(dt);
    if (!this.held) this.angle = approach(this.angle, this.page * STEP, 6, dt);
    const now = ((Math.round(this.angle / STEP) % PAGES) + PAGES) % PAGES;
    if (now === this.shown) return;
    const first = this.shown === undefined;
    this.shown = now;
    const page = this.pages[now];
    if (!this.seen[now]) {
      this.game.audio.effect('flower', now);
      this.kid.feel('wow', 1.4);
      this.bubu.wonder();
    }
    this.seen[now] = true;
    if (!first) this.game.ui.setPage(page.title, page.text, this.seen.every(Boolean));
  }

  /** @private Draws the egg as it is turned now. */
  paintFace() {
    const { canvas } = this.face;
    const c = canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    const k = canvas.width / (0.84 * this.size);
    c.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height / 2);
    const h = this.size;
    const r = h * 0.385;
    if (this.ribbon) {
      const strip = this.ribbon.canvas;
      const all = strip.width;
      c.save();
      eggPath(c, h);
      c.clip();
      for (let i = 0; i < STRIPS; i++) {
        const u0 = i / STRIPS * 2 - 1;
        const u1 = (i + 1) / STRIPS * 2 - 1;
        const a0 = this.angle + Math.asin(clamp(u0, -1, 1)) + STEP / 2;
        const a1 = this.angle + Math.asin(clamp(u1, -1, 1)) + STEP / 2;
        let sx = (a0 / TAU % 1 + 1) % 1 * all;
        const sw = Math.max(1, (a1 - a0) / TAU * all);
        if (sx + sw > all) sx = all - sw;
        c.drawImage(strip, sx, 0, sw, strip.height, u0 * r, -h / 2, (u1 - u0) * r + 0.8, h);
      }
      c.restore();
    }
    this.stamp(c, 'shade', 0, 0);
  }

  draw(c) {
    if (this.face) {
      if (Math.abs(this.angle - this.faceAngle) > 0.0004 || Number.isNaN(this.faceAngle)) {
        this.paintFace();
        this.faceAngle = this.angle;
      }
      const s = this.size;
      drawSprite(c, this.face, this.at.x, this.at.y, s);
    }
    this.kid.draw(c);
    this.bubu.draw(c);
    this.game.particles.draw(c);
  }

  dispose() {
    super.dispose();
    this.kid.dispose();
    releaseSprite(this.ribbon);
    releaseSprite(this.face);
  }
}
