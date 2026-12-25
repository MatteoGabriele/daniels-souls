import { getBus, midiToFrequency, noise, tone } from '../synth'
import { noiseLoop } from './noiseLoop'

export type Voice = (time: number, output: AudioNode) => void

const random = (low: number, high: number) => low + Math.random() * (high - low)

function gust(time: number, seconds: number, from: number, to: number, volume: number, output: AudioNode, width = 2, peak = 0.45): void {
  const context = getBus()?.context
  if (!context) return
  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const gain = context.createGain()
  source.buffer = noiseLoop(context)
  source.loop = true
  filter.type = 'bandpass'
  filter.Q.value = width
  filter.frequency.setValueAtTime(from, time)
  filter.frequency.exponentialRampToValueAtTime(to, time + seconds)
  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(volume, time + seconds * peak)
  gain.gain.linearRampToValueAtTime(0, time + seconds)
  source.connect(filter).connect(gain).connect(output)
  source.start(time, Math.random() * 10)
  source.stop(time + seconds + 0.05)
}

function vowel(output: AudioNode, first: number, second: number): AudioNode {
  const context = output.context
  const input = context.createGain()
  for (const [frequency, level] of [[first, 1], [second, 0.45]] as const) {
    const filter = context.createBiquadFilter()
    const gain = context.createGain()
    filter.type = 'bandpass'
    filter.frequency.value = frequency
    filter.Q.value = 5
    gain.gain.value = level
    input.connect(filter).connect(gain).connect(output)
  }
  return input
}

const strike = (time: number, frequency: number, seconds: number, volume: number, output: AudioNode, partials: readonly (readonly [number, number])[]) => {
  for (const [ratio, share] of partials) tone('triangle', frequency * ratio, frequency * ratio, time, seconds / Math.sqrt(ratio), volume * share, output, { hold: 0.01 })
}

const IRON = [[1, 1], [1.58, 0.5], [2.24, 0.35], [3.61, 0.15]] as const

export const hammer: Voice = (time, output) => {
  const hits = 2 + Math.floor(Math.random() * 3)
  for (let i = 0; i < hits; i++) {
    const at = time + i * 0.82
    strike(at, 660 * random(0.98, 1.02), 0.7, 0.08, output, IRON)
    noise(at, 0.03, 0.08, true, output)
  }
}

export const drip: Voice = (time, output) => {
  const pitch = random(700, 1100)
  tone('triangle', pitch, pitch * 1.5, time, 0.06, 0.12, output, { slide: 0.05, hold: 0.1 })
}

export const crow: Voice = (time, output) => {
  for (let i = 0; i < 3; i++) tone(0.25, 560, 400, time + i * 0.34, 0.2, 0.06, vowel(output, 900, 1500), { slide: 0.18, vibrato: 45, vibratoRate: 34 })
}

export const trainHorn: Voice = (time, output) => {
  for (const [offset, seconds] of [[0, 1.6], [2.1, 1.5], [4, 0.45], [4.8, 2.6]] as const) {
    for (const note of [51, 54, 58, 63]) tone(0.35, midiToFrequency(note) * 0.98, midiToFrequency(note), time + offset, seconds, 0.022, output, { attack: 0.12, slide: 0.15, hold: 0.8 })
  }
}

export const sprinkler: Voice = (time, output) => {
  for (let i = 0; i < 14; i++) gust(time + i * 0.21, 0.13, 3200, 2200, 0.05, output, 1.5, 0.1)
}

export const tubeFlicker: Voice = (time, output) => {
  for (const offset of [0, 0.09, 0.31, 0.38, 0.8]) {
    noise(time + offset, 0.012, 0.07, false, output)
    tone(0.125, 120, 120, time + offset, random(0.05, 0.25), 0.035, output)
  }
}

export const waterCooler: Voice = (time, output) => {
  for (let i = 0; i < 4; i++) tone('triangle', 150 + i * 22, 300 + i * 30, time + i * 0.19, 0.14, 0.12, output, { slide: 0.12, hold: 0.2 })
}

export const fanSpin: Voice = (time, output) => {
  tone(0.4, 90, 280, time, 3.2, 0.02, output, { attack: 1, slide: 2.2, hold: 0.6 })
  gust(time, 5, 400, 1300, 0.14, output, 1.5)
}

export const diskChatter: Voice = (time, output) => {
  let at = time
  for (let i = 0; i < 22; i++) {
    tone('triangle', random(280, 480), 200, at, 0.022, 0.09, output)
    at += Math.random() < 0.2 ? 0.17 : 0.035
  }
}

export const batteryChirp: Voice = (time, output) => tone(0.5, 1046, 1046, time, 0.11, 0.035, output)

export const steam: Voice = (time, output) => gust(time, 2.6, 3000, 1500, 0.13, output, 0.8, 0.08)

export const lavaBubble: Voice = (time, output) => {
  for (let i = 0; i < 5; i++) tone('triangle', random(70, 100), random(150, 210), time + i * random(0.13, 0.24), 0.13, 0.18, output, { slide: 0.12, hold: 0.2 })
}
