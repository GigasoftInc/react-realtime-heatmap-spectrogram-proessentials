import { PERGB } from 'proessentials-react';

export const BACKGROUND = PERGB(255, 17, 24, 32);
export const TEXT = PERGB(255, 220, 226, 232);
export const GRID = PERGB(255, 130, 144, 158);
export const BLUE = PERGB(255, 64, 156, 255);
export const YELLOW = PERGB(255, 230, 180, 40);

type Rgb = [red: number, green: number, blue: number];

/** From quiet to loud. */
export const PALETTES = {
  Fire: [[0, 0, 4], [40, 11, 84], [101, 21, 110], [159, 42, 99], [212, 72, 66], [245, 125, 21], [250, 193, 39], [252, 255, 164]],
  Ocean: [[4, 8, 24], [12, 34, 82], [17, 79, 140], [21, 133, 171], [52, 185, 173], [135, 222, 157], [233, 250, 190]],
  Rainbow: [[0, 0, 60], [0, 0, 200], [0, 160, 230], [0, 200, 90], [240, 230, 0], [250, 120, 0], [200, 0, 0], [255, 255, 255]],
  Gray: [[8, 10, 14], [255, 255, 255]],
} satisfies Record<string, Rgb[]>;

export type Palette = keyof typeof PALETTES;

/** The colors for the chart, which blends between them. */
export function chartColors(palette: Palette) {
  return PALETTES[palette].map(([red, green, blue]) => PERGB(255, red, green, blue));
}

/** The same colors for the scale beside the chart. */
export function gradient(palette: Palette) {
  return `linear-gradient(to top, ${PALETTES[palette].map(color => `rgb(${color.join(' ')})`).join(', ')})`;
}
