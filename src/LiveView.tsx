import { useEffect, useRef, useState } from 'react';
import type { PesgoChart } from 'proessentials-react';
import { ColorScale } from './ColorScale';
import { Popup } from './Popup';
import { hertz, loudest, noteOf, readingAt, type Reading } from './readout';
import type { Sound } from './recording';
import type { Settings } from './settings';
import { append, Spectrogram, type Place } from './Spectrogram';
import { showLevels, SpectrumChart } from './SpectrumChart';
import { createStream, RATE, type Size, type Stream } from './stream';
import { useAnimation } from './useAnimation';
import { useWebGpu } from './useWebGpu';

const RANGE = { lowest: 40, highest: 10000, logarithmic: true };

/** The peaks fall by this many dB per second. */
const FALL = 15;

interface Now {
  loudest: Reading;
  pointed?: { place: Place; reading: Reading };
  /** Milliseconds for one update, transform and both charts. */
  cost: number;
}

interface Props {
  sound?: Sound;
  settings: Settings;
}

/** Feeds both charts. The sound goes to the charts directly, React only gets a few readings per second. */
export function LiveView({ sound, settings }: Props) {
  const [stream, setStream] = useState<Stream>();
  const [now, setNow] = useState<Now>();
  const heatmap = useRef<PesgoChart>(null);
  const spectrum = useRef<PesgoChart>(null);
  const peaks = useRef<Float32Array>(undefined);
  const place = useRef<Place>(undefined);
  const cost = useRef(0);
  const size = useRef<Size>(undefined);
  const webGpu = useWebGpu();
  const { running, audible } = settings;

  useEffect(() => {
    if (!sound) return;
    // A phone has fewer pixels and a smaller graphics card.
    size.current ??= Math.min(window.innerWidth, window.innerHeight) < 600 ? { rows: 256, columns: 500 } : { rows: 512, columns: 1000 };
    const created = createStream(sound, size.current, RANGE);
    peaks.current = created.column(created.newest()).slice();
    setStream(created);
  }, [sound]);

  useEffect(() => {
    if (running) sound?.start();
    else sound?.pause();
  }, [sound, running]);

  useEffect(() => { sound?.setAudible?.(audible); }, [sound, audible]);

  function report() {
    if (!stream) return;
    let pointed: Now['pointed'];
    if (place.current && heatmap.current) {
      const { ok, graphX, graphY } = heatmap.current.PeFunction.ConvPixelToGraph(place.current.x, place.current.y);
      const reading = ok ? readingAt(stream, graphX, graphY) : undefined;
      if (reading) pointed = { place: place.current, reading };
    }
    setNow({ loudest: loudest(stream), pointed, cost: cost.current });
  }

  useAnimation(running && stream !== undefined && stream.sound === sound, () => {
    if (!stream || !peaks.current) return;
    const started = performance.now();
    const added = stream.advance();
    if (added === 0) return;

    const levels = stream.column(stream.newest());
    peaks.current.forEach((peak, row, all) => { all[row] = Math.max(levels[row], peak - (FALL * added) / RATE); });
    if (heatmap.current) append(heatmap.current, stream, added, settings);
    if (spectrum.current) showLevels(spectrum.current, levels, peaks.current);

    cost.current += (performance.now() - started - cost.current) / 20;
    if (stream.newest() % 10 < added) report();
  });

  if (!stream) return <div className="live" />;
  return (
    <div className="live">
      <dl className="readout">
        <div><dt>Loudest</dt><dd>{now && hertz(now.loudest.frequency)}</dd></div>
        <div><dt>Note</dt><dd>{now && noteOf(now.loudest.frequency)}</dd></div>
        <div><dt>Level</dt><dd>{now && `${now.loudest.level.toFixed(1)} dB`}</dd></div>
        {webGpu && <div><dt>Heatmap</dt><dd>{(stream.rows * stream.columns).toLocaleString('en-US')} cells</dd></div>}
        <div><dt>New columns</dt><dd>{RATE} per second</dd></div>
        <div><dt>Update</dt><dd>{now && `${now.cost.toFixed(1)} ms`}</dd></div>
      </dl>
      <div className="heatmap">
        {webGpu === false && <p>The live heatmap needs WebGPU, and this browser does not offer it. The spectrum below does without.</p>}
        {webGpu && (
          <Spectrogram
            chart={heatmap}
            stream={stream}
            settings={settings}
            onPoint={at => {
              place.current = at;
              report();
            }}
          />
        )}
        {now?.pointed && <Popup {...now.pointed} />}
      </div>
      <ColorScale settings={settings} />
      <div className="spectrum">
        <SpectrumChart chart={spectrum} stream={stream} settings={settings} />
      </div>
    </div>
  );
}
