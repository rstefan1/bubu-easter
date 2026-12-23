/**
 * @file The story: the chapters, their missions and all the texts.
 * Only content here, no logic; the texts are what the children read.
 */

import { LATER_CHAPTERS } from './chapters.js';

/**
 * @typedef {object} Reply  what Bubu can answer, and what the child says to that
 * @property {string} say
 * @property {string} answer
 *
 * @typedef {object} Mission
 * @property {string} id
 * @property {string} kid       who asks Bubu for help
 * @property {string} title
 * @property {string} hello
 * @property {Reply[]} replies
 * @property {string[]} task    the briefing: one or two short sentences
 * @property {string[]} hard    the briefing of the harder version
 * @property {string} thanks
 * @property {string} fact      "Știai că…?"
 *
 * @typedef {object} Chapter
 * @property {string} id
 * @property {string} region
 * @property {string} day
 * @property {string} friend     the child who joins the group
 * @property {string} friendName
 * @property {string} skill
 * @property {string} join       what the friend says when joining
 * @property {string} skillText
 * @property {Mission[]} missions
 * @property {{title: string, task: string[], thanks: string, by: string, steps?: Array<{who: string, ask: string, done: string}>}} riddle
 * @property {{title: string, intro: string, pages: Array<{title: string, text: string}>}} egg
 * @property {string} next
 */

export const NAMES = {
  luca: 'Luca', margareta: 'Margareta', toma: 'Toma', viorica: 'Viorica', narcis: 'Narcis',
  dora: 'Dora', sofia: 'Sofia', ilie: 'Ilie', nina: 'Nina', mitrut: 'Mitruț',
  ilinca: 'Ilinca', radu: 'Radu', stanca: 'Stanca', ghita: 'Ghiță', lenuta: 'Lenuța', dinu: 'Dinu',
  sava: 'Sava', iva: 'Iva', petru: 'Petru', florica: 'Florica', traian: 'Traian', lia: 'Lia',
  ionut: 'Ionuț', ileana: 'Ileana', vasile: 'Vasile', ana: 'Ana', casian: 'Casian', domnica: 'Domnica',
  mariuca: 'Măriuca', costache: 'Costache', catinca: 'Catinca', matei: 'Matei', crina: 'Crina', horia: 'Horia',
};

export const HELLO = {
  title: 'Eu sunt Bubu!',
  text: ['Vine Paștele și nimeni nu trebuie să fie singur.', 'Mergem din sat în sat să ne facem prieteni?'],
  button: 'Mergem!',
};

/** @type {Chapter[]} */
export const CHAPTERS = [
  {
    id: 'dobrogea', region: 'Dobrogea', day: 'Duminica Floriilor',
    friend: 'luca', friendName: 'Luca', skill: 'Luca vâslește',
    join: 'N-am mai avut niciodată atâția prieteni! Pot să vin cu tine, Bubu?',
    skillText: 'De acum, Luca vă trece peste orice apă.',
    missions: [
      {
        id: 'willow', kid: 'luca', title: 'Salcia din stuf',
        hello: 'Bună… Eu sunt Luca. Toți duc azi salcie la biserică, iar eu nu am cu cine să merg după ea.',
        replies: [
          { say: 'Vin eu cu tine!', answer: 'Chiar vii? Atunci sari în barcă!' },
          { say: 'Știi să vâslești?', answer: 'Știu! M-a învățat bunicul. Sari în barcă!' },
        ],
        task: ['Ține degetul pe apă și arată-i lui Luca drumul.', 'Treci pe la cele 5 sălcii!'],
        hard: ['Acum bate vântul! Treci pe la cele 6 sălcii.', 'Adu și cei 3 boboci pierduți la mama lor.'],
        thanks: 'Uite câtă salcie! Mulțumesc, Bubu!',
        fact: 'De Florii, oamenii duc ramuri de salcie la biserică. După ce sunt sfințite, le pun acasă, la icoane.',
      },
      {
        id: 'wreaths', kid: 'margareta', title: 'Coronițe de Florii',
        hello: 'Azi e ziua copiilor cu nume de flori. Și a mea: eu sunt Margareta!',
        replies: [
          { say: 'La mulți ani, Margareta!', answer: 'Mulțumesc! Ne ajuți să facem coronițe?' },
          { say: 'Cine mai are nume de floare?', answer: 'Viorica și Narcis! Ne ajuți să facem coronițe?' },
        ],
        task: ['Trei copii vor câte o coroniță.', 'Uită-te la model și alege florile potrivite.'],
        hard: ['Coronițele au mai multe flori.', 'Modelul se ascunde. Ține-l minte!'],
        thanks: 'Suntem cei mai frumoși din sat!',
        fact: 'De Florii își serbează ziua numelui cei care au nume de floare: Margareta, Viorica, Narcis, Florin și mulți alții.',
      },
      {
        id: 'hide', kid: 'toma', title: 'De-a v-ați ascunselea',
        hello: 'Eu sunt Toma! Ne jucăm de-a v-ați ascunselea. Pariez că nu ne găsești!',
        replies: [
          { say: 'Ba vă găsesc pe toți!', answer: 'Ha, ha! Vedem noi! Închide ochii și numără!' },
          { say: 'Ascundeți-vă bine!', answer: 'Eu am cel mai bun loc din sat! Închide ochii!' },
        ],
        task: ['Găsește-i pe cei 6 copii ascunși.', 'Atinge locurile unde crezi că sunt.'],
        hard: ['Acum copiii nu se mai arată deloc.', 'Citește indiciul și ghicește locul fiecăruia.'],
        thanks: 'Ne-ai găsit! Data viitoare mă ascund și mai bine!',
        fact: 'În Delta Dunării, casele au acoperiș din stuf. Stuful ține cald iarna și răcoare vara.',
      },
    ],
    riddle: {
      title: 'Peste apă',
      task: ['Copiii vor să ajungă cu salcia la biserică, dar biserica e pe malul celălalt.', 'Luca vâslește, dar în barcă mai încap doar doi copii.'],
      thanks: 'Am ajuns cu toții! Fără tine, Luca, rămâneam pe mal.', by: 'margareta',
    },
    egg: {
      title: 'Oul-poveste',
      intro: 'Seara, bunica lui Luca aduce un ou pictat. Rotește-l cu degetul și află povestea zilei!',
      pages: [
        { title: 'Spre Ierusalim', text: 'Iisus mergea cu ucenicii Săi spre Ierusalim, orașul cel mare. Se apropia sărbătoarea Paștelui.' },
        { title: 'Măgărușul', text: 'Iisus a trimis doi ucenici după un măgăruș. Nu a venit călare pe un cal, ca regii, ci smerit și blând.' },
        { title: 'Osana!', text: 'Oamenii I-au ieșit înainte cu ramuri verzi și și-au întins hainele pe drum. Copiii strigau „Osana!”.' },
        { title: 'Salcia de azi', text: 'La noi nu cresc palmieri, așa că ducem la biserică ramuri de salcie. Ziua aceasta se numește Duminica Floriilor.' },
      ],
    },
    next: 'Mâine e Lunea Mare. Pornim spre Muntenia, unde o așteaptă pe Bubu o fetiță cu mulți miei!',
  },
  ...LATER_CHAPTERS,
];

/**
 * What the friends of the group say: `hi` when they are touched in a later
 * village, `cannot` when they are asked for something that is not their skill.
 * @type {Record<string, {hi: string[], cannot: string}>}
 */
export const FRIENDS = {
  luca: { hi: ['Oriunde e o apă, chemați-mă!', 'Mi-e dor de baltă, dar cu voi e mai vesel.'], cannot: 'Eu vâslesc. Aici nu pot ajuta.' },
  ilinca: { hi: ['Am salutat toate gâștele din sat!', 'Un miel mi-a mâncat fundița!'], cannot: 'Eu vorbesc cu animalele. Aici e nevoie de altcineva.' },
  ghita: { hi: ['Am mereu un bulgăre de lut în buzunar!', 'Uite, am făcut o fluierică de lut!'], cannot: 'Eu lucrez cu lutul. Aici nu ajută.' },
  sava: { hi: ['Cine vrea să fie dus în cârcă?', 'Azi am mâncat trei felii de pâine!'], cannot: 'Eu împing lucruri grele. Aici trebuie altceva.' },
  florica: { hi: ['Toc-toc-toc! Ghici ce cânt!', 'Știi că ritmul e peste tot? Ascultă pașii!'], cannot: 'Eu bat toaca. Acum nu e de folos.' },
  ionut: { hi: ['De sus se vede tot satul.', 'E frumos aici.'], cannot: 'Eu mă cațăr. Aici nu e nimic de urcat.' },
  ana: { hi: ['Nu-mi mai e frică deloc! Ei, puțin…', 'Am o lumânare de rezervă la mine.'], cannot: 'Eu aduc lumina. Aici se vede destul de bine.' },
  mariuca: { hi: ['Ghici unde m-am ascuns ieri!', 'Mică, dar isteață!'], cannot: 'Eu mă strecor prin locuri înguste. Aici nu am pe unde.' },
  matei: { hi: ['Bubu dragă, ești o floare, hai cu noi la sărbătoare!'], cannot: 'Eu știu rime. Aici nu ajută vorbele.' },
};

/** The regions, in the order of the chapters. */
export const REGIONS = CHAPTERS.map(c => c.region);
