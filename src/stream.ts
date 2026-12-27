import type { Sound } from './recording';
import { BLOCK, createSpectrum, SILENCE, type Range } from './spectrum';

/** Columns per second. */
export const RATE = 50;

export interface Size {
  rows: number;
  columns: number;
}

/** The latest columns of a sound. It changes many times per second, so it lives outside of the React state. */
export interface Stream extends Size {
  sound: Sound;
  /** The frequency of each row in Hz. */
  frequencies: Float32Array;
  /** The number of the newest column. Divided by RATE it is the time in seconds. */
  newest: () => number;
  /** Measures the columns up to the present moment and gives their number. */
  advance: () => number;
  /** The levels of one column in dB. */
  column: (number: number) => Float32Array;
}

export function createStream(sound: Sound, { rows, columns }: Size, range: Omit<Range, 'rows'>): Stream {
  const spectrum = createSpectrum(sound.sampleRate, { rows, ...range });
  const block = new Float32Array(BLOCK);
  const levels = Array.from({ length: columns }, () => new Float32Array(rows).fill(SILENCE));
  const column = (number: number) => levels[((number % columns) + columns) % columns];
  const present = () => Math.floor(sound.time() * RATE);
  let newest = present() - columns;

  function advance() {
    const now = present();
    const added = Math.min(Math.max(now - newest, 0), columns);
    for (let number = now - added + 1; number <= now; number++) {
      const time = number / RATE;
      if (sound.time() - time > sound.reach) {
        column(number).fill(SILENCE);
      } else {
        sound.read(time, block);
        spectrum.measure(block, column(number));
      }
    }
    newest += Math.max(now - newest, 0);
    return added;
  }

  advance();
  return { sound, rows, columns, frequencies: spectrum.frequencies, newest: () => newest, advance, column };
}
