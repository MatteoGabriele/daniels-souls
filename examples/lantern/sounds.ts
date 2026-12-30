import { kick, midiToFrequency, noise, playNow, tone } from '#engine/audio'

const notes = (start: number, pitches: readonly number[], gap: number): void => {
  pitches.forEach((pitch, index) => {
    const frequency = midiToFrequency(pitch)

    tone(0.25, frequency, frequency, start + index * gap, gap * 1.4, 0.05)
  })
}

export const sounds = {
  jump: (): void => playNow((time) => noise(time, 0.06, 0.03)),
  light: (): void => playNow((time) => notes(time, [64, 69, 76], 0.07)),

  stomp: (): void =>
    playNow((time) => {
      kick(time)
      noise(time, 0.08, 0.1, true)
    }),

  hurt: (): void => playNow((time) => tone(0.5, 320, 90, time, 0.25, 0.08)),
}
