/**
 * @file The riddle of the group. The friends stand in a row, each with the
 * sign of their skill. Something is in the way; the child finds out who can
 * help, then shows where. Every step changes the picture (see riddles.js).
 */

import { clamp, easeInOut } from '../core/math.js';
import { Bubu, Kid } from '../art/actors.js';
import { THINGS } from '../art/things.js';
import { FRIENDS } from '../game/story.js';
import { Mission } from '../missions/mission.js';
import { RIDDLES } from './riddles.js';

/** The sign of every skill, from the small pictures. */
export const SKILLS = { luca: 'oar', ilinca: 'lamb', ghita: 'clay', sava: 'log', florica: 'toaca', ionut: 'climb', ana: 'lantern', mariuca: 'gap', matei: 'scroll' };

export class Riddle extends Mission {
  /**
   * @param {import('./scene.js').Game} game
   * @param {import('../game/story.js').Chapter} chapter
   * @param {string[]} group  the friends, the newest last
   */
  constructor(game, chapter, group) {
    super(game);
    this.notes = true;
    this.steps = chapter.riddle.steps;
    this.plan = RIDDLES[chapter.id];
    this.friends = group.map(who => new Kid(who, 0.5, ['wave', 'stepA', 'stepB']));
    /** Others of the village, hidden until they are called. */
    this.crowd = (this.plan.crowd || []).map(who => {
      const kid = new Kid(who, 0.46, ['stepA', 'stepB']);
      kid.hidden = true;
      return kid;
    });
    this.kids = this.friends.concat(this.crowd);
    this.bubu = new Bubu(116);
    this.things = {};
    for (const name of Object.keys(this.plan.things)) {
      const t = this.plan.things[name];
      this.things[name] = { name, x: 0, y: 0, k: t.k || 1, from: null, spot: t.spot, way: 1, seconds: 1, then: null, state: t.state, hidden: !!t.hidden, depth: t.depth || 0, riders: [], flip: 1 };
    }
    this.now = 0;
    /** The friend who was chosen well and waits to be shown the place. */
    this.chosen = null;
    this.wrong = 0;
    this.list = this.kids.concat(Object.keys(this.things).map(n => this.things[n]));
    this.ask();
  }

  get room() {
    return { wide: [1500, 780], tall: [900, 1360] };
  }

  /** A place written for both kinds of screen: [wide x, y, tall x, y]. */
  at(spot) {
    return this.tall ? { x: spot[2], y: spot[3] } : { x: spot[0], y: spot[1] };
  }

  arrange(tall) {
    const all = this.friends.concat(this.bubu);
    const rows = tall && all.length > 5 ? 2 : 1;
    const per = Math.ceil(all.length / rows);
    const wide = tall ? 850 : 1440;
    const step = Math.min(tall ? 205 : 170, wide / per);
    const size = tall ? Math.min(rows > 1 ? 0.57 : 0.68, step / 285) : 0.5;
    all.forEach((one, i) => {
      const row = Math.floor(i / per);
      const n = Math.min(per, all.length - row * per);
      one.seat = { x: (i % per - (n - 1) / 2) * step, y: (tall ? 652 : 372) - (rows - 1 - row) * 236 };
      one.size = one === this.bubu ? size * 232 : size;
      const place = one.spot ? this.at(one.spot) : one.seat;
      one.put(place.x, place.y);
    });
    this.crowd.forEach(kid => {
      if (kid.spot) {
        const p = this.at(kid.spot);
        kid.put(p.x, p.y);
      }
    });
  }

  scenery(c, e) {
    this.plan.scenery(c, e, spot => this.at(spot), this.tall);
  }

  paintings() {
    const jobs = [];
    for (const name of Object.keys(this.plan.things)) {
      const t = this.plan.things[name];
      for (const state of Object.keys(t.looks)) jobs.push(this.picture(`${name} ${state}`, t.looks[state][0], t.k || 1, t.looks[state][1]));
    }
    // the light of a lantern or a candle at night
    if (this.plan.over) {
      jobs.push(this.picture('halo', [-260, -260, 520, 520], 1, c => {
        const g = c.createRadialGradient(0, 0, 10, 0, 0, 260);
        g.addColorStop(0, 'rgba(255,226,140,.6)');
        g.addColorStop(0.4, 'rgba(255,206,110,.24)');
        g.addColorStop(1, 'rgba(255,200,100,0)');
        c.fillStyle = g;
        c.fillRect(-260, -260, 520, 520);
      }));
    }
    this.friends.forEach(f => jobs.push(this.picture('skill ' + f.who, [-36, -36, 72, 76], 1, c => {
      c.fillStyle = '#e5a72e';
      c.beginPath();
      c.arc(0, 2, 34, 0, 7);
      c.fill();
      c.fillStyle = '#d6ebc0';
      c.beginPath();
      c.arc(0, 0, 30, 0, 7);
      c.fill();
      c.scale(0.5, 0.5);
      THINGS[SKILLS[f.who]](c);
    })));
    return jobs;
  }

  /** @private What has to be solved now. */
  ask() {
    this.game.ui.showNote(this.steps[this.now].ask);
  }

  press(p) {
    const step = this.steps[this.now];
    const plan = this.plan.steps[this.now];
    if (this.bubu.hit(p)) {
      this.bubu.cheer();
      this.sound('hop');
      return;
    }
    // the row in front is touched first
    let friend = null;
    for (const f of this.friends) if (f.hit(p, 4) || Math.abs(p.x - f.x) < 44 && Math.abs(p.y - f.y + f.size * 300 + 40) < 44) friend = f;
    if (friend) {
      if (friend.who === step.who) {
        this.chosen = friend;
        this.sound('found');
        friend.cheer(1.2);
        this.game.ui.showNote('Da! Acum atinge locul care strălucește.');
      } else {
        this.chosen = null;
        this.wrong++;
        this.sound('oops');
        this.bubu.wonder();
        this.chat(friend.who, FRIENDS[friend.who].cannot);
        const mine = this.wrong;
        this.later(3.2, () => {
          if (mine === this.wrong && !this.chosen && !this.held && !this.done) this.ask();
        });
      }
      return;
    }
    if (!this.chosen) return;
    const spot = this.at(plan.spot);
    if (Math.abs(p.x - spot.x) > 130 || Math.abs(p.y - spot.y) > 130) return;
    this.go(this.chosen, plan, step);
  }

  /** @private The friend goes there and does what only they can do. */
  go(kid, plan, step) {
    this.held = true;
    this.chosen = null;
    this.wrong = 0;
    this.sound('hop');
    kid.speed = this.bubu.speed = 620;
    kid.spot = plan.stand;
    const stand = this.at(plan.stand);
    this.bubu.goTo(stand.x - (stand.x > 0 ? 100 : -100), stand.y + 16);
    kid.goTo(stand.x, stand.y, () => {
      kid.feel('glad', 1.4);
      plan.act(this, kid);
      this.later(plan.seconds, () => {
        this.sound('collect', this.now * 2);
        this.game.ui.showNote(step.done);
        kid.cheer();
        this.bubu.cheer();
        this.later(1.9, () => this.next(kid));
      });
    });
  }

  /** @private */
  next(kid) {
    kid.spot = null;
    kid.goTo(kid.seat.x, kid.seat.y);
    this.bubu.goTo(this.bubu.seat.x, this.bubu.seat.y);
    this.now++;
    if (this.now < this.steps.length) {
      this.ask();
      this.held = false;
      return;
    }
    this.game.ui.hideNote();
    this.win(2.6);
  }

  // ---------- what the steps can do with the things ----------

  /** @param {string} name @param {number[]} spot @param {number} seconds @param {() => void} [then] */
  slide(name, spot, seconds, then) {
    const t = this.things[name];
    t.from = t.spot;
    t.spot = spot;
    t.way = 0;
    t.seconds = seconds;
    t.then = then || null;
  }

  look(name, state) {
    const t = this.things[name];
    t.state = state;
    t.hidden = false;
  }

  hide(name) {
    this.things[name].hidden = true;
  }

  /** Stars and a sound at a thing. */
  shine(name, kind = 'star') {
    const p = this.at(this.things[name].spot);
    this.burst(kind, p.x, p.y - 50, 12, 240);
  }

  /** Somebody rides on a thing until told to get off (`off`). */
  ride(kid, name, dx, dy) {
    kid.goal = null;
    this.things[name].riders.push({ kid, dx, dy });
    kid.riding = true;
  }

  off(name) {
    this.things[name].riders.forEach(({ kid }) => {
      kid.riding = false;
      if (kid.spot || !kid.seat) return;
      kid.goTo(kid.seat.x, kid.seat.y);
    });
    this.things[name].riders.length = 0;
  }

  /** The others of the village come from one place to their own ones. @param {number[]} from @param {number[][]} spots */
  call(from, spots) {
    this.crowd.forEach((kid, i) => this.later(i * 0.35, () => {
      const p = this.at(from);
      kid.hidden = false;
      kid.put(p.x, p.y);
      kid.speed = 420;
      kid.spot = spots[i];
      const q = this.at(spots[i]);
      kid.goTo(q.x, q.y, () => kid.cheer());
    }));
  }

  step(dt) {
    for (const name of Object.keys(this.things)) {
      const t = this.things[name];
      if (t.way < 1) {
        t.way = clamp(t.way + dt / t.seconds, 0, 1);
        if (t.way === 1 && t.then) t.then();
      }
      const b = this.at(t.spot);
      if (t.way < 1 && t.from) {
        const a = this.at(t.from);
        const u = easeInOut(t.way);
        t.x = a.x + (b.x - a.x) * u;
        t.y = a.y + (b.y - a.y) * u;
      } else {
        t.x = b.x;
        t.y = b.y;
      }
      for (const r of t.riders) r.kid.put(t.x + r.dx, t.y + r.dy);
    }
  }

  paint(c) {
    const plan = this.plan.steps[this.now];
    if (this.started && !this.held && !this.done && plan) {
      if (this.chosen) {
        const p = this.at(plan.spot);
        this.glow(c, p.x, p.y, 1, plan.flat || 0.7);
      } else if (this.wrong > 1) {
        // after two misses the light shows who can help
        const f = this.friends.find(k => k.who === this.steps[this.now].who);
        this.glow(c, f.x, f.y, 0.8, 0.4);
      }
    }
    let bubu = false;
    for (const one of this.list) one.order = one.y + (one.depth || 0);
    this.list.sort((a, b) => a.order - b.order);
    for (const one of this.list) {
      if (!bubu && this.bubu.y < one.order) {
        this.bubu.draw(c);
        bubu = true;
      }
      if (one.hidden || one.riding) continue;
      if (one.riders) this.drawThing(c, one);
      else one.draw(c);
    }
    if (!bubu) this.bubu.draw(c);
    if (this.plan.over) this.plan.over(this, c);
    if (this.done) return;
    for (const f of this.friends) {
      if (f.hidden || f.riding || f.goal) continue;
      this.stamp(c, 'skill ' + f.who, f.x, f.y - f.size * 300 - 40 + Math.sin(this.time * 2 + f.seat.x) * 3, f === this.chosen ? 1.2 : 1);
    }
  }

  /** @private */
  drawThing(c, t) {
    this.stamp(c, `${t.name} ${t.state}`, t.x, t.y, t.flip);
    if (!t.riders.length) return;
    for (const r of t.riders) r.kid.draw(c, false);
    if (this.pictures[`${t.name} front`]) this.stamp(c, `${t.name} front`, t.x, t.y, t.flip);
  }
}
