# React Real-Time Heatmap: Live Audio Spectrogram with Microphone

A React heatmap that moves. It shows a song, your microphone or your own sound file as a live spectrogram: 512,000 cells, 50 new columns per second, with the
spectrum of the moment below it. TypeScript, drawn on WebGPU by the C++ engine of ProEssentials in WebAssembly.

**See this repo live now in your browser:**
**[Live React real-time heatmap demo with microphone](https://gigasoft.com/react-realtime-heatmap-live-demo/)**. Nothing to install. Click Microphone and whistle.

![React real-time heatmap: spectrogram of a song with a popup for frequency, note and level, a color scale and the live spectrum](docs/React-Real-Time-Heatmap-Live-Audio-Spectrogram-ProEssentials.jpg)

- [React chart library](https://gigasoft.com/react-chart-library), what the library does
- [proessentials-react on npm](https://www.npmjs.com/package/proessentials-react)
- [28 React chart examples](https://github.com/GigasoftInc/react-chart-examples-typescript-proessentials), one file each: line, bar, pie, contour, real-time, 3D
- [React candlestick chart with trading signals](https://github.com/GigasoftInc/react-candlestick-chart-trading-signals-proessentials)
- [React 3D surface, heatmap and candlestick examples](https://github.com/GigasoftInc/proessentials-js-react-charts), four charts that share React state
- [React 3D surface chart](https://github.com/GigasoftInc/react-3d-surface-chart-webgpu-proessentials), 1.8 million points on WebGPU, or your own picture
- [React 3D animation of DNA repair](https://github.com/GigasoftInc/react-3d-animation-molecular-modeling-visualization-dna-repair-proessentials), a molecular model with four enzymes at work
- [React real-time 3D surface](https://github.com/GigasoftInc/react-realtime-3d-surface-spectrogram-webgpu-proessentials), a ripple tank and a 3D spectrogram, all points new in every picture
- [React high performance chart](https://github.com/GigasoftInc/react-fastest-high-performance-chart-webgpu-proessentials), 100 million points, all new in every frame
- [React CT and MRI viewer](https://github.com/GigasoftInc/react-ct-mri-dicom-nifti-viewer-proessentials), opens DICOM and NIfTI, with 3D, slices, profile and histogram
- [React LiDAR viewer](https://github.com/GigasoftInc/react-lidar-point-cloud-viewer-las-laz-proessentials), opens LAS and LAZ, with map and cross section
- [React 3D weather radar](https://github.com/GigasoftInc/react-nexrad-3d-weather-radar-viewer-proessentials), live NEXRAD scans, storms in 3D
- A real-time spectrogram in C#: [WPF](https://github.com/GigasoftInc/wpf-heatmap-realtime-spectrogram-computeshader-proessentials),
  [WinForms](https://github.com/GigasoftInc/winforms-heatmap-realtime-spectogram-computeshader-proessentials),
  [WinUI](https://github.com/GigasoftInc/winui-heatmap-realtime-spectrogram-computeshader-proessentials)

---

## Run it

```
git clone https://github.com/GigasoftInc/react-realtime-heatmap-spectrogram-proessentials.git
cd react-realtime-heatmap-spectrogram-proessentials
npm install
npm start
```

Then open the address it prints. The heatmap needs a browser with WebGPU. The spectrum below it works without.

---

## Live data in React

Fifty updates per second do not belong in the React state. Here the sound goes past React, straight into the charts. React holds what a person changes, the
source, the colors, the levels, and gets five readings per second for the line above the heatmap and the popup. Shortened from `src/LiveView.tsx`:

```tsx
useAnimation(running, () => {
  const added = stream.advance();
  if (added === 0) return;

  append(heatmap.current, stream, added, settings);
  showLevels(spectrum.current, levels, peaks);
  if (stream.newest() % 10 < added) report();
});
```

The heatmap only gets the new columns and moves the others to the left:

```ts
Pesgo1.PeData.Z.AppendData(levels, added);
Pesgo1.PeData.X.AppendData(times, added);
Pesgo1.PeFunction.Force3dxVerticeRebuild = true;
Pesgo1.PeFunction.ReinitializeResetImage();
```

One update takes about 5 milliseconds on a desktop PC in Chrome, with the Fourier transform and both charts. The number in the app is measured on your computer.

---

## What is in it

| file | shows |
| --- | --- |
| `src/LiveView.tsx` | The loop that feeds both charts, and the few readings that React gets |
| `src/Spectrogram.tsx` | The heatmap: append, colors, logarithmic axis, zoom while it runs |
| `src/SpectrumChart.tsx` | The levels of the moment as an area, the peaks as a line |
| `src/stream.ts` | The latest columns, outside of the React state |
| `src/spectrum.ts` | A fast Fourier transform with a Hann window, 4,096 samples to 512 levels in dB |
| `src/recording.ts`, `src/microphone.ts` | The sound of a recording or a microphone, with pause, and in step with what you hear |
| `src/useSound.ts` | A hook that opens a source and closes the one before |
| `src/useAnimation.ts` | A hook for the animation loop, with cleanup |
| `src/Popup.tsx`, `src/ColorScale.tsx`, `src/Controls.tsx` | Plain React around the charts |

Every source gives its microphone and audio device back when another one is chosen. It works with Strict Mode, which starts everything twice in development.

---

## Controls

| Input | Action |
| --- | --- |
| Song, Microphone, Open a sound file | The source. A file can also be dropped on the page, up to 20 MB |
| Pause and Start | Holds the picture, zoom and popup still work |
| Sound | Makes the song or the file audible |
| Mouse over the heatmap | Popup with frequency, musical note, level and time |
| Mouse wheel | Zoom |
| Drag in the heatmap | Zoom to the box, also while it runs |
| Right click | Menu with undo zoom, export and styles |
| Quietest, Loudest | The levels of the first and the last color |
| Logarithmic | Logarithmic or linear frequency axis |

---

## Your sound stays with you

The microphone is only measured in the browser. Nothing is recorded, and neither the microphone nor a file is sent anywhere. Browsers offer a microphone only to
pages with https and on localhost.

The song is "Nobody Renders Like We Do" by Gigasoft.

---

## License

ProEssentials is a commercial product, free for commercial use under USD 250,000 annual revenue. See [PEJS-LICENSE.md](PEJS-LICENSE.md) and
[gigasoft.com/license](https://gigasoft.com/license). The React component `proessentials-react` is MIT licensed.
