/**
 * @file The music of the game, composed for it; no melody is taken from
 * elsewhere. A note is [name, beats]; `null` is a rest. `bass` has one note
 * a bar, with 'm' after it where the chord is minor. `pulse` says on which
 * beats of the bar the chord is plucked.
 */

/** @typedef {{tempo: number, beats: number, pulse: number[], tune: Array<[string | null, number]>, bass: string[][]}} Song */

/** "Ceata lui Bubu": the song of the title. @type {Song} */
export const TITLE_SONG = {
  tempo: 100, beats: 4, pulse: [1, 2, 3],
  tune: [
    ['G4', 1], ['C5', 1], ['D5', 0.5], ['E5', 0.5], ['G5', 1],
    ['E5', 1.5], ['D5', 0.5], ['C5', 2],
    ['A4', 1], ['C5', 1], ['E5', 0.5], ['D5', 0.5], ['C5', 1],
    ['D5', 3], [null, 1],
    ['G4', 1], ['C5', 1], ['D5', 0.5], ['E5', 0.5], ['G5', 1],
    ['A5', 1.5], ['G5', 0.5], ['E5', 2],
    ['F5', 1], ['E5', 0.5], ['D5', 0.5], ['B4', 1], ['D5', 1],
    ['C5', 3], [null, 1],
  ],
  bass: [['C4'], ['A3', 'm'], ['F3'], ['G3'], ['C4'], ['F3'], ['G3'], ['C4']],
};

/**
 * "Pe malul bălții": the village of Dobrogea. Seven quick beats a bar, two and
 * two and three, the limping step of the dances of the region. @type {Song}
 */
export const DELTA_DANCE = {
  tempo: 268, beats: 7, pulse: [0, 2, 4],
  tune: [
    ['D5', 2], ['F#5', 2], ['A5', 3],
    ['G5', 2], ['F#5', 1], ['E5', 1], ['F#5', 3],
    ['E5', 2], ['G5', 2], ['F#5', 1], ['E5', 2],
    ['D5', 2], ['E5', 2], ['A4', 3],
    ['D5', 2], ['F#5', 2], ['A5', 3],
    ['B5', 2], ['A5', 1], ['G5', 1], ['A5', 3],
    ['G5', 1], ['F#5', 1], ['E5', 2], ['C#5', 1], ['E5', 2],
    ['D5', 4], [null, 3],
    ['B4', 2], ['D5', 2], ['G5', 3],
    ['F#5', 2], ['E5', 1], ['D5', 1], ['A5', 3],
    ['G5', 1], ['F#5', 1], ['E5', 2], ['B4', 3],
    ['C#5', 2], ['E5', 2], ['A5', 3],
    ['B4', 2], ['D5', 2], ['G5', 3],
    ['A5', 2], ['F#5', 2], ['D5', 3],
    ['E5', 1], ['F#5', 1], ['G5', 2], ['E5', 1], ['C#5', 2],
    ['D5', 4], [null, 3],
  ],
  bass: [['D4'], ['G3'], ['A3'], ['D4'], ['D4'], ['G3'], ['A3'], ['D4'],
    ['G3'], ['D4'], ['E3', 'm'], ['A3'], ['G3'], ['D4'], ['A3'], ['D4']],
};

/** "Printre stufuri": calm, for thinking and for the evening. @type {Song} */
export const REED_SONG = {
  tempo: 84, beats: 3, pulse: [1, 2],
  tune: [
    ['E5', 2], ['D5', 1], ['B4', 2], ['G4', 1], ['A4', 1], ['C5', 1], ['B4', 1], ['A4', 3],
    ['B4', 1], ['D5', 1], ['G5', 1], ['F#5', 2], ['D5', 1], ['E5', 1], ['C5', 1], ['A4', 1], ['G4', 3],
    ['C5', 2], ['E5', 1], ['D5', 2], ['B4', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['B4', 3],
    ['E5', 1], ['G5', 1], ['E5', 1], ['D5', 2], ['B4', 1], ['A4', 1], ['C5', 1], ['F#4', 1], ['G4', 3],
  ],
  bass: [['C4'], ['G3'], ['A3', 'm'], ['D3'], ['G3'], ['B3', 'm'], ['A3', 'm'], ['G3'],
    ['C4'], ['G3'], ['A3', 'm'], ['E3', 'm'], ['C4'], ['G3'], ['D3'], ['G3']],
};
