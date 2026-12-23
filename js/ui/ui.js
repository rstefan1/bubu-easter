/**
 * @file Everything the child reads or presses that is not drawn on the
 * canvas: the bar at the top, the cards, the talks with the children, the
 * choices, the title, the basket of eggs.
 */

import { KID_BOX, paintKid } from '../art/kids.js';
import { paintEgg, paintEggPlace, paintPlainEgg } from '../art/egg.js';
import { NAMES } from '../game/story.js';
import { el, iconButton, remove, setIcon, textButton, whole } from './dom.js';

/** Paints a picture for the page. @param {number} w  CSS pixels */
function picture(w, h, paint) {
  const canvas = /** @type {HTMLCanvasElement} */ (el('canvas'));
  const k = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  const c = canvas.getContext('2d');
  c.scale(k, k);
  paint(c);
  return canvas;
}

/** An egg for the page, `h` pixels tall. @param {ReadonlyArray<boolean> | 'gold' | null} state */
export function eggPicture(region, state, h) {
  return picture(h * 0.82, h, c => {
    c.translate(h * 0.41, h / 2);
    c.scale(h / 146, h / 146);
    if (state === 'gold') paintPlainEgg(c, '#f0b429');
    else if (state) paintEgg(c, region, state);
    else paintEggPlace(c);
  });
}

/** The head and shoulders of a child. */
function portrait(who, pose, size) {
  return picture(size, size, c => {
    const k = size / 200;
    c.scale(k, k);
    c.translate(100, 326);
    paintKid(c, who, pose);
  });
}

/** A whole child, `h` pixels tall. */
function wholeKid(who, pose, h) {
  const [x, y, w, tall] = KID_BOX;
  return picture(h * w / tall, h, c => {
    c.scale(h / tall, h / tall);
    c.translate(-x, -y);
    paintKid(c, who, pose);
  });
}

export class Ui {
  /**
   * @param {HTMLElement} root
   * @param {import('../core/stage.js').Stage} stage
   * @param {import('../audio/audio.js').AudioEngine} audio
   */
  constructor(root, stage, audio) {
    this.root = root;
    this.stage = stage;
    this.audio = audio;
    this.hud = null;
    this.choices = null;
    this.titleView = null;
    this.note = null;
    this.pager = null;
    this.next = null;
    /** The cards open now: the game stands still while there is one. */
    this.cards = [];
    /** A child is talking: the picture goes on moving, but nothing can be touched. */
    this.talking = null;
    /** Places of the page in stage units, measured only when something changed. */
    this.places = null;
    stage.on('resize', () => {
      this.places = null;
    });
    window.addEventListener('keydown', e => {
      if (!this.choices || this.cards.length || this.talking) return;
      const b = this.choices.children[Number(e.key) - 1];
      if (b) b.click();
    });
  }

  get busy() {
    return this.cards.length > 0;
  }

  /** @private */
  add(element) {
    this.root.appendChild(element);
    this.places = null;
    return element;
  }

  /**
   * The free part of the screen, in stage units: under the bar and the note,
   * over the choices (beside them, when they stand at the side).
   * @returns {{left: number, right: number, top: number, bottom: number}}
   */
  free() {
    if (!this.places) {
      const { stage } = this;
      let top = this.hud ? this.hud.getBoundingClientRect().bottom : 0;
      if (this.note) top = Math.max(top, this.note.getBoundingClientRect().bottom);
      let right = window.innerWidth;
      let bottom = window.innerHeight;
      const panel = this.choices || this.pager;
      if (panel) {
        const box = panel.getBoundingClientRect();
        if (box.left > 10) right = box.left;
        else bottom = box.top;
      }
      const a = stage.toStage(0, top);
      const b = stage.toStage(right, bottom);
      this.places = { left: Math.max(stage.viewLeft, a.x), right: Math.min(stage.viewRight, b.x), top: a.y, bottom: b.y };
    }
    return this.places;
  }

  /** Where a note of two lines ends, in pixels: the missions keep this much free. */
  noteRoom() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (h <= 520 && w > h) return 68;
    if (w <= 640) return 146;
    return w >= 760 && h >= 600 ? 182 : 162;
  }

  soundButton() {
    const b = iconButton(this.audio.muted ? 'muted' : 'sound', 'Sunet', () => {
      this.audio.setMuted(!this.audio.muted);
      setIcon(b, this.audio.muted ? 'muted' : 'sound');
    });
    return b;
  }

  // ---------- the bar at the top ----------

  /**
   * @param {{onHome: () => void, onHelp?: () => void, homeLabel?: string, title?: string, egg?: HTMLElement}} o
   */
  showHud(o) {
    this.hideHud();
    this.counter = el('span');
    this.pill = el('div', 'pill', [o.egg || null, this.counter]);
    this.pill.hidden = !o.egg;
    this.hud = this.add(el('div', 'hud', [
      iconButton('home', o.homeLabel || 'Înapoi', o.onHome),
      el('div', 'hud__space', o.title ? [el('p', 'hud__title', o.title)] : ''),
      this.pill,
      o.onHelp ? iconButton('help', 'Ce am de făcut?', o.onHelp) : null,
      this.soundButton()]));
  }

  /** @param {string} text */
  setCounter(text) {
    if (!this.hud || this.counter.textContent === text) return;
    this.counter.textContent = text;
    this.pill.hidden = !text;
  }

  hideHud() {
    remove(this.hud);
    this.hud = null;
    this.places = null;
  }

  // ---------- choices ----------

  /**
   * Shows pictures or words the child can choose from.
   * @param {Array<HTMLCanvasElement | string>} items
   * @param {(index: number, button: HTMLElement) => void} onChoose
   */
  showChoices(items, onChoose) {
    remove(this.choices);
    const words = typeof items[0] === 'string';
    this.choices = el('div', 'choices' + (words ? ' choices--words' : items.length > 4 ? ' choices--many' : ''), items.map((item, i) => {
      const b = el('button', 'choice', [item]);
      b.type = 'button';
      b.addEventListener('click', () => onChoose(i, b));
      return b;
    }));
    this.root.insertBefore(this.choices, this.root.firstChild);
    this.places = null;
  }

  /** A wrong answer shakes and pales for a moment; it is never a punishment. @param {HTMLElement} button */
  markWrong(button) {
    button.classList.remove('wrong');
    void button.offsetWidth;   // restarts the shaking
    button.classList.add('wrong');
    setTimeout(() => button.classList.remove('wrong'), 900);
  }

  /** While something moves the answers cannot be pressed. @param {boolean} wait */
  holdChoices(wait) {
    if (this.choices) this.choices.classList.toggle('wait', wait);
  }

  hideChoices() {
    remove(this.choices);
    this.choices = null;
    this.places = null;
  }

  // ---------- a short line at the top: a clue, what a child says ----------

  /** @param {string} text */
  showNote(text) {
    if (!this.note) this.note = this.add(el('div', 'note', [el('p')]));
    this.places = null;
    const p = this.note.querySelector('p');
    if (p.textContent === whole(text)) return;
    p.textContent = whole(text);
    // comes in again with every new text
    p.style.animation = 'none';
    void p.offsetWidth;
    p.style.animation = '';
  }

  hideNote() {
    remove(this.note);
    this.note = null;
    this.places = null;
  }

  // ---------- one button at the foot of a feast ----------

  /** @param {string} text @returns {Promise<void>}  when it is pressed */
  showNext(text) {
    return new Promise(resolve => {
      const row = el('div', 'choices', [textButton(text, () => {
        this.audio.effect('click');
        remove(row);
        resolve();
      })]);
      row.classList.add('choices--next');
      this.next = this.add(row);
    });
  }

  // ---------- the pages of the story egg ----------

  /** @param {{onTurn: (by: number) => void, onDone: () => void}} o */
  showPager(o) {
    remove(this.pager);
    const title = el('h2');
    const text = el('p');
    const next = textButton('Mai departe', o.onDone);
    next.style.visibility = 'hidden';
    this.pager = this.add(el('div', 'pager', [
      el('div', 'pager__text', [title, text]),
      el('div', 'pager__row', [
        iconButton('prev', 'Înapoi', () => o.onTurn(-1)), next, iconButton('next', 'Înainte', () => o.onTurn(1))])]));
    this.pagerParts = { title, text, next };
  }

  /** @param {string} title @param {string} text @param {boolean} last  every page has been seen */
  setPage(title, text, last) {
    this.pagerParts.title.textContent = title;
    this.pagerParts.text.textContent = whole(text);
    if (last) this.pagerParts.next.style.visibility = '';
  }

  // ---------- the children talk ----------

  /**
   * A child says something; the picture behind goes on living.
   * @param {{who: string, text: string, pose?: string, answers: string[]}} o
   * @returns {Promise<number>}  which answer was chosen
   */
  talk(o) {
    return new Promise(resolve => {
      remove(this.talking);
      const size = window.innerHeight < 520 ? 96 : window.innerWidth < 640 ? 104 : 150;
      const buttons = o.answers.map((text, i) => textButton(text, () => {
        this.audio.effect('click');
        remove(this.talking);
        this.talking = null;
        resolve(i);
      }, i ? 'btn--light' : ''));
      this.talking = this.add(el('div', 'talk', [
        el('div', 'talk__card', [
          el('div', 'talk__face', [portrait(o.who, o.pose || 'stand', size)]),
          el('div', 'talk__text', [el('strong', '', NAMES[o.who]), el('p', '', o.text)]),
          el('div', 'talk__answers', [o.answers.length > 1 ? el('span', 'talk__bubu') : null, ...buttons])])]));
      this.audio.effect('hop');
      buttons[0].focus();
    });
  }

  // ---------- cards ----------

  /** @private @param {string} className @param {Array<Node | null>} content */
  card(className, content) {
    const veil = this.add(el('div', 'veil', [el('div', 'card ' + className, [el('div', 'card__in', content)])]));
    this.cards.push(veil);
    return veil;
  }

  /** @private */
  close(veil) {
    remove(veil);
    this.cards = this.cards.filter(c => c !== veil);
  }

  /**
   * A card with buttons.
   * @private
   * @param {string} className
   * @param {Array<Node | null>} content
   * @param {string[]} answers
   * @returns {Promise<number>}
   */
  ask(className, content, answers) {
    return new Promise(resolve => {
      const buttons = answers.map((text, i) => textButton(text, () => {
        this.audio.effect('click');
        this.close(veil);
        resolve(i);
      }, i ? 'btn--light' : ''));
      const veil = this.card(className, content.concat(el('div', 'steps', buttons)));
      buttons[0].focus();
    });
  }

  /**
   * Bubu says something.
   * @param {{title: string, text: string[], button: string, face?: string}} o
   */
  say(o) {
    return this.ask('card--side', [
      el('span', 'card__bubu' + (o.face ? ' card__bubu--' + o.face : '')),
      el('h2', '', o.title), ...o.text.map(t => el('p', '', t))], [o.button]);
  }

  /** The first card of a chapter: the day and the region. */
  chapterCard(number, chapter) {
    return this.ask('card--chapter', [
      el('h3', '', `Capitolul ${number}`), el('h2', '', chapter.day), el('p', '', chapter.region)], ['Hai în sat!']);
  }

  /**
   * The end of a mission: the egg gets one more band, and one thing to know.
   * @param {{mission: import('../game/story.js').Mission, region: string, bands: boolean[], gold: boolean}} o
   */
  result(o) {
    const small = window.innerHeight < 520;
    const left = o.bands.filter(b => !b).length;
    const text = o.gold ? 'Ai câștigat un ou auriu!' : left === 0 ? 'Oul e gata!' : left === 1 ? 'Mai lipsește o parte din ou.' : `Mai lipsesc ${left} părți din ou.`;
    this.audio.effect('win');
    return this.ask('', [
      el('div', 'won', [
        eggPicture(o.region, o.gold ? 'gold' : o.bands, small ? 108 : 158),
        el('div', '', [
          el('h2', '', text),
          el('p', '', [el('strong', '', 'Știai că? '), o.mission.fact])])])], ['Mai departe']);
  }

  /** A child joins the group. @param {import('../game/story.js').Chapter} chapter */
  friend(chapter) {
    const small = window.innerHeight < 520;
    this.audio.effect('join');
    return this.ask('', [
      el('div', 'won', [
        wholeKid(chapter.friend, 'glad', small ? 150 : 230),
        el('div', '', [
          el('h3', '', `${chapter.friendName} intră în ceată!`),
          el('h2', '', chapter.skill),
          el('p', '', chapter.skillText)])])], ['Bine ai venit!']);
  }

  /** The end of a chapter. @param {boolean} last  there is no other after it */
  ending(chapter, last) {
    const small = window.innerHeight < 520;
    this.audio.effect('join');
    return this.ask('', [
      el('div', 'won', [
        eggPicture(chapter.id, [true, true, true], small ? 112 : 170),
        el('div', '', [
          el('h2', '', `Oul din ${chapter.region} e în coș!`),
          el('p', '', chapter.next)])])], last ? ['Coșul cu ouă', 'La început'] : ['Pornim!', 'Coșul cu ouă', 'La început']);
  }

  /** @param {string} title @param {string} text @param {string[]} answers */
  question(title, text, answers) {
    return this.ask('', [el('h2', '', title), el('p', '', text)], answers);
  }

  /**
   * The basket with an egg from every region. A finished one can be pressed:
   * it tells its story again.
   * @param {Array<{id: string, name: string, bands: boolean[], gold: number, story: boolean}>} eggs
   * @returns {Promise<number>}  the egg that was pressed, -1 when the basket was closed
   */
  basket(eggs) {
    return new Promise(resolve => {
      const small = window.innerHeight < 520;
      const h = small ? 62 : window.innerWidth < 640 ? 84 : 112;
      const end = answer => () => {
        this.audio.effect('click');
        this.close(veil);
        resolve(answer);
      };
      const items = eggs.map((egg, i) => {
        const any = egg.bands.some(Boolean);
        const item = el(egg.story ? 'button' : 'div', 'basket__egg' + (any ? '' : ' basket__egg--off'), [
          eggPicture(egg.id, any ? egg.bands : null, h),
          egg.name,
          egg.gold ? el('span', 'basket__gold', [...Array(egg.gold)].map(() => eggPicture('', 'gold', small ? 16 : 24))) : null]);
        if (egg.story) item.addEventListener('click', end(i));
        return item;
      });
      const veil = this.card('card--basket', [
        el('h2', '', 'Coșul cu ouă'),
        el('p', '', eggs.some(e => e.story) ? 'Atinge un ou gata pictat ca să-i vezi povestea.' : 'Fiecare regiune ascunde un ou. Ajută copiii ca să-l pictezi!'),
        el('div', 'basket', items),
        el('div', 'steps', [textButton('Închide', end(-1))])]);
    });
  }

  /**
   * A list to choose from, in groups.
   * @param {string} title
   * @param {Array<{text: string, open: boolean, group?: string}>} items
   * @returns {Promise<number>}  the place in the list, -1 when it was closed
   */
  list(title, items) {
    return new Promise(resolve => {
      const end = answer => () => {
        this.audio.effect('click');
        this.close(veil);
        resolve(answer);
      };
      const content = [el('h2', '', title)];
      let group = null;
      let row = null;
      items.forEach((item, i) => {
        if (item.group !== group || !row) {
          group = item.group;
          if (group) content.push(el('h3', '', group));
          content.push(row = el('div', 'steps'));
        }
        const b = textButton(item.text, end(i));
        b.disabled = !item.open;
        row.appendChild(b);
      });
      content.push(textButton('Închide', end(-1), 'btn--light'));
      const veil = this.card('card--list', content);
    });
  }

  // ---------- the title ----------

  /**
   * @param {{canContinue: boolean, onStart: () => void, onChapters: () => void, onBasket: () => void}} o
   */
  showTitle(o) {
    this.titleView = this.add(el('div', 'title', [
      el('h1', '', ['Bubu', el('small', '', 'și ceata de Paște')]),
      el('div', 'title__buttons', [
        textButton(o.canContinue ? 'Continuă' : 'Începe', o.onStart),
        textButton('Capitolele', o.onChapters, 'btn--light'),
        textButton('Coșul cu ouă', o.onBasket, 'btn--light')]),
      el('p', 'title__foot', '© 2026 Lumea lui Bubu · prof. ing. Robert Ștefan'),
      el('div', 'corner', [this.soundButton()])]));
  }

  /** Clears the page before the next scene. */
  clear() {
    this.hideHud();
    this.hideChoices();
    this.hideNote();
    remove(this.pager);
    this.pager = null;
    remove(this.next);
    this.next = null;
    remove(this.titleView);
    this.titleView = null;
    remove(this.talking);
    this.talking = null;
    this.cards.slice().forEach(c => this.close(c));
  }
}
