/** @file Which songs are heard in which chapter. */

import { DELTA_DANCE, EGG_DANCE, FIRE_SONG, NIGHT_SONG, PLAIN_DANCE, REED_SONG, SUNDAY_HORA, WATER_DANCE, WHEEL_DANCE } from './songs.js';

/**
 * The song of the village, a quieter one for the missions, and the missions
 * where the dance goes on. On Holy Friday there is no music at all.
 * @type {Record<string, {village: import('./songs.js').Song | null, play: import('./songs.js').Song | null, dances: string[]}>}
 */
export const MUSIC = {
  dobrogea: { village: DELTA_DANCE, play: REED_SONG, dances: ['hide'] },
  muntenia: { village: PLAIN_DANCE, play: REED_SONG, dances: ['lambs', 'whitewash'] },
  oltenia: { village: WHEEL_DANCE, play: REED_SONG, dances: ['pottery'] },
  banat: { village: FIRE_SONG, play: FIRE_SONG, dances: [] },
  crisana: { village: EGG_DANCE, play: REED_SONG, dances: ['dye'] },
  maramures: { village: null, play: null, dances: [] },
  bucovina: { village: NIGHT_SONG, play: NIGHT_SONG, dances: [] },
  moldova: { village: SUNDAY_HORA, play: SUNDAY_HORA, dances: [] },
  transilvania: { village: WATER_DANCE, play: WATER_DANCE, dances: [] },
};
