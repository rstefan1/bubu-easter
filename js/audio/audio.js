/**
 * @file The sound of the game.
 *
 * Every sound and every melody is made in code for this game: no recordings
 * and no borrowed music. There is nothing to download or to keep in
 * memory. Browsers allow sound only after the child has touched the page;
 * until then every call here simply does nothing.
 *
 *   effects ───────────────┬→ out (the mute switch) → limiter → speakers
 *   song → its bus → duck ─┘
 *
 * Only one thing leads at a time. The notes of the effects always belong to
 * the chord the music is on, and the music steps back while they ring.
 */

import { read, write } from '../game/save.js';
import { breath, freqOf, glide, musicBox, pipe, softBass } from './instruments.js';

const VOLUME = 0.8;
/** Seconds of music written ahead of time, and how often it is topped up. */
const AHEAD = 0.9;
const EVERY = 300;

/** Things gathered one after another climb up the chord and down again. */
const CLIMB = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1];
/** How far the music steps back for an effect with notes: [share left, seconds]. */
const DUCK = { collect: [0.3, 0.8], flower: [0.4, 0.6], found: [0.3, 1], win: [0.08, 2.1], join: [0.08, 3], bell: [0.4, 1.6] };

const third = minor => 2 ** ((minor ? 3 : 4) / 12);
const FIFTH = 2 ** (7 / 12);

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = read('muted', false);
    this.song = null;
    this.songLevel = 0;
    /** @private the last bars written: when each begins and its chord */
    this.bars = [];
    /** When each effect last played, so a crowd of them never piles up. */
    this.lastPlayed = {};
    const unlock = () => this.unlock();
    for (const type of ['pointerdown', 'touchend', 'click', 'keydown']) window.addEventListener(type, unlock, true);
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend();
      else if (!this.muted) this.ctx.resume();
    });
    setInterval(() => this.writeMusic(), EVERY);
  }

  get ready() {
    return !!this.ctx && this.ctx.state === 'running' && !this.muted;
  }

  /** @private */
  unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      this.ctx = ctx;
      this.out = ctx.createGain();
      this.out.gain.value = this.muted ? 0 : VOLUME;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -6;
      limiter.knee.value = 4;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.2;
      this.out.connect(limiter);
      limiter.connect(ctx.destination);
      this.duck = ctx.createGain();
      this.duck.connect(this.out);
      this.newBus();
    }
    if (this.ctx.state !== 'running' && !this.muted && !document.hidden) this.ctx.resume();
  }

  /** @private Each song has a bus of its own, so the one before can fade while the next begins. */
  newBus() {
    const { ctx } = this;
    if (this.musicBus) this.musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = this.songLevel;
    this.musicBus.connect(this.duck);
  }

  /** @param {boolean} muted */
  setMuted(muted) {
    this.muted = muted;
    write('muted', muted);
    this.unlock();
    if (!this.ctx) return;
    this.out.gain.setTargetAtTime(muted ? 0 : VOLUME, this.ctx.currentTime, 0.05);
    if (muted) setTimeout(() => this.muted && this.ctx.suspend(), 300);
    else this.ctx.resume();
  }

  /**
   * Changes the music (null: silence). The same song just goes on.
   * @param {import('./songs.js').Song | null} song
   * @param {number} [level]
   */
  play(song, level = 0.5) {
    this.songLevel = song ? level : 0;
    if (song === this.song) {
      if (this.ctx) this.musicBus.gain.setTargetAtTime(this.songLevel, this.ctx.currentTime, 0.5);
      return;
    }
    if (this.ctx) this.newBus();
    this.song = song;
    this.at = null;
    this.bars.length = 0;
  }

  /** @private Writes the next second of the song. */
  writeMusic() {
    if (!this.ready || !this.song) return;
    const { ctx, song } = this;
    const beat = 60 / song.tempo;
    if (!this.at || this.at.tune < ctx.currentTime - 1) this.at = { tune: ctx.currentTime + 0.3, bass: ctx.currentTime + 0.3, i: 0, bar: 0, turn: 0 };
    const { at } = this;
    while (at.tune < ctx.currentTime + AHEAD) {
      const [name, beats] = song.tune[at.i];
      // a hair early or late, a little louder or softer, like a hand turning the crank
      const t = at.tune + Math.random() * 0.014;
      const feel = 0.86 + Math.random() * 0.2;
      // the shepherd's pipe and the music box take turns with the melody
      if (name && at.turn & 1) pipe(ctx, this.musicBus, freqOf(name), t, beats * beat, 0.13 * feel);
      else if (name) musicBox(ctx, this.musicBus, freqOf(name), t, beats * beat, 0.2 * feel);
      at.tune += beats * beat;
      if (++at.i === song.tune.length) {
        at.i = 0;
        at.turn++;
      }
    }
    while (at.bass < ctx.currentTime + AHEAD) {
      const [root, minor] = song.bass[at.bar];
      const f = freqOf(root);
      softBass(ctx, this.musicBus, f, at.bass, song.beats * beat, 0.16);
      this.bars.push({ t: at.bass, f, minor: !!minor });
      if (this.bars.length > 4) this.bars.shift();
      // the chord, broken, one soft note on every pulse
      song.pulse.forEach((p, i) => {
        const ratio = 2 * (i % 2 ? third(minor) : FIFTH);
        musicBox(ctx, this.musicBus, f * ratio, at.bass + p * beat + Math.random() * 0.012, beat, 0.045);
      });
      at.bass += song.beats * beat;
      at.bar = (at.bar + 1) % song.bass.length;
    }
  }

  /**
   * @private The chord at a moment, as its notes from the lowest up: root,
   * third, fifth, and the same an octave higher.
   * @param {number} t
   * @returns {(i: number) => number}  the frequency of note i (0…8)
   */
  chordAt(t) {
    let bar = { f: 261.63, minor: false };   // no music yet: C major
    for (const b of this.bars) if (b.t <= t + 0.01) bar = b;
    let root = bar.f;
    while (root < 390) root *= 2;
    while (root >= 780) root /= 2;
    const chord = [1, third(bar.minor), FIFTH];
    return i => root * chord[i % 3] * 2 ** Math.floor(i / 3);
  }

  /** @private The music steps back for a moment. */
  stepBack(now, share, seconds) {
    const { gain } = this.duck;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(share, now, 0.03);
    gain.setTargetAtTime(1, now + seconds, 0.35);
  }

  /**
   * Plays an effect.
   * @param {keyof typeof EFFECTS} name
   * @param {number} [value]  the step on the scale, for the effects that have one
   */
  effect(name, value = 0) {
    if (!this.ready) return;
    const now = this.ctx.currentTime;
    if (now - (this.lastPlayed[name] || -1) < 0.045) return;
    this.lastPlayed[name] = now;
    const t = now + 0.005;
    if (DUCK[name]) this.stepBack(now, DUCK[name][0], DUCK[name][1]);
    EFFECTS[name](this.ctx, this.out, t, value, this.chordAt(t));
  }
}

/** A few quick breaths of water. */
const water = (ctx, out, t, level) => {
  breath(ctx, out, t, 0.22, 1500, 700, level, 0.9);
  breath(ctx, out, t + 0.06, 0.3, 3200, 1700, level * 0.5, 0.8);
};

const EFFECTS = {
  click: (ctx, out, t) => glide(ctx, out, t, [[0, 620], [0.05, 880]], 0.16),
  hop: (ctx, out, t) => glide(ctx, out, t, [[0, 360], [0.1, 640]], 0.1),
  collect: (ctx, out, t, step, chord) => {
    glide(ctx, out, t, [[0, 420], [0.09, 900]], 0.12);
    musicBox(ctx, out, chord(CLIMB[step % CLIMB.length] + 1), t + 0.05, 0.5, 0.26);
  },
  flower: (ctx, out, t, step, chord) => musicBox(ctx, out, chord(CLIMB[step % CLIMB.length]), t, 0.4, 0.24),
  oops: (ctx, out, t) => glide(ctx, out, t, [[0, 520], [0.12, 470], [0.32, 350]], 0.2, 'triangle'),
  splash: (ctx, out, t) => water(ctx, out, t, 0.3),
  row: (ctx, out, t) => water(ctx, out, t, 0.13),
  rustle: (ctx, out, t) => {
    for (let i = 0; i < 3; i++) breath(ctx, out, t + i * 0.09, 0.12, 3600 + Math.random() * 900, 2500, 0.16, 0.9);
  },
  knock: (ctx, out, t) => {
    for (const d of [0, 0.13]) {
      glide(ctx, out, t + d, [[0, 520], [0.06, 300]], 0.3, 'triangle');
      breath(ctx, out, t + d, 0.05, 1900, 1200, 0.25, 1.5);
    }
  },
  whoosh: (ctx, out, t) => breath(ctx, out, t, 0.6, 500, 2200, 0.34, 1.2),
  wind: (ctx, out, t) => breath(ctx, out, t, 1.7, 420, 1100, 0.34, 3),
  // a child laughs: short, bright "ha"s that fall
  giggle: (ctx, out, t, step) => {
    const f = [520, 600, 460, 660, 560][step % 5];
    for (let i = 0; i < 5; i++) {
      const at = t + i * 0.115;
      const k = 1 - i * 0.045;
      glide(ctx, out, at, [[0, f * k * 1.12], [0.03, f * k * 1.3], [0.09, f * k]], 0.13, 'triangle');
      breath(ctx, out, at, 0.06, 1700, 1300, 0.07, 1.6);
    }
  },
  found: (ctx, out, t, step, chord) => [1, 3, 4].forEach((n, i) => musicBox(ctx, out, chord(n), t + i * 0.08, 0.45, 0.2)),
  quack: (ctx, out, t) => {
    for (const d of [0, 0.17]) glide(ctx, out, t + d, [[0, 480], [0.03, 610], [0.11, 400]], 0.1, 'sawtooth');
  },
  peep: (ctx, out, t) => {
    for (const d of [0, 0.12, 0.24]) glide(ctx, out, t + d, [[0, 2100], [0.04, 2700], [0.07, 2300]], 0.07);
  },
  croak: (ctx, out, t) => {
    for (let i = 0; i < 7; i++) glide(ctx, out, t + i * 0.032, [[0, 330 + i * 16], [0.024, 240]], 0.13, 'square');
  },
  meow: (ctx, out, t) => glide(ctx, out, t, [[0, 520], [0.12, 830], [0.32, 720], [0.55, 440]], 0.13, 'triangle'),
  honk: (ctx, out, t) => {
    for (const d of [0, 0.22]) glide(ctx, out, t + d, [[0, 380], [0.05, 560], [0.15, 430]], 0.1, 'sawtooth');
  },
  clatter: (ctx, out, t) => {
    for (let i = 0; i < 14; i++) glide(ctx, out, t + i * (0.075 - i * 0.0016), [[0, 1500], [0.02, 900]], 0.16, 'triangle');
  },
  baa: (ctx, out, t) => {
    for (let i = 0; i < 6; i++) glide(ctx, out, t + i * 0.07, [[0, 560 - i * 12], [0.035, 640 - i * 14], [0.07, 550 - i * 12]], 0.1, 'sawtooth');
  },
  hen: (ctx, out, t) => {
    for (const d of [0, 0.16, 0.3]) glide(ctx, out, t + d, [[0, 620], [0.05, 820], [0.1, 560]], 0.08, 'square');
  },
  rooster: (ctx, out, t) => {
    for (const [d, a, b, l] of [[0, 520, 760, 0.14], [0.18, 760, 900, 0.16], [0.38, 900, 1020, 0.3], [0.72, 960, 520, 0.42]]) glide(ctx, out, t + d, [[0, a], [l * 0.4, b], [l, b * 0.86]], 0.09, 'sawtooth');
  },
  bray: (ctx, out, t) => {
    for (const d of [0, 0.42]) {
      glide(ctx, out, t + d, [[0, 700], [0.16, 900]], 0.08, 'sawtooth');
      glide(ctx, out, t + d + 0.18, [[0, 420], [0.2, 330]], 0.12, 'sawtooth');
    }
  },
  // the wooden board struck before the service: 0 low, 1 middle, 2 high
  toaca: (ctx, out, t, step) => {
    const f = [430, 590, 820][step % 3];
    glide(ctx, out, t, [[0, f * 1.35], [0.012, f], [0.12, f * 0.96]], 0.5, 'triangle');
    breath(ctx, out, t, 0.03, 2600, 1500, 0.3, 1.2);
  },
  pour: (ctx, out, t, step) => {
    for (let i = 0; i < 3; i++) glide(ctx, out, t + i * 0.06, [[0, 380 + step * 60 + i * 50], [0.05, 520 + step * 70 + i * 60]], 0.06);
  },
  brush: (ctx, out, t) => breath(ctx, out, t, 0.2, 2400, 3400, 0.13, 0.8),
  crack: (ctx, out, t) => {
    for (const d of [0, 0.04, 0.09]) {
      glide(ctx, out, t + d, [[0, 2300 - d * 6000], [0.02, 1300]], 0.24, 'triangle');
      breath(ctx, out, t + d, 0.03, 4200, 2600, 0.2, 1.4);
    }
  },
  bubble: (ctx, out, t) => {
    for (const d of [0, 0.11, 0.2]) glide(ctx, out, t + d, [[0, 300 + d * 900], [0.07, 620 + d * 900]], 0.13);
  },
  flame: (ctx, out, t, step, chord) => {
    breath(ctx, out, t, 0.24, 900, 2600, 0.12, 1);
    musicBox(ctx, out, chord(CLIMB[step % CLIMB.length] + 1), t + 0.04, 0.8, 0.16);
  },
  // the church bell from afar: partials of bronze
  bell: (ctx, out, t) => {
    for (const [ratio, level, ring] of [[0.5, 0.12, 3.4], [1, 0.2, 2.6], [1.19, 0.12, 2], [1.5, 0.07, 1.4], [2, 0.1, 1.1], [2.74, 0.05, 0.6]]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = 392 * ratio;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(level, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + ring + 0.05);
    }
  },
  win: (ctx, out, t, step, chord) => {
    [0, 1, 2, 3, 2, 3, 4].forEach((n, i) => musicBox(ctx, out, chord(n), t + i * 0.12, 0.7, 0.24));
    softBass(ctx, out, chord(0) / 4, t, 1.4, 0.2);
  },
  // a new friend joins the group
  join: (ctx, out, t, step, chord) => {
    [0, 2, 3, 4, 3, 4, 5, 6].forEach((n, i) => {
      musicBox(ctx, out, chord(n), t + i * 0.16, 0.8, 0.22);
      if (i % 2 === 0) pipe(ctx, out, chord(n) / 2, t + i * 0.16, 0.3, 0.08);
    });
    softBass(ctx, out, chord(0) / 4, t, 1.8, 0.2);
  },
};
