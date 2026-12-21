import { playFaithJingle } from './faithJingle'
import { kick, midiToFrequency as note, noise, organ, playNow, tone } from './synth'

function saxTone(start: number, pitch: number, duration: number, volume: number): void {
  tone(0.25, note(pitch - 1), note(pitch), start, duration, volume, undefined, { slide: 0.04, hold: 0.7, vibrato: duration > 0.3 ? 6 : 0, vibratoRate: 5.5, vibratoDelay: 0.15 })
  tone('triangle', note(pitch - 12), note(pitch - 12), start, duration, volume, undefined, { hold: 0.6 })
}

export const sounds = {
  jump: () => playNow((t) => tone(0.5, note(60), note(67), t, 0.09, 0.05, undefined, { slide: 0.07 })),
  doubleJump: () => playNow((t) => tone(0.25, note(67), note(76), t, 0.1, 0.05, undefined, { slide: 0.08 })),
  headStomp: () => playNow((t) => {
    tone(0.5, note(55), note(79), t, 0.12, 0.07, undefined, { slide: 0.1 })
    kick(t, undefined, 0.35)
  }),
  land: () => playNow((t) => noise(t, 0.03, 0.06, true)),
  swing: (combo: number) => playNow((t) => noise(t, combo === 2 ? 0.09 : 0.05, 0.12, true)),
  hit: () => playNow((t) => {
    noise(t, 0.03, 0.3)
    tone(0.5, 1400, 700, t, 0.05, 0.06)
    kick(t, undefined, 0.3)
  }),
  bones: () => playNow((t) => {
    for (let i = 0; i < 6; i++) {
      noise(t + i * 0.045, 0.025, 0.18)
      tone(0.25, 1200 + Math.random() * 900, 600, t + i * 0.045, 0.03, 0.04)
    }
  }),
  rattle: () => playNow((t) => {
    for (let i = 0; i < 3; i++) noise(t + i * 0.05, 0.02, 0.12)
  }),
  hurt: () => playNow((t) => {
    tone(0.5, 330, 110, t, 0.22, 0.1)
    noise(t, 0.08, 0.15, true)
  }),
  death: () => playNow((t) => {
    ;[71, 70, 69].forEach((pitch, i) => {
      const last = i === 2
      tone(0.5, note(pitch), note(last ? pitch - 5 : pitch), t + i * 0.32, last ? 0.9 : 0.3, 0.09, undefined, { vibrato: last ? 8 : 0, vibratoRate: 6, slide: 0.9 })
    })
  }),
  dash: () => playNow((t) => noise(t, 0.15, 0.1, true)),
  heal: () => playNow((t) => {
    ;[72, 76, 79, 84].forEach((pitch, i) => tone(0.25, note(pitch), note(pitch), t + i * 0.05, 0.12, 0.07))
  }),
  tape: () => playNow((t) => {
    noise(t, 0.02, 0.25)
    tone(0.5, 200, 300, t + 0.04, 0.25, 0.04)
  }),
  slam: () => playNow((t) => {
    kick(t, undefined, 0.7)
    noise(t, 0.35, 0.25, true)
  }),
  bossArrives: () => playNow((t) => {
    ;[52, 51, 50, 45].forEach((pitch, i) => saxTone(t + i * 0.22, pitch, i === 3 ? 0.7 : 0.2, 0.09))
  }),
  honk: () => playNow((t) => {
    noise(t, 0.08, 0.05)
    saxTone(t + 0.04, 40, 0.35, 0.1)
  }),
  saxBlast: () => playNow((t) => {
    ;[64, 67, 71].forEach((pitch, i) => saxTone(t + i * 0.06, pitch, 0.12, 0.06))
  }),
  saxRiff: () => playNow((t) => {
    ;[69, 72, 74, 75, 76, 81].forEach((pitch, i) => saxTone(t + i * 0.09, pitch, i === 5 ? 0.6 : 0.1, 0.06))
  }),
  jukebox: () => playNow((t) => organ(t, [64, 68, 71, 76], 0.9, undefined, 0.05)),
  recover: () => playNow((t) => {
    organ(t, [62, 66, 69], 0.5, undefined, 0.05)
    ;[74, 78, 81, 86].forEach((pitch, i) => tone(0.125, note(pitch), note(pitch), t + 0.1 + i * 0.07, 0.14, 0.07))
  }),
  faith: () => playNow(playFaithJingle),
  shutter: () => playNow((t) => {
    noise(t, 0.3, 0.3, true)
    kick(t + 0.25, undefined, 0.6)
  }),
  door: () => playNow((t) => organ(t, [64, 68, 71, 76], 1.4, undefined, 0.05)),
}
