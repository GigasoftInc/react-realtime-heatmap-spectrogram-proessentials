import type { Dispatch } from 'react';
import { PALETTES, type Palette } from './colors';
import type { Change, Settings } from './settings';

/** The colors need at least this many dB between the quietest and the loudest level. */
const SPAN = 20;

interface Props {
  settings: Settings;
  onChange: Dispatch<Change>;
}

export function Controls({ settings, onChange }: Props) {
  const { source, running, audible, palette, quietest, loudest, logarithmic } = settings;
  return (
    <div className="controls">
      <div role="group" aria-label="Source">
        <button aria-pressed={source.kind === 'song'} onClick={() => onChange({ source: { kind: 'song' } })}>Song</button>
        <button aria-pressed={source.kind === 'microphone'} onClick={() => onChange({ source: { kind: 'microphone' } })}>Microphone</button>
        <label className="button" data-pressed={source.kind === 'file'}>
          {source.kind === 'file' ? source.file.name : 'Open a sound file'}
          <input
            type="file"
            accept="audio/*"
            onChange={event => {
              const file = event.target.files?.[0];
              if (file) onChange({ source: { kind: 'file', file } });
              event.target.value = '';
            }}
          />
        </label>
      </div>
      <div role="group" aria-label="Playback">
        <button onClick={() => onChange({ running: !running })}>{running ? 'Pause' : 'Start'}</button>
        <label>
          <input
            type="checkbox"
            checked={audible && source.kind !== 'microphone'}
            disabled={source.kind === 'microphone'}
            onChange={event => onChange({ audible: event.target.checked })}
          />
          Sound
        </label>
      </div>
      <div role="group" aria-label="Colors">
        {(Object.keys(PALETTES) as Palette[]).map(name =>
          <button key={name} aria-pressed={name === palette} onClick={() => onChange({ palette: name })}>{name}</button>)}
      </div>
      <div role="group" aria-label="Scales">
        <label>
          Quietest
          <input type="range" min={-110} max={-SPAN} value={quietest} onChange={event => onChange({ quietest: Math.min(event.target.valueAsNumber, loudest - SPAN) })} />
        </label>
        <label>
          Loudest
          <input type="range" min={-90} max={0} value={loudest} onChange={event => onChange({ loudest: Math.max(event.target.valueAsNumber, quietest + SPAN) })} />
        </label>
        <label>
          <input type="checkbox" checked={logarithmic} onChange={event => onChange({ logarithmic: event.target.checked })} />
          Logarithmic
        </label>
      </div>
    </div>
  );
}
