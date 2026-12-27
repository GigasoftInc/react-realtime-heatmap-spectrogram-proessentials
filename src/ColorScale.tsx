import { gradient } from './colors';
import type { Settings } from './settings';

const STEPS = 4;

/** The colors of the heatmap with their levels. */
export function ColorScale({ settings: { palette, quietest, loudest } }: { settings: Settings }) {
  const labels = Array.from({ length: STEPS + 1 }, (_, i) => loudest + ((quietest - loudest) * i) / STEPS);
  return (
    <div className="color-scale" aria-label={`Colors from ${quietest} to ${loudest} dB`}>
      <div style={{ background: gradient(palette) }} />
      <ol>{labels.map(level => <li key={level}>{Math.round(level)}</li>)}</ol>
    </div>
  );
}
