import type { Palette } from './colors';
import type { Source } from './useSound';

export interface Settings {
  source: Source;
  running: boolean;
  audible: boolean;
  palette: Palette;
  /** The levels of the first and the last color in dB. */
  quietest: number;
  loudest: number;
  logarithmic: boolean;
}

export type Change = Partial<Settings>;

export const START: Settings = {
  source: { kind: 'song' },
  running: true,
  audible: false,
  palette: 'Fire',
  quietest: -90,
  loudest: -10,
  logarithmic: true,
};

export function change(settings: Settings, changed: Change): Settings {
  // Another source always starts.
  return { ...settings, ...(changed.source && { running: true }), ...changed };
}
