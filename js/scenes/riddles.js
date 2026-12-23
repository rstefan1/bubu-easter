/**
 * @file The riddles of the chapters: the picture of each one, the things in
 * it and what every friend does there. Places are written for both kinds of
 * screen: [x, y on a wide one, x, y on an upright one]; the friends stand in
 * the lower part.
 */

import { paintHen, paintLamb, paintDonkey } from '../art/animals.js';
import { LIGHTS, paintReeds, paintWater } from '../art/nature.js';
import { paintHome, paintLand, paintParish, paintStars, paintTable, plant } from '../art/regions.js';
import { draw, THINGS } from '../art/things.js';
import { paintBasket, paintBoat, paintFence } from '../art/village.js';
import { paintCart, paintGarland, paintGate, paintLog, paintPlate, paintPole, paintToaca } from '../art/yard.js';

/** @typedef {[number, number, number, number]} Spot */

/** Paints something in its place. @param {(c: CanvasRenderingContext2D) => void} paint */
function put(c, p, k, paint) {
  c.save();
  c.translate(p.x, p.y);
  c.scale(k, k);
  paint(c);
  c.restore();
}

/** A pond or a river: the outline is a path, the bank is a band round it. */
function pool(c, e, light, d) {
  const path = new Path2D(d);
  c.strokeStyle = light === LIGHTS.night ? '#5a5a5a' : '#d9c48a';
  c.lineWidth = 24;
  c.lineJoin = 'round';
  c.stroke(path);
  c.save();
  c.clip(path);
  paintWater(c, e, -460, 420, light, true);
  c.restore();
}

/** A river that comes from far away at (x, y), passes (bx, by) and leaves on the right. @param {number} w  how wide it is near us */
const river = (e, x, y, bx, by, w) => {
  const h = w / 2;
  const out = e.right + 40;
  return `M${x - w * 0.09} ${y}C${x - w * 0.2} ${(y + by) / 2 - 20} ${bx - h * 1.1} ${by - h} ${bx - h} ${by}C${bx - h} ${by + w * 1.05} ${bx + h * 1.6} ${by + w * 0.95} ${out} ${by + w * 0.98}V${by + w * 0.42}C${bx + h * 3} ${by + w * 0.42} ${bx + h} ${by + w * 0.34} ${bx + h} ${by}C${bx + h * 0.9} ${by - h} ${x + w * 0.2} ${(y + by) / 2 - 20} ${x + w * 0.09} ${y}Z`;
};

/** A trodden path. */
const path = (c, d, w = 54, colour = 'rgba(226,205,150,.8)') => draw(c, d, null, colour, w);

const at = (c, x, y, k, paint) => put(c, { x, y }, k, paint);

const LAMB = [-92, -140, 184, 148];
const HEN = [-92, -146, 184, 152];
const BOAT = [-172, -100, 344, 116];
const boatLooks = rim => ({ back: [BOAT, c => paintBoat(c, rim, 'back')], front: [BOAT, c => paintBoat(c, rim, 'front')], all: [BOAT, c => paintBoat(c, rim)] });
const TOACA = [-160, -230, 320, 246];

/** A boat goes for something and comes back with it. */
function sail(r, kid, there, seconds, then) {
  r.look('boat', 'back');
  r.ride(kid, 'boat', -50, -4);
  r.sound('splash');
  for (let i = 0; i < 3; i++) r.later(i * seconds / 3, () => r.sound('row'));
  r.slide('boat', there, seconds, then);
}

/** @type {Record<string, {things: Record<string, any>, steps: any[], crowd?: string[], scenery: (c: CanvasRenderingContext2D, e: any, at: (s: Spot) => {x: number, y: number}, tall: boolean) => void, over?: (r: any, c: CanvasRenderingContext2D) => void}>} */
export const RIDDLES = {
  // the lamb on the island
  muntenia: {
    things: {
      boat: { looks: boatLooks('#2f77b8'), k: 0.86, spot: [-330, 74, -190, 130], state: 'all' },
      lamb: { looks: { one: [LAMB, c => paintLamb(c)] }, k: 0.62, spot: [250, -76, 130, -190], state: 'one' },
    },
    steps: [
      {
        spot: [-330, 60, -190, 110], stand: [-400, 128, -250, 214], seconds: 3.2,
        act(r, kid) {
          sail(r, kid, [60, 6, -20, -60], 2.8, () => {
            r.sound('splash');
            r.sound('baa');
          });
          kid.spot = [60, 6, -20, -60];
        },
      },
      {
        spot: [250, -110, 130, -220], stand: [-230, 150, -90, 246], seconds: 3.6,
        act(r) {
          r.sound('baa');
          r.later(0.8, () => {
            r.sound('hop');
            r.slide('lamb', [90, -14, 20, -82], 0.6, () => {
              r.sound('baa');
              r.look('boat', 'all');
              r.slide('boat', [-330, 74, -190, 130], 2, () => r.sound('splash'));
              r.slide('lamb', [-310, 52, -160, 106], 2, () => r.slide('lamb', [-150, 148, 30, 246], 0.5, () => { r.shine('lamb'); r.off('boat'); }));
            });
          });
        },
      },
    ],
    scenery(c, e, p, tall) {
      const horizon = tall ? -430 : -205;
      paintLand(c, e, { region: 'muntenia', horizon, sunX: 0.3, sunY: 0.4, far: true });
      if (tall) at(c, -250, -350, 0.8, cc => paintHome(cc, 'muntenia', 'r'));
      else at(c, -560, -120, 0.9, cc => paintHome(cc, 'muntenia', 'r'));
      const [x, y, rx, ry] = tall ? [20, -110, 400, 230] : [80, -30, 520, 118];
      pool(c, e, LIGHTS.day, `M${x - rx} ${y}C${x - rx} ${y - ry * 1.2} ${x - rx * 0.4} ${y - ry} ${x} ${y - ry}C${x + rx * 0.5} ${y - ry} ${x + rx} ${y - ry * 0.9} ${x + rx} ${y}C${x + rx} ${y + ry * 1.1} ${x + rx * 0.4} ${y + ry} ${x} ${y + ry}C${x - rx * 0.6} ${y + ry} ${x - rx} ${y + ry} ${x - rx} ${y}Z`);
      const isle = tall ? { x: 130, y: -190 } : { x: 250, y: -80 };
      draw(c, `M${isle.x - 150} ${isle.y + 10}Q${isle.x - 90} ${isle.y - 34} ${isle.x} ${isle.y - 32}Q${isle.x + 110} ${isle.y - 32} ${isle.x + 150} ${isle.y + 10}Q${isle.x + 60} ${isle.y + 44} ${isle.x - 40} ${isle.y + 38}Q${isle.x - 120} ${isle.y + 34} ${isle.x - 150} ${isle.y + 10}Z`, '#93c45a', '#d9c48a', 12);
      plant(c, 'muntenia', isle.x + 86, isle.y + 2, 190, 'isle');
      paintReeds(c, x - rx + 70, y - ry * 0.5, 90, 110, 'r1');
      paintReeds(c, x + rx - 60, y + ry * 0.5, 110, 120, 'r2');
    },
  },
  // the cracked jug
  oltenia: {
    things: {
      donkey: { looks: { one: [[-125, -205, 270, 212], c => paintDonkey(c, '#c42b3a')] }, k: 0.82, spot: [560, -110, 290, -290], state: 'one' },
      jug: { looks: { cracked: [[-54, -52, 110, 104], c => { THINGS.jug(c); draw(c, 'M-4 -40L6 -18L-10 -2L4 14L-6 32', null, '#2a1010', 6); draw(c, 'M22 44Q40 52 56 46', null, '#d9b03a', 7); }], whole: [[-54, -52, 110, 104], THINGS.jug] }, k: 1.05, spot: [-60, 70, -60, 40], state: 'cracked', depth: 60 },
    },
    steps: [
      {
        spot: [-60, 70, -60, 40], stand: [-170, 118, -180, 100], seconds: 2,
        act(r) {
          for (let i = 0; i < 3; i++) r.later(i * 0.5, () => { r.sound('bubble'); r.burst('drop', r.things.jug.x, r.things.jug.y, 5, 120); });
          r.later(1.6, () => { r.look('jug', 'whole'); r.shine('jug'); });
        },
      },
      {
        spot: [560, -170, 290, -340], stand: [170, 130, 120, 130], seconds: 5.4,
        act(r) {
          r.sound('bray');
          r.things.donkey.flip = -1;
          r.slide('donkey', [40, 96, 50, 66], 2, () => {
            r.sound('hop');
            r.slide('jug', [52, -22, 60, -52], 0.5, () => {
              r.things.jug.depth = 140;
              r.slide('donkey', [-470, 20, -270, -170], 2.4);
              r.slide('jug', [-458, -98, -258, -288], 2.4, () => { r.sound('bray'); r.shine('jug'); });
            });
          });
        },
      },
    ],
    scenery(c, e, p, tall) {
      paintLand(c, e, { region: 'oltenia', horizon: tall ? -430 : -200, sunX: 0.7, sunY: 0.4 });
      const home = tall ? { x: -240, y: -230 } : { x: -500, y: -50 };
      path(c, tall ? 'M-250 -200Q-40 -60 -40 90Q60 -100 320 -290' : 'M-480 -20Q-200 100 0 110Q320 60 600 -90');
      put(c, home, tall ? 1.05 : 1.15, cc => paintHome(cc, 'oltenia', 'r'));
      plant(c, 'oltenia', home.x + (tall ? 210 : -240), home.y + 30, 260, 'r1');
      plant(c, 'oltenia', tall ? 400 : 330, tall ? -330 : -140, 200, 'r2');
      // the stump the jug stands on
      const s = p([-60, 118, -60, 88]);
      at(c, s.x, s.y, 1, cc => {
        draw(cc, 'M-50 0Q-40 -8 -40 -34H40Q40 -8 52 0Q0 14 -50 0Z', '#7a5232');
        draw(cc, 'M-40 -34a40 11 0 1 0 80 0a40 11 0 1 0 -80 0Z', '#e2bd84', '#8a5a34', 4);
      });
    },
  },
  // the broken bridge
  banat: {
    things: {
      log: { looks: { bare: [[-170, -40, 340, 48], c => paintLog(c, 300)], clay: [[-170, -52, 340, 78], c => paintLog(c, 300, true)] }, k: 1.1, spot: [-330, 110, -190, 210], state: 'bare', depth: -40 },
      ewe: { looks: { one: [LAMB, c => paintLamb(c)] }, k: 0.62, spot: [-560, 10, -330, 60], state: 'one' },
      lamb: { looks: { one: [LAMB, c => paintLamb(c)] }, k: 0.5, spot: [-470, 46, -240, 96], state: 'one' },
      dark: { looks: { one: [LAMB, c => paintLamb(c, true)] }, k: 0.56, spot: [-400, -14, -360, -30], state: 'one' },
    },
    steps: [
      {
        spot: [-330, 90, -190, 190], stand: [-520, 128, -370, 236], seconds: 2,
        act(r) {
          r.sound('knock');
          r.slide('log', [40, 50, 30, 60], 1.6, () => { r.sound('knock'); r.shine('log', 'leaf'); });
        },
      },
      {
        spot: [40, 40, 30, 50], stand: [-150, 118, -170, 140], seconds: 1.8,
        act(r) {
          for (let i = 0; i < 3; i++) r.later(i * 0.45, () => r.sound('bubble'));
          r.later(1.3, () => { r.look('log', 'clay'); r.shine('log'); });
        },
      },
      {
        spot: [-470, 0, -300, 40], stand: [290, 118, 290, 160], seconds: 4.8,
        act(r) {
          [['lamb', [330, 30, 230, 20]], ['ewe', [430, -14, 330, -30]], ['dark', [530, 36, 370, 70]]].forEach(([name, end], i) => r.later(i * 1.1, () => {
            r.sound('baa');
            r.slide(name, [-120, 34, -120, 40], 0.7, () => r.slide(name, [200, 26, 180, 34], 1.1, () => r.slide(name, end, 0.6, () => r.shine(name, 'leaf'))));
          }));
        },
      },
    ],
    scenery(c, e, p, tall) {
      paintLand(c, e, { region: 'banat', horizon: tall ? -430 : -205, sunX: 0.24, sunY: 0.4, far: true });
      if (tall) at(c, 260, -300, 0.95, cc => paintHome(cc, 'banat', 'r'));
      else at(c, 540, -110, 1, cc => paintHome(cc, 'banat', 'r'));
      pool(c, e, LIGHTS.day, tall ? river(e, -60, -408, 30, 60, 220) : river(e, -40, -184, 40, 30, 170));
      paintReeds(c, tall ? 190 : 220, tall ? -170 : -50, 80, 110, 'b1');
      if (tall) at(c, -170, -240, 0.7, cc => paintFence(cc, 150, 'r'));
      else at(c, -640, -70, 0.9, cc => paintFence(cc, 330, 'r'));
      plant(c, 'banat', tall ? -390 : -700, tall ? -180 : -30, 280, 'r1');
    },
  },
  // the road to the church
  crisana: {
    crowd: ['traian', 'lia', 'iva', 'petru', 'stanca'],
    things: {
      cart: { looks: { one: [[-160, -216, 344, 230], c => paintCart(c)] }, k: 0.95, spot: [40, 60, 0, 0], state: 'one' },
      toaca: { looks: { one: [TOACA, paintToaca] }, k: 0.66, spot: [330, -30, -210, -170], state: 'one' },
    },
    steps: [
      {
        spot: [40, -30, 0, -80], stand: [230, 100, 200, 60], seconds: 2.4,
        act(r) {
          r.sound('knock');
          for (let i = 0; i < 4; i++) r.later(0.3 + i * 0.4, () => r.sound('knock'));
          r.slide('cart', [-330, 0, -270, 60], 2.1, () => r.shine('cart', 'leaf'));
        },
      },
      {
        spot: [330, -100, -210, -240], stand: [200, 40, -90, -90], seconds: 5,
        act(r) {
          [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1].forEach((n, i) => r.later(i * 0.22, () => r.sound('toaca', n)));
          r.call([-100, 190, 0, 230], [[420, 60, 40, -120], [500, 30, 130, -150], [580, 70, 220, -120], [660, 40, 310, -150], [500, 110, 370, -90]]);
        },
      },
    ],
    scenery(c, e, p, tall) {
      paintLand(c, e, { region: 'crisana', horizon: tall ? -430 : -205, light: LIGHTS.evening, sunX: 0.3, sunY: 0.6, far: true });
      path(c, tall ? 'M-20 300Q-40 60 60 -60T230 -220' : 'M-40 260Q-60 100 180 70T540 -40', 92);
      if (tall) at(c, 240, -230, 1.05, cc => paintParish(cc, 'crisana'));
      else at(c, 580, -50, 1.1, cc => paintParish(cc, 'crisana'));
      if (tall) at(c, -290, -330, 0.75, cc => paintHome(cc, 'crisana', 'r'));
      else at(c, -540, -90, 1, cc => paintHome(cc, 'crisana', 'r'));
      plant(c, 'crisana', tall ? 400 : -300, tall ? 90 : -120, 220, 'r1');
    },
  },
  // flowers for the church
  maramures: {
    things: {
      boat: { looks: boatLooks('#3f7850'), k: 0.8, spot: [60, 78, -90, 96], state: 'all' },
      basket: { looks: { one: [[-90, -150, 180, 166], c => { paintBasket(c); for (let i = 0; i < 7; i++) at(c, -56 + i * 19, -104 - (i % 3) * 13, 0.42, THINGS.blossom); }] }, k: 0.5, spot: [-430, -150, -285, -230], state: 'one', depth: 400 },
    },
    steps: [
      {
        spot: [-430, -170, -285, -250], stand: [-480, 118, -320, 180], seconds: 3.2,
        act(r, kid) {
          r.sound('rustle');
          const top = r.at([-430, -70, -285, -150]);
          kid.speed = 260;
          kid.goTo(top.x, top.y, () => {
            r.sound('rustle');
            const down = r.at([-420, 118, -270, 180]);
            kid.goTo(down.x, down.y);
            r.slide('basket', [-350, 118, -200, 190], 1, () => { r.shine('basket', 'petal'); r.sound('hop'); });
          });
        },
      },
      {
        spot: [60, 60, -90, 80], stand: [-60, 118, -180, 150], seconds: 4.6,
        act(r, kid) {
          r.slide('basket', [104, 66, -46, 84], 0.7, () => {
            r.sound('splash');
            sail(r, kid, [330, -30, 130, -70], 2.4, () => r.slide('basket', [500, -40, 250, -140], 0.8, () => r.shine('basket', 'petal')));
            r.slide('basket', [374, -42, 174, -82], 2.4);
            kid.spot = [400, 20, 190, -40];
            r.later(2.6, () => { r.off('boat'); r.look('boat', 'all'); });
          });
        },
      },
    ],
    scenery(c, e, p, tall) {
      paintLand(c, e, { region: 'maramures', horizon: tall ? -430 : -205, light: LIGHTS.cloudy, sunX: 0.3, sunY: 0.4 });
      if (tall) at(c, 260, -210, 0.95, cc => paintParish(cc, 'maramures'));
      else at(c, 590, -60, 1, cc => paintParish(cc, 'maramures'));
      pool(c, e, LIGHTS.cloudy, tall ? `M${e.left - 40} -160C-200 -170 -60 -110 40 -60S300 30 ${e.right + 40} 40V160C300 150 120 180 -40 160S-300 -40 ${e.left - 40} -50Z` : river(e, 60, -184, 200, 10, 190));
      // the tree with the basket
      const t = p([-430, 100, -285, 160]);
      plant(c, 'banat', t.x, t.y, tall ? 420 : 340, 'r1');
      plant(c, 'maramures', tall ? 410 : -690, tall ? 320 : 60, 330, 'r2');
      if (!tall) at(c, -640, -110, 0.8, cc => paintHome(cc, 'maramures', 'r'));
    },
  },
  // the dark path
  bucovina: {
    things: {
      fir: { looks: { one: [[-215, -100, 420, 120], c => { c.save(); c.translate(-190, -34); c.rotate(Math.PI / 2 - 0.06); plant(c, 'bucovina', 0, 0, 380, 'fallen'); c.restore(); }] }, spot: [-30, 104, 0, 130], state: 'one', depth: -20 },
      pole: { looks: { bare: [[-46, -256, 136, 270], c => paintPole(c, '')], dark: [[-46, -256, 136, 270], c => paintPole(c, 'dark')], lit: [[-46, -256, 136, 270], c => paintPole(c, 'lit')] }, k: 1.05, spot: [150, 40, 80, 0], state: 'bare' },
      lantern: { looks: { one: [[-40, -60, 80, 104], c => { draw(c, 'M-14 -34Q0 -56 14 -34M-28 -22L-16 -36H16L28 -22Z', '#54485a', '#4a3f52', 4); draw(c, 'M-22 -22H22V30H-22Z', '#6f7a96', '#4a3f52', 5); draw(c, 'M-28 30H28V40H-28Z', '#4a3f52'); }] }, k: 0.86, spot: [250, 96, 190, 110], state: 'one' },
    },
    steps: [
      {
        spot: [-30, 80, 0, 110], stand: [130, 140, 200, 190], seconds: 2.2,
        act(r) {
          r.sound('knock');
          r.later(0.4, () => r.sound('rustle'));
          r.slide('fir', [-500, 60, -330, 60], 1.9, () => r.shine('fir', 'leaf'));
        },
      },
      {
        spot: [190, -110, 120, -160], stand: [230, 90, 170, 60], seconds: 2.6,
        act(r, kid) {
          r.sound('rustle');
          const top = r.at([170, -70, 100, -110]);
          kid.speed = 260;
          r.slide('lantern', [208, -140, 138, -180], 1.1, () => { r.hide('lantern'); r.look('pole', 'dark'); r.sound('knock'); });
          kid.goTo(top.x, top.y, () => {
            const down = r.at([250, 96, 190, 80]);
            kid.goTo(down.x, down.y);
          });
        },
      },
      {
        spot: [208, -140, 138, -180], stand: [90, 110, 20, 90], seconds: 2,
        act(r) {
          r.later(0.6, () => { r.look('pole', 'lit'); r.sound('flame', 2); r.burst('glow', r.at([208, -140, 138, -180]).x, r.at([208, -140, 138, -180]).y, 16, 260, 1); });
        },
      },
    ],
    over(r, c) {
      if (r.things.pole.state !== 'lit') return;
      const p = r.at([208, -140, 138, -180]);
      r.stamp(c, 'halo', p.x, p.y, 1 + Math.sin(r.time * 7) * 0.02);
    },
    scenery(c, e, p, tall) {
      const horizon = tall ? -430 : -205;
      paintLand(c, e, { region: 'bucovina', horizon, light: LIGHTS.night, sunX: 0.74, sunY: 0.32, far: true });
      paintStars(c, e, horizon);
      path(c, tall ? 'M0 320Q-30 120 40 20T190 -200' : 'M-60 300Q-60 120 120 70T500 -40', 96, 'rgba(150,140,120,.55)');
      if (tall) at(c, 250, -220, 1, cc => paintParish(cc, 'bucovina'));
      else at(c, 580, -50, 1.05, cc => paintParish(cc, 'bucovina'));
      plant(c, 'bucovina', tall ? -370 : -650, tall ? -130 : 0, 400, 'r1');
      plant(c, 'bucovina', tall ? -230 : -470, tall ? -230 : -90, 320, 'r2');
      plant(c, 'bucovina', tall ? -120 : -260, tall ? -310 : -130, 260, 'r3');
    },
  },
  // the locked gate
  moldova: {
    crowd: ['costache', 'catinca', 'lenuta', 'domnica', 'casian', 'ileana'],
    things: {
      left: { looks: { one: [[-10, -96, 640, 110], c => paintFence(c, 600, 'left')] }, k: 1.05, spot: [-650, 40, -480, 60], state: 'one' },
      gate: { looks: { closed: [[-136, -234, 272, 248], c => paintGate(c, 0)], open: [[-136, -234, 272, 248], c => paintGate(c, 1)] }, k: 0.95, spot: [110, 40, 230, 60], state: 'closed' },
      right: { looks: { one: [[-10, -96, 640, 110], c => paintFence(c, 600, 'right')] }, k: 1.05, spot: [220, 40, 340, 60], state: 'one' },
      toaca: { looks: { one: [TOACA, paintToaca] }, k: 0.6, spot: [560, 130, 250, 210], state: 'one' },
    },
    steps: [
      {
        spot: [-190, 30, -200, 50], stand: [-190, 118, -200, 150], seconds: 4,
        act(r, kid) {
          r.sound('rustle');
          kid.hidden = true;
          r.later(0.8, () => {
            kid.hidden = false;
            const inside = r.at([-150, -20, -160, 0]);
            kid.put(inside.x, inside.y);
            r.sound('hop');
            const g = r.at([60, -10, 190, 10]);
            kid.speed = 340;
            kid.goTo(g.x, g.y, () => { r.look('gate', 'open'); r.sound('knock'); r.shine('gate'); });
          });
          kid.spot = [60, -10, 190, 10];
        },
      },
      {
        spot: [560, 60, 250, 140], stand: [430, 140, 100, 220], seconds: 5.4,
        act(r) {
          [0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1].forEach((n, i) => r.later(i * 0.2, () => r.sound('toaca', n)));
          r.call([110, 160, 230, 170], [[-420, -50, -330, -60], [-300, -84, -210, -110], [-160, -60, -90, -70], [-250, -20, -190, -20], [-60, -90, 30, -120], [-370, -10, -310, -10]]);
        },
      },
    ],
    scenery(c, e, p, tall) {
      paintLand(c, e, { region: 'moldova', horizon: tall ? -430 : -205, sunX: 0.7, sunY: 0.4, far: true });
      path(c, tall ? 'M230 330V-60' : 'M110 330V-70', 80);
      if (tall) at(c, -230, -260, 1, cc => paintHome(cc, 'moldova', 'r'));
      else at(c, -560, -100, 1.05, cc => paintHome(cc, 'moldova', 'r'));
      if (tall) at(c, 250, -270, 0.8, cc => paintParish(cc, 'moldova'));
      else at(c, 540, -100, 0.95, cc => paintParish(cc, 'moldova'));
      plant(c, 'moldova', tall ? 60 : -290, tall ? -320 : -130, 230, 'r1');
      // the narrow place under the fence
      const g = p([-190, 42, -200, 62]);
      draw(c, `M${g.x - 52} ${g.y}Q${g.x} ${g.y + 34} ${g.x + 52} ${g.y}Z`, '#8a6a44');
    },
  },
  // the long table: everybody does what they know best
  transilvania: {
    crowd: ['crina', 'horia', 'margareta', 'toma'],
    things: {
      gate: { looks: { closed: [[-136, -234, 272, 248], c => paintGate(c, 0)], open: [[-136, -234, 272, 248], c => paintGate(c, 1)] }, k: 0.86, spot: [-590, 30, -300, -210], state: 'closed' },
      boat: { looks: boatLooks('#d2403c'), k: 0.7, spot: [420, -70, 60, -250], state: 'all' },
      table: { looks: { one: [[-250, -24, 500, 130], c => paintTable(c, -240, 240, 0, 96, true)] }, k: 1.02, spot: [450, 60, 420, 60], state: 'one', depth: 70 },
      pasca: { looks: { one: [[-54, -44, 108, 96], THINGS.pasca] }, k: 0.8, spot: [700, -110, 390, -300], state: 'one', depth: 320 },
      plate: { looks: { broken: [[-46, -34, 92, 66], c => paintPlate(c, true)], whole: [[-46, -34, 92, 66], c => paintPlate(c, false)] }, k: 1, spot: [-150, -10, -140, -14], state: 'broken', hidden: true, depth: 200 },
      candles: { looks: { dark: [[-40, -60, 80, 110], c => { draw(c, 'M-10 -18H10V38H-10Z', '#f6e3a8'); draw(c, 'M0 -18V-28', null, '#4a3024', 3); draw(c, 'M-26 40a26 8 0 1 0 52 0a26 8 0 1 0 -52 0Z', '#9a6a3a'); }], lit: [[-40, -60, 80, 110], THINGS.candle] }, k: 0.86, spot: [140, -36, 150, -40], state: 'dark', hidden: true, depth: 200 },
      egg: { looks: { one: [[-44, -50, 88, 100], THINGS.egg] }, k: 0.6, spot: [90, 98, 90, 100], state: 'one', hidden: true, depth: 60 },
      hen: { looks: { one: [HEN, c => paintHen(c)] }, k: 0.42, spot: [-90, -14, -80, -18], state: 'one', hidden: true, depth: 190 },
      rooster: { looks: { one: [[-92, -150, 184, 156], c => paintHen(c, true)] }, k: 0.46, spot: [230, 104, 260, 110], state: 'one', hidden: true, depth: 60 },
      garland: { looks: { heap: [[-90, -30, 180, 80], c => { c.scale(0.42, 0.42); paintGarland(c, 380); }], up: [[-290, -10, 580, 100], c => paintGarland(c, 560)] }, k: 1, spot: [-340, 100, -330, 60], state: 'heap', depth: -10 },
      toaca: { looks: { one: [TOACA, paintToaca] }, k: 0.5, spot: [-610, 134, -330, 190], state: 'one' },
    },
    steps: [
      {
        spot: [-590, -40, -300, -290], stand: [-470, 80, -190, -130], seconds: 1.8,
        act(r) {
          r.sound('giggle', 2);
          r.later(0.9, () => { r.look('gate', 'open'); r.sound('knock'); r.shine('gate'); });
        },
      },
      {
        spot: [450, 50, 330, 60], stand: [640, 130, 380, 180], seconds: 2.4,
        act(r) {
          r.sound('knock');
          r.slide('table', [0, 0, 0, 0], 1.9, () => { r.sound('knock'); r.look('plate', 'broken'); r.look('candles', 'dark'); r.shine('table', 'leaf'); });
        },
      },
      {
        spot: [-150, -10, -140, -14], stand: [-290, 110, -290, 110], seconds: 1.8,
        act(r) {
          for (let i = 0; i < 3; i++) r.later(i * 0.4, () => r.sound('bubble'));
          r.later(1.2, () => { r.look('plate', 'whole'); r.shine('plate'); });
        },
      },
      {
        spot: [420, -90, 60, -270], stand: [400, 10, 60, -170], seconds: 5,
        act(r, kid) {
          sail(r, kid, [610, -90, 270, -280], 1.5, () => {
            r.slide('pasca', [640, -110, 300, -300], 0.4, () => {
              r.slide('boat', [420, -70, 60, -250], 1.5, () => {
                r.off('boat');
                r.look('boat', 'all');
                r.slide('pasca', [0, -30, 0, -34], 0.8, () => {
                  r.shine('pasca');
                  r.look('hen', 'one');
                  r.look('rooster', 'one');
                  r.sound('hen');
                });
              });
              r.slide('pasca', [450, -90, 90, -270], 1.5);
            });
          });
          kid.spot = [400, 10, 60, -170];
        },
      },
      {
        spot: [-90, -40, -80, -50], stand: [-330, 110, -320, 120], seconds: 3,
        act(r) {
          r.sound('hen');
          r.later(0.5, () => {
            r.things.hen.flip = -1;
            r.things.rooster.flip = -1;
            r.things.hen.depth = 0;
            r.slide('hen', [-160, 130, -160, 140], 0.6, () => r.slide('hen', [-690, 60, -400, 110], 1.6));
            r.slide('rooster', [-640, 110, -370, 190], 2.2, () => r.sound('rooster'));
          });
        },
      },
      {
        spot: [0, -190, 0, -190], stand: [-330, 80, -330, 40], seconds: 3,
        act(r, kid) {
          const top = r.at([-280, -150, -280, -160]);
          kid.speed = 300;
          r.sound('rustle');
          kid.goTo(top.x, top.y, () => {
            r.things.garland.spot = [0, -200, 0, -200];
            r.look('garland', 'up');
            r.shine('garland', 'petal');
            const down = r.at([-290, 80, -300, 60]);
            kid.goTo(down.x, down.y);
          });
        },
      },
      {
        spot: [90, 90, 90, 90], stand: [120, 116, 120, 124], seconds: 2.6,
        act(r, kid) {
          kid.hidden = true;
          r.look('egg', 'one');
          r.sound('rustle');
          r.later(1.1, () => {
            kid.hidden = false;
            r.things.egg.depth = 220;
            r.slide('egg', [70, -34, 74, -38], 0.7, () => r.shine('egg'));
          });
        },
      },
      {
        spot: [140, -60, 150, -64], stand: [290, 100, 290, 110], seconds: 1.8,
        act(r) {
          r.later(0.6, () => { r.look('candles', 'lit'); r.sound('flame', 3); r.shine('candles', 'glow'); });
        },
      },
      {
        spot: [-610, 74, -330, 130], stand: [-480, 146, -200, 210], seconds: 4.6,
        act(r) {
          [0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1].forEach((n, i) => r.later(i * 0.2, () => r.sound('toaca', n)));
          r.call([-590, 60, -300, -190], [[-330, -40, -290, -60], [-180, -70, -170, -90], [180, -70, 180, -90], [330, -40, 310, -60]]);
        },
      },
    ],
    scenery(c, e, p, tall) {
      paintLand(c, e, { region: 'transilvania', horizon: tall ? -430 : -205, light: LIGHTS.evening, sunX: 0.3, sunY: 0.5, far: true });
      if (tall) at(c, -80, -370, 0.8, cc => paintHome(cc, 'transilvania', 'r'));
      else at(c, -330, -120, 1, cc => paintHome(cc, 'transilvania', 'r'));
      if (!tall) at(c, 90, -140, 0.8, cc => paintParish(cc, 'transilvania'));
      pool(c, e, LIGHTS.evening, tall ? `M${e.right + 40} -350C300 -350 0 -340 -60 -270S160 -200 ${e.right + 40} -190Z` : `M${e.right + 40} -150C660 -160 400 -130 330 -90S500 -20 ${e.right + 40} -30Z`);
      // two poles for the garland
      for (const s of [-1, 1]) {
        const q = p([s * 284, 40, s * 284, 20]);
        draw(c, `M${q.x - 7} ${q.y}L${q.x - 5} ${q.y - 252}H${q.x + 5}L${q.x + 7} ${q.y}Z`, '#8a5a34');
      }
      const g = p([-590, 30, -300, -210]);
      at(c, g.x - 116 - 300, g.y, 1, cc => paintFence(cc, 300, 't1'));
      if (!tall) plant(c, 'transilvania', -460, 0, 250, 'r1');
    },
  },
};
