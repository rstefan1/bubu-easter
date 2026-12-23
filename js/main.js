/**
 * @file The start of the game: builds what all the scenes share, runs the
 * loop and leads the child through the chapters.
 *
 * Addresses for testing (nothing is saved then):
 *   ?test          a list of everything there is, to start from anywhere
 *   ?from=<place>  starts at a place: a mission (willow, wreaths, hide, with "+" at the end the
 *                  harder version), sat, enigma, ou, sfarsit
 *   ?perf          shows frames a second and the time spent on one
 *   ?debug         exposes window.easter
 */

import { PointerInput } from './core/input.js';
import { GameLoop } from './core/loop.js';
import { Stage } from './core/stage.js';
import { loadBubu } from './art/actors.js';
import { Particles } from './art/particles.js';
import { AudioEngine } from './audio/audio.js';
import { DELTA_DANCE, REED_SONG, TITLE_SONG } from './audio/songs.js';
import { freeze, read, write } from './game/save.js';
import { CHAPTERS, HELLO, REGIONS } from './game/story.js';
import { HideAndSeek } from './missions/hide.js';
import { WillowBoat } from './missions/willow.js';
import { Wreaths } from './missions/wreaths.js';
import { Crossing } from './scenes/crossing.js';
import { StoryEgg } from './scenes/story-egg.js';
import { TitleScene } from './scenes/title.js';
import { Village } from './scenes/village.js';
import { el } from './ui/dom.js';
import { Ui, eggPicture } from './ui/ui.js';

const MISSIONS = { willow: WillowBoat, wreaths: Wreaths, hide: HideAndSeek };

const query = new URLSearchParams(location.search);
/** A test address: everything is open and nothing is saved. */
const testing = query.has('test') || query.has('from');
if (testing) freeze();
const curtain = document.getElementById('curtain');
const line = curtain.querySelector('i');

const stage = new Stage(/** @type {HTMLCanvasElement} */ (document.getElementById('stage')), /** @type {HTMLCanvasElement} */ (document.getElementById('back')));
// a device found slow stays so for a month, then it gets another chance
const device = read('device', null);
if (device && Date.now() - device.day < 30 * 864e5) {
  stage.light = device.light;
  stage.wanted = device.density;
  stage.settleDensity();
}
const input = new PointerInput(stage);
const audio = new AudioEngine();
const ui = new Ui(document.getElementById('ui'), stage, audio);
const particles = new Particles(Math.min(1.5, stage.pixelRatio));
const game = { stage, input, audio, ui, particles };

/** @type {import('./scenes/scene.js').Scene | null} */
let scene = null;
/** The scene is being painted or changed: nothing moves and nothing is drawn. */
let loading = true;
/** Rises with every new scene, so a chain of steps that was left stops. */
let turn = 0;
/**
 * What the child has: for every chapter the missions done, the harder ones
 * done, and whether the riddle and the story egg are behind.
 * @type {{met: boolean, chapters: Record<string, {done: Record<string, boolean>, gold: Record<string, boolean>, riddle: boolean, story: boolean, seen: boolean}>}}
 */
const progress = Object.assign({ met: false, chapters: {} }, testing ? {} : read('progress', {}));

const save = () => write('progress', progress);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));

/** The child's own record of a chapter. */
function recordOf(chapter) {
  if (!progress.chapters[chapter.id]) progress.chapters[chapter.id] = { done: {}, gold: {}, riddle: false, story: false, seen: false };
  return progress.chapters[chapter.id];
}

const bandsOf = chapter => chapter.missions.map(m => !!recordOf(chapter).done[m.id]);

const shapeNow = () => window.innerWidth + 'x' + window.innerHeight;
/** The shape of the screen the scene was painted for. */
let shape = '';

/**
 * Paints a scene: the scenery first, then the figures, a few each frame, so
 * the page never freezes. When the screen is turned meanwhile it starts again.
 */
async function paint() {
  const current = scene;
  do {
    shape = shapeNow();
    current.layout();
    const jobs = [() => stage.paintBack(c => current.paintBack(c, current.view)), ...current.jobs()];
    for (let i = 0; i < jobs.length && scene === current && shape === shapeNow();) {
      const start = performance.now();
      while (i < jobs.length && performance.now() - start < 24) jobs[i++]();
      line.style.transform = `translateX(${i / jobs.length * 100 - 100}%)`;
      await nextFrame();
    }
  } while (scene === current && shape !== shapeNow());
}

/**
 * Closes the curtain, builds a scene behind it, opens it again.
 * @param {() => import('./scenes/scene.js').Scene} build
 */
async function change(build) {
  line.style.transform = 'translateX(-100%)';
  curtain.classList.remove('open');
  await wait(scene ? 360 : 0);
  loading = true;
  if (scene) scene.dispose();
  particles.clear();
  ui.clear();
  stage.settleDensity();
  write('device', { light: stage.light, density: stage.maxDpr, day: Date.now() });
  scene = build();
  await paint();
  loading = still = false;
  await nextFrame();
  curtain.classList.add('open');
}

// ---------- the way through the game ----------

function showBasket() {
  const won = {};
  for (const chapter of CHAPTERS) {
    const bands = bandsOf(chapter);
    if (bands.some(Boolean)) won[chapter.region] = { bands, gold: Object.keys(recordOf(chapter).gold).length };
  }
  return ui.basket(won);
}

/** The list of chapters. They open one after another and none can be skipped. */
async function showChapters() {
  const items = REGIONS.map((region, i) => {
    const open = i < CHAPTERS.length && (i === 0 || recordOf(CHAPTERS[i - 1]).story);
    return { text: `${i + 1}. ${region}`, open };
  });
  const i = await ui.list('Capitolele', items);
  if (i >= 0) village(CHAPTERS[i]);
}

async function title() {
  const mine = ++turn;
  await change(() => {
    ui.showTitle({
      canContinue: progress.met,
      onStart: begin,
      onChapters: query.has('test') ? testList : showChapters,
      onBasket: showBasket,
    });
    return new TitleScene(game);
  });
  if (mine === turn) audio.play(TITLE_SONG, 0.5);
}

async function begin() {
  audio.effect('click');
  if (!progress.met) {
    await ui.say(HELLO);
    progress.met = true;
    save();
  }
  // the first chapter not finished yet, or the last one
  village(CHAPTERS.find(c => !recordOf(c).story) || CHAPTERS[CHAPTERS.length - 1]);
}

/** The village of a chapter: here the child chooses whom to help. */
async function village(chapter) {
  const mine = ++turn;
  const record = recordOf(chapter);
  await change(() => {
    ui.showHud({ onHome: title, homeLabel: 'La început', title: chapter.region, egg: eggPicture(chapter.id, bandsOf(chapter), 44) });
    return new Village(game, chapter, bandsOf(chapter));
  });
  if (mine !== turn) return;
  audio.play(DELTA_DANCE, 0.42);
  if (!record.seen) {
    await ui.chapterCard(CHAPTERS.indexOf(chapter) + 1, chapter);
    record.seen = true;
    save();
  }
  if (mine !== turn) return;
  if (bandsOf(chapter).every(Boolean) && !record.story) {
    finale(chapter, mine);
    return;
  }
  scene.start();
  const mission = chapter.missions[await scene.finished];
  if (mine !== turn) return;
  let hard = false;
  if (record.done[mission.id]) {
    const answer = await ui.question(mission.title, 'Vrei să te mai joci o dată?', ['Mai greu', 'La fel', 'Înapoi']);
    if (mine !== turn) return;
    if (answer === 2) {
      village(chapter);
      return;
    }
    hard = answer === 0;
  } else {
    const first = mission.kid === chapter.friend;
    const i = await ui.talk({ who: mission.kid, pose: first ? 'shy' : 'stand', text: mission.hello, answers: mission.replies.map(r => r.say) });
    if (mine !== turn) return;
    scene.kids.find(k => k.who === mission.kid).cheer();
    audio.effect('giggle', i);
    await ui.talk({ who: mission.kid, pose: 'glad', text: mission.replies[i].answer, answers: ['Hai!'] });
    if (mine !== turn) return;
  }
  play(chapter, mission, hard);
}

/** One mission, from its briefing to the new band on the egg. */
async function play(chapter, mission, hard) {
  const mine = ++turn;
  const record = recordOf(chapter);
  const briefing = () => ui.say({ title: mission.title, text: hard ? mission.hard : mission.task, button: 'Am înțeles!' });
  await change(() => {
    ui.showHud({ onHome: () => village(chapter), homeLabel: 'Înapoi în sat', onHelp: briefing });
    return new MISSIONS[mission.id](game, hard);
  });
  if (mine !== turn) return;
  audio.play(mission.id === 'hide' ? DELTA_DANCE : REED_SONG, mission.id === 'hide' ? 0.24 : 0.34);
  await briefing();
  if (mine !== turn) return;
  scene.start();
  await scene.finished;
  if (mine !== turn) return;
  record.done[mission.id] = true;
  if (hard) record.gold[mission.id] = true;
  save();
  ui.hideNote();
  await ui.talk({ who: mission.kid, pose: 'glad', text: mission.thanks, answers: ['Cu drag!'] });
  if (mine !== turn) return;
  await ui.result({ mission, region: chapter.id, bands: bandsOf(chapter), gold: hard });
  if (mine === turn) village(chapter);
}

/** The three missions are done: the friend joins, then the riddle and the story of the day. */
async function finale(chapter, mine) {
  const record = recordOf(chapter);
  if (!record.riddle) {
    await wait(700);
    if (mine !== turn) return;
    await ui.talk({ who: chapter.friend, pose: 'glad', text: chapter.join, answers: ['Hai cu noi!'] });
    if (mine !== turn) return;
    await ui.friend(chapter);
    if (mine !== turn) return;
    if (!await riddle(chapter)) return;
    record.riddle = true;
    save();
  }
  if (!await story(chapter)) return;
  record.story = true;
  save();
  ending(chapter);
}

/** @returns {Promise<boolean>}  false: the child left it */
async function riddle(chapter) {
  const mine = ++turn;
  const briefing = () => ui.say({ title: chapter.riddle.title, text: chapter.riddle.task, button: 'Am înțeles!' });
  await change(() => {
    ui.showHud({ onHome: title, homeLabel: 'La început', onHelp: briefing });
    return new Crossing(game);
  });
  if (mine !== turn) return false;
  audio.play(REED_SONG, 0.36);
  await briefing();
  if (mine !== turn) return false;
  scene.start();
  await scene.finished;
  if (mine !== turn) return false;
  await ui.talk({ who: 'margareta', pose: 'glad', text: chapter.riddle.thanks, answers: ['Bravo, Luca!'] });
  return mine === turn;
}

/** @returns {Promise<boolean>} */
async function story(chapter) {
  const mine = ++turn;
  await change(() => {
    ui.showHud({ onHome: title, homeLabel: 'La început' });
    return new StoryEgg(game, chapter);
  });
  if (mine !== turn) return false;
  audio.play(REED_SONG, 0.26);
  await ui.say({ title: chapter.egg.title, text: [chapter.egg.intro], button: 'Vreau să văd!', face: 'wow' });
  if (mine !== turn) return false;
  scene.start();
  await scene.finished;
  return mine === turn;
}

async function ending(chapter) {
  const mine = turn;
  const answer = await ui.ending(chapter);
  if (mine !== turn) return;
  if (answer === 0) await showBasket();
  if (mine === turn) title();
}

/** For testing: everything there is, one press away. */
async function testList() {
  const chapter = CHAPTERS[0];
  const items = [
    ...chapter.missions.map(m => ({ text: m.title, group: 'Misiuni', run: () => play(chapter, m, false) })),
    ...chapter.missions.map(m => ({ text: m.title, group: 'Mai greu', run: () => play(chapter, m, true) })),
    { text: 'Satul', group: 'Restul capitolului', run: () => village(chapter) },
    { text: 'Prietenul și enigma', group: 'Restul capitolului', run: () => { fill(chapter); village(chapter); } },
    { text: 'Oul-poveste', group: 'Restul capitolului', run: () => { fill(chapter); recordOf(chapter).riddle = true; finale(chapter, turn); } },
    { text: 'Sfârșitul', group: 'Restul capitolului', run: () => { fill(chapter); ending(chapter); } },
  ];
  const i = await ui.list('Alege ce vrei să încerci', items.map(o => ({ text: o.text, group: o.group, open: true })));
  if (i >= 0) items[i].run();
}

/** For testing: the three missions count as done. */
function fill(chapter) {
  chapter.missions.forEach(m => { recordOf(chapter).done[m.id] = true; });
}

/** @param {string} place  what stands after ?from= */
function jump(place) {
  const chapter = CHAPTERS[0];
  const hard = / |\+$/.test(place);
  const mission = chapter.missions.find(m => m.id === place.replace(/[ +]$/, ''));
  recordOf(chapter).seen = true;
  if (mission) return play(chapter, mission, hard);
  if (place !== 'sat') fill(chapter);
  if (place === 'ou') {
    recordOf(chapter).riddle = true;
    return finale(chapter, turn);
  }
  if (place === 'enigma') return riddle(chapter).then(() => title());
  if (place === 'sfarsit') return title().then(() => ending(chapter));
  return village(chapter);
}

// ---------- the loop ----------

const perf = query.has('perf') ? ui.root.appendChild(el('div', 'perf')) : null;
let frames = 0;
let work = 0;
/** The scene has been drawn since a card was opened. */
let still = false;
let since = performance.now();

const loop = new GameLoop(dt => {
  if (loading || !scene || ui.busy) return;
  scene.tick(dt);
}, () => {
  // while a card is read nothing moves: the picture already there is kept
  if (loading || !scene || (still && ui.busy)) return;
  still = ui.busy;
  stage.clear();
  scene.draw(stage.ctx);
}, (ms, interval) => {
  if (loading) return;
  const before = stage.dpr;
  stage.reportWork(ms, interval);
  if (stage.dpr !== before) {
    // changing the canvas has emptied it
    stage.clear();
    scene.draw(stage.ctx);
  }
  // on a slow device there are fewer particles too
  particles.share = stage.light ? 0.5 : 1;
  if (!perf) return;
  frames++;
  work += ms;
  const now = performance.now();
  if (now - since < 1000) return;
  perf.textContent = `${Math.round(frames * 1000 / (now - since))} fps · ${(work / frames).toFixed(1)} ms · ×${stage.dpr}${stage.light ? ' light' : ''}`;
  frames = work = 0;
  since = now;
});

for (const type of ['down', 'move', 'up']) {
  input.on(type, p => {
    if (!loading && scene && !ui.busy && !ui.talking) scene[type](p);
  });
}

// a new shape of the screen: places are found again, pictures painted again
stage.on('resize', async () => {
  if (loading || !scene || shape === shapeNow()) return;
  loading = true;
  await paint();
  loading = still = false;
});

/** Keeps the screen on while playing, where the browser can. */
function stayAwake() {
  if (!navigator.wakeLock || document.hidden) return;
  navigator.wakeLock.request('screen').catch(() => undefined);
}
document.addEventListener('visibilitychange', stayAwake);
window.addEventListener('pointerdown', stayAwake, { once: true });

async function boot() {
  const fonts = document.fonts
    ? Promise.race([Promise.all(['800 40px "Baloo 2"', '500 20px "Baloo 2"'].map(f => document.fonts.load(f, 'aăș'))), wait(2500)]).then(() => 0, () => 0)
    : wait(0);
  await Promise.all([loadBubu(), fonts]);
  loop.start();
  const place = query.get('from');
  if (place) {
    jump(place);
    return;
  }
  await title();
  if (query.has('test')) testList();
}

if (query.has('debug')) window.easter = { game, scene: () => scene, progress, loading: () => loading };
boot();
