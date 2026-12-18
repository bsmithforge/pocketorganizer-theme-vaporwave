// Makes the sounds in sounds/. Run it with `node tools/sounds.mjs` after changing it.
// Each one is a few soft notes of an electric piano, as in the smooth music of old shopping malls,
// made from sine waves here so that they are as free to use as the rest of the theme.

import { writeFileSync } from 'node:fs'

const rate = 22050
const folder = new URL('../sounds/', import.meta.url)

/** The frequency of a note, counted in half steps from A4. */
const note = name => {
  const steps = { C: -9, 'C#': -8, D: -7, 'D#': -6, E: -5, F: -4, 'F#': -3, G: -2, 'G#': -1, A: 0, 'A#': 1, B: 2 }
  const [, letter, octave] = name.match(/^([A-G]#?)(\d)$/)
  return 440 * 2 ** ((steps[letter] + (octave - 4) * 12) / 12)
}

/**
 * One note: a sine wave bent by another at the same pitch, which softens as it fades, and a short
 * bright ping at the start, like the metal bar inside an electric piano.
 */
function play(out, { at, pitch, length = 0.25, loud = 1, bright = 1 }) {
  const start = Math.round(at * rate)
  const f = note(pitch)
  for (const detune of [-0.003, 0.003]) {
    const g = f * (1 + detune)
    // Far above the note, but never above what a file at this rate can hold.
    const high = Math.min(14, Math.floor(rate / 2 / g) - 2)
    for (let i = 0; start + i < out.length; i++) {
      const t = i / rate
      const fade = Math.exp(-t / length)
      const rise = Math.min(1, t / 0.004)
      // A slow wobble, like a tape that has been played many times.
      const wobble = 1 + 0.0015 * Math.sin(2 * Math.PI * 5 * t)
      const soft = 1.1 * bright * Math.exp(-t / (length * 0.6))
      const ping = 0.9 * bright * Math.exp(-t / 0.018)
      const bend = soft * Math.sin(2 * Math.PI * g * t) + ping * Math.sin(2 * Math.PI * g * high * t)
      out[start + i] += 0.5 * loud * rise * fade * Math.sin(2 * Math.PI * g * wobble * t + bend)
    }
  }
}

/** Two echoes, for the dreamy room around the notes. */
function echo(out) {
  for (const [delay, gain] of [
    [0.071, 0.28],
    [0.113, 0.18],
  ]) {
    const d = Math.round(delay * rate)
    for (let i = out.length - 1; i >= d; i--) out[i] += out[i - d] * gain
  }
}

function sound(name, seconds, peak, notes) {
  const out = new Float64Array(Math.round(seconds * rate))
  for (const each of notes) play(out, each)
  echo(out)
  // Fades out at the end, so that nothing clicks.
  const tail = Math.round(0.04 * rate)
  for (let i = 0; i < tail; i++) out[out.length - 1 - i] *= i / tail
  const highest = Math.max(...out.map(Math.abs))
  const samples = new Int16Array(out.length)
  for (const [i, value] of out.entries()) samples[i] = Math.round((value / highest) * peak * 32767)
  writeFileSync(new URL(`${name}.wav`, folder), wav(samples))
}

/** A plain WAV file: 16 bits, one channel. */
function wav(samples) {
  const data = Buffer.from(samples.buffer)
  const head = Buffer.alloc(44)
  head.write('RIFF', 0)
  head.writeUInt32LE(36 + data.length, 4)
  head.write('WAVE', 8)
  head.write('fmt ', 12)
  head.writeUInt32LE(16, 16)
  head.writeUInt16LE(1, 20)
  head.writeUInt16LE(1, 22)
  head.writeUInt32LE(rate, 24)
  head.writeUInt32LE(rate * 2, 28)
  head.writeUInt16LE(2, 32)
  head.writeUInt16LE(16, 34)
  head.write('data', 36)
  head.writeUInt32LE(data.length, 40)
  return Buffer.concat([head, data])
}

// Quiet: 1 is as loud as a file can be. Moving is heard most often, so it is the quietest.
sound('move', 0.16, 0.1, [{ at: 0, pitch: 'B5', length: 0.05, bright: 0.5 }])
sound('choose', 0.3, 0.18, [
  { at: 0, pitch: 'E5', length: 0.08 },
  { at: 0.05, pitch: 'B5', length: 0.1 },
])
sound('open', 0.45, 0.17, [
  { at: 0, pitch: 'C5', length: 0.12, bright: 0.7 },
  { at: 0.04, pitch: 'E5', length: 0.12, bright: 0.7 },
  { at: 0.08, pitch: 'G5', length: 0.12, bright: 0.7 },
  { at: 0.12, pitch: 'B5', length: 0.16, bright: 0.7 },
])
sound('close', 0.35, 0.15, [
  { at: 0, pitch: 'G5', length: 0.08, bright: 0.6 },
  { at: 0.05, pitch: 'C5', length: 0.12, bright: 0.6 },
])
sound('on', 0.3, 0.17, [
  { at: 0, pitch: 'C5', length: 0.07 },
  { at: 0.045, pitch: 'E5', length: 0.12 },
])
sound('off', 0.3, 0.15, [
  { at: 0, pitch: 'E5', length: 0.07, bright: 0.7 },
  { at: 0.045, pitch: 'C5', length: 0.12, bright: 0.7 },
])
sound('problem', 0.5, 0.2, [
  { at: 0, pitch: 'G#4', length: 0.14, bright: 0.5 },
  { at: 0.09, pitch: 'G4', length: 0.2, bright: 0.5 },
  { at: 0.09, pitch: 'C#4', length: 0.2, bright: 0.4, loud: 0.6 },
])
