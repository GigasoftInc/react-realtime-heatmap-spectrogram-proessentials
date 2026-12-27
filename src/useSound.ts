import { useEffect, useState } from 'react';
import { openMicrophone } from './microphone';
import { createRecording, type Sound } from './recording';

export type Source = { kind: 'song' } | { kind: 'microphone' } | { kind: 'file'; file: File };

const SONG = './nobody-renders-like-we-do.mp3';
/** The song starts here, so the heatmap is full from the first moment. */
const SONG_START = 20;
const SAMPLE_RATE = 44100;
const LARGEST_FILE = 20e6;

/** Opens a source and closes the one before. */
export function useSound(source: Source) {
  const [sound, setSound] = useState<Sound>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    let current = true;
    let opened: Sound | undefined;
    open(source).then(
      result => {
        // Another source was chosen while this one was loading.
        if (!current) return result.close();
        opened = result;
        setSound(result);
      },
      (reason: Error) => { if (current) setError(explain(reason)); });
    return () => {
      current = false;
      opened?.close();
      setSound(undefined);
      setError(undefined);
    };
  }, [source]);

  return { sound, error };
}

async function open(source: Source): Promise<Sound> {
  if (source.kind === 'microphone') return openMicrophone();
  if (source.kind === 'file') {
    if (source.file.size > LARGEST_FILE) throw new Error('Please choose a file with less than 20 MB.');
    return createRecording(await decode(await source.file.arrayBuffer()));
  }
  const response = await fetch(SONG);
  if (!response.ok) throw new Error('The song could not be loaded.');
  return createRecording(await decode(await response.arrayBuffer()), SONG_START);
}

function decode(data: ArrayBuffer) {
  return new OfflineAudioContext(1, 1, SAMPLE_RATE).decodeAudioData(data);
}

function explain(reason: Error) {
  switch (reason.name) {
    case 'NotAllowedError': return 'The microphone was not allowed. The browser asks again after a click on the symbol beside the address.';
    case 'NotFoundError': return 'No microphone was found.';
    case 'NotReadableError': return 'The microphone is used by another program.';
    case 'EncodingError': return 'The browser cannot read this file as sound.';
    default: return reason.message;
  }
}
