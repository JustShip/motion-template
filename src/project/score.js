import { brief } from "./brief.js";

// Original, deterministic stereo score. Notes use MIDI pitch numbers.
// A slow chord change and one short bell mark each cut.
export function score() {
  const rate = 48000,
    frames = Math.round(rate * brief.duration);
  const pcm = new Float64Array(frames * 2);
  const { timer, week, end } = brief.beats;
  function tone(at, key, gain, pan = 0, soft = false) {
    const frequency = 440 * 2 ** ((key - 69) / 12);
    const start = Math.round(at * rate),
      length = Math.min(frames - start, rate * (soft ? 7 : 4));
    for (let i = 0; i < length; i++) {
      const t = i / rate,
        ph = 2 * Math.PI * frequency * t;
      const env =
        (1 - Math.exp(-t * (soft ? 2.8 : 120))) *
        Math.exp(-t * (soft ? 0.53 : 1.34)) *
        Math.min(1, (length - i) / rate);
      const sample =
        gain *
        env *
        (Math.sin(ph) + 0.21 * Math.sin(2.002 * ph) + 0.08 * Math.sin(3.008 * ph) * Math.exp(-t * 4));
      pcm[2 * (i + start)] += sample * (1 - pan);
      pcm[2 * (i + start) + 1] += sample * (1 + pan);
    }
  }
  for (const [at, root] of [
    [0, 50],
    [timer, 45],
    [timer + 3, 47],
    [week, 43],
    [week + 3, 45],
    [end, 50],
  ]) {
    tone(at, root, 0.126, 0, true);
    tone(at, root + 7, 0.071, -0.27, true);
    tone(at, root + 16, 0.046, 0.31, true);
  }
  for (const [at, key] of [
    [0.12, 74],
    [1.18, 81],
    [2, 78],
    [timer, 76],
    [timer + 0.67, 73],
    [timer + 2.65, 81],
    [timer + 3.6, 78],
    [week, 71],
    [week + 0.77, 74],
    [week + 1.24, 78],
    [week + 2.12, 81],
    [week + 3.6, 76],
    [end, 74],
    [end + 0.56, 81],
    [end + 1.1, 86],
  ]) {
    tone(at, key, 0.175, 0.21 * Math.sin(at));
    tone(at + 0.24, key, 0.028, -0.28);
  }
  const wav = Buffer.alloc(44 + frames * 4);
  wav.write("RIFF");
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 4, 28);
  wav.writeUInt16LE(4, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(frames * 4, 40);
  for (let i = 0; i < pcm.length; i++) {
    const tail = Math.min(1, (pcm.length - i) / (rate * 1.6));
    wav.writeInt16LE(Math.round(Math.tanh(pcm[i] * 1.7) * tail * 31000), 44 + 2 * i);
  }
  return wav;
}
