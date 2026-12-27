import { RATE, type Stream } from './stream';

export interface Reading {
  /** Seconds before the newest column. */
  ago: number;
  frequency: number;
  level: number;
}

/** The loudest frequency of the present moment, without the hum of a room. */
export function loudest(stream: Stream): Reading {
  const levels = stream.column(stream.newest());
  const { hum = 0 } = stream.sound;
  let top = stream.frequencies.findIndex(frequency => frequency >= hum);
  for (let row = top + 1; row < levels.length; row++) if (levels[row] > levels[top]) top = row;
  return { ago: 0, frequency: stream.frequencies[top], level: levels[top] };
}

/** The level at a time and a frequency, undefined outside of the heatmap. */
export function readingAt(stream: Stream, time: number, frequency: number): Reading | undefined {
  const { rows, columns, frequencies } = stream;
  const [lowest, highest] = [frequencies[0], frequencies[rows - 1]];
  const column = Math.round(time * RATE);
  const row = Math.round(((rows - 1) * Math.log(frequency / lowest)) / Math.log(highest / lowest));
  const back = stream.newest() - column;
  if (!(row >= 0 && row < rows && back >= 0 && back < columns)) return undefined;
  return { ago: back / RATE, frequency, level: stream.column(column)[row] };
}

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/** The nearest musical note, A4 for 440 Hz. */
export function noteOf(frequency: number) {
  const key = Math.round(69 + 12 * Math.log2(frequency / 440));
  return `${NOTES[key % 12]}${Math.floor(key / 12) - 1}`;
}

export function hertz(frequency: number) {
  return `${Math.round(frequency).toLocaleString('en-US')} Hz`;
}
