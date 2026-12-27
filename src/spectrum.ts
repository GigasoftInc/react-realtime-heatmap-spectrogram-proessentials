/** Samples that make one column. */
export const BLOCK = 4096;

/** The level of silence in dB. */
export const SILENCE = -120;

export interface Range {
  rows: number;
  /** In Hz. */
  lowest: number;
  highest: number;
  logarithmic: boolean;
}

export interface Spectrum {
  /** The frequency of each row in Hz. */
  frequencies: Float32Array;
  /** Writes the level of each row in dB. A sine wave of full volume has 0 dB. */
  measure: (samples: Float32Array, levels: Float32Array) => void;
}

export function createSpectrum(sampleRate: number, { rows, lowest, highest, logarithmic }: Range): Spectrum {
  const at = (row: number) => {
    const part = row / (rows - 1);
    return logarithmic ? lowest * (highest / lowest) ** part : lowest + (highest - lowest) * part;
  };
  const transform = createTransform(BLOCK);
  const last = BLOCK / 2;
  const bins = new Float32Array(last + 1);
  const binOf = (frequency: number) => (frequency * BLOCK) / sampleRate;

  function measure(samples: Float32Array, levels: Float32Array) {
    transform(samples, bins);
    for (let row = 0; row < rows; row++) {
      const center = binOf(at(row));
      if (center > last) {
        levels[row] = SILENCE;
        continue;
      }
      const below = Math.min(Math.floor(center), last - 1);
      let level = bins[below] + (bins[below + 1] - bins[below]) * (center - below);
      // At high frequencies a row covers several bins. The loudest one counts, so no tone gets lost between two rows.
      const end = Math.min(binOf(at(row + 0.5)), last);
      for (let bin = Math.ceil(binOf(at(row - 0.5))); bin <= end; bin++) level = Math.max(level, bins[bin]);
      levels[row] = level;
    }
  }

  return { frequencies: Float32Array.from({ length: rows }, (_, row) => at(row)), measure };
}

/** A fast Fourier transform with a Hann window. Gives the level of size / 2 + 1 frequencies in dB. */
function createTransform(size: number) {
  const window = Float32Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size));
  const cos = Float32Array.from({ length: size / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / size));
  const sin = Float32Array.from({ length: size / 2 }, (_, i) => Math.sin((2 * Math.PI * i) / size));
  const steps = Math.log2(size);
  const order = Uint16Array.from({ length: size }, (_, i) => {
    let reversed = 0;
    for (let step = 0; step < steps; step++) reversed |= ((i >> step) & 1) << (steps - 1 - step);
    return reversed;
  });
  const real = new Float32Array(size);
  const imaginary = new Float32Array(size);

  return (samples: Float32Array, levels: Float32Array) => {
    for (let i = 0; i < size; i++) real[i] = samples[order[i]] * window[order[i]];
    imaginary.fill(0);

    for (let half = 1; half < size; half *= 2) {
      const stride = size / (2 * half);
      for (let start = 0; start < size; start += 2 * half) {
        for (let k = 0; k < half; k++) {
          const a = start + k;
          const b = a + half;
          const re = real[b] * cos[k * stride] + imaginary[b] * sin[k * stride];
          const im = imaginary[b] * cos[k * stride] - real[b] * sin[k * stride];
          real[b] = real[a] - re;
          imaginary[b] = imaginary[a] - im;
          real[a] += re;
          imaginary[a] += im;
        }
      }
    }

    // The window halves the amplitude, and half of it is in the negative frequencies.
    for (let bin = 0; bin < levels.length; bin++) {
      const amplitude = (4 * Math.hypot(real[bin], imaginary[bin])) / size;
      levels[bin] = Math.max(SILENCE, 20 * Math.log10(amplitude));
    }
  };
}
