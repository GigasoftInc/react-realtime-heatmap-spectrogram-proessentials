import { useReducer } from 'react';
import { Controls } from './Controls';
import { LiveView } from './LiveView';
import { change, START } from './settings';
import { useSound } from './useSound';

export function App() {
  const [settings, onChange] = useReducer(change, START);
  const { sound, error } = useSound(settings.source);
  const { kind } = settings.source;

  return (
    <main
      onDragOver={event => event.preventDefault()}
      onDrop={event => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) onChange({ source: { kind: 'file', file } });
      }}
    >
      <header>
        <h1>React Real-Time Heatmap: Live Audio Spectrogram</h1>
        <p>
          <a href="https://gigasoft.com/react-chart-library">React chart library by Gigasoft</a>
          <a href="https://github.com/GigasoftInc/react-realtime-heatmap-spectrogram-proessentials">Source on GitHub</a>
        </p>
      </header>
      <section>
        <Controls settings={settings} onChange={onChange} />
        {error && <p role="alert">{error}</p>}
        <LiveView sound={sound} settings={settings} />
      </section>
      <footer>
        {kind === 'song' && 'The song is "Nobody Renders Like We Do" by Gigasoft.'}
        {kind === 'microphone' && 'The microphone is only measured in this browser. Nothing is recorded, nothing is sent.'}
        {kind === 'file' && 'The file stays in this browser. Nothing is sent.'}
      </footer>
    </main>
  );
}
