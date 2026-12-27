import type { CSSProperties } from 'react';
import { hertz, noteOf, type Reading } from './readout';
import type { Place } from './Spectrogram';
import { SILENCE } from './spectrum';

/** What is under the mouse, beside it. */
export function Popup({ place: { x, y }, reading: { ago, frequency, level } }: { place: Place; reading: Reading }) {
  return (
    <dl className="popup" style={{ '--x': `${x}px`, '--y': `${y}px` } as CSSProperties}>
      <dt>Frequency</dt><dd>{hertz(frequency)}</dd>
      <dt>Note</dt><dd>{noteOf(frequency)}</dd>
      <dt>Level</dt><dd>{level > SILENCE ? `${level.toFixed(1)} dB` : 'silent'}</dd>
      <dt>Time</dt><dd>{ago.toFixed(1)} s ago</dd>
    </dl>
  );
}
