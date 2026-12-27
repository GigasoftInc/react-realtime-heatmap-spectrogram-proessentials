/** A sound that runs, from a recording or a microphone. */
export interface Sound {
  sampleRate: number;
  /** Seconds since the start. Stands still while the sound is paused. */
  time: () => number;
  /** Fills a block with the samples before a time, the newest last. */
  read: (time: number, block: Float32Array) => void;
  /** How many seconds back it can be read. */
  reach: number;
  /** What is lower, in Hz, is mostly the hum of the room. */
  hum?: number;
  start: () => void;
  pause: () => void;
  /** Only a recording can be heard. */
  setAudible?: (audible: boolean) => void;
  /** Gives the microphone and the audio device back. A closed sound cannot start again. */
  close: () => void;
}

export type Recording = Pick<AudioBuffer, 'sampleRate' | 'duration' | 'length' | 'numberOfChannels' | 'getChannelData'>;

const wallClock = () => performance.now() / 1000;

/** Repeats a recording. It runs without being heard until it is made audible, browsers allow that only after a click. */
export function createRecording(recording: Recording, start = 0): Sound {
  const samples = mixChannels(recording);
  let clock = wallClock;
  let position = start;
  let since: number | undefined;
  let audible = false;
  let closed = false;
  let context: AudioContext | undefined;
  let speaker: AudioBufferSourceNode | undefined;

  const time = () => (since === undefined ? position : position + clock() - since);

  function follow(next: () => number) {
    position = time();
    clock = next;
    if (since !== undefined) since = clock();
  }

  function play() {
    silence();
    if (!context || !audible || since === undefined) return;
    speaker = context.createBufferSource();
    speaker.buffer = recording as AudioBuffer;
    speaker.loop = true;
    speaker.connect(context.destination);
    speaker.start(0, time() % recording.duration);
  }

  function silence() {
    speaker?.stop();
    speaker = undefined;
  }

  return {
    sampleRate: recording.sampleRate,
    reach: Infinity,
    time,
    read(end, block) {
      const start = Math.round(end * recording.sampleRate) - block.length;
      for (let i = 0; i < block.length; i++) block[i] = start + i < 0 ? 0 : samples[(start + i) % samples.length];
    },
    start() {
      if (closed || since !== undefined) return;
      since = clock();
      play();
    },
    pause() {
      position = time();
      since = undefined;
      silence();
    },
    async setAudible(on) {
      if (closed || audible === on) return;
      audible = on;
      if (!on) {
        silence();
        follow(wallClock);
        return;
      }
      const device = (context ??= new AudioContext());
      await device.resume();
      if (!audible || device.state !== 'running') return;
      // The picture follows the clock of the audio device, so both stay together.
      follow(() => device.currentTime);
      play();
    },
    close() {
      silence();
      closed = true;
      audible = false;
      void context?.close();
    },
  };
}

function mixChannels(recording: Recording) {
  const samples = new Float32Array(recording.length);
  for (let channel = 0; channel < recording.numberOfChannels; channel++) {
    const data = recording.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) samples[i] += data[i] / recording.numberOfChannels;
  }
  return samples;
}
