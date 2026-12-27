import type { Sound } from './recording';
import { BLOCK } from './spectrum';

/** The browser keeps this many of the latest samples. */
const HISTORY = 16384;

/** Asks for the microphone. The sound is only measured, it is not recorded and not sent. */
export async function openMicrophone(): Promise<Sound> {
  if (!navigator.mediaDevices) throw new Error('This browser gives a microphone only to pages with https.');
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  });
  const context = new AudioContext();
  const latest = new AnalyserNode(context, { fftSize: HISTORY });
  context.createMediaStreamSource(stream).connect(latest);
  const history = new Float32Array(HISTORY);

  return {
    sampleRate: context.sampleRate,
    reach: (HISTORY - BLOCK) / context.sampleRate,
    hum: 80,
    time: () => context.currentTime,
    read(end, block) {
      latest.getFloatTimeDomainData(history);
      const ago = Math.round((context.currentTime - end) * context.sampleRate);
      const start = Math.min(Math.max(HISTORY - ago - block.length, 0), HISTORY - block.length);
      block.set(history.subarray(start, start + block.length));
    },
    start() {
      if (context.state !== 'closed') void context.resume();
    },
    pause() {
      if (context.state !== 'closed') void context.suspend();
    },
    close() {
      for (const track of stream.getTracks()) track.stop();
      void context.close();
    },
  };
}
