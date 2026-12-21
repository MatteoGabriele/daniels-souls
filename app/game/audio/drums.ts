import { clap, kick, noise, tone } from './synth'

const JUNGLE_STEPS = [0, 3, 6, 10, 12]

export function playDrums(time: number, swung: number, step: number, bossBeat: boolean, breakdown: boolean, output?: AudioNode): void {
  if (breakdown) {
    if (step === 4 || step === 12) playSnap(time, output)
    if (step === 0) kick(time, output, 0.3)
    return
  }
  if (step === 0 || step === 8 || (bossBeat && (step === 4 || step === 12))) kick(time, output)
  if (step === 4 || step === 12) {
    clap(time, output)
    playSnap(time, output)
  }
  if (JUNGLE_STEPS.includes(step)) tone('triangle', 150, 105, swung, 0.13, 0.16, output, { hold: 0.15 })
  noise(swung, 0.03, step % 4 === 2 ? 0.05 : 0.018, false, output)
}

function playSnap(time: number, output?: AudioNode): void {
  noise(time, 0.025, 0.12, false, output)
  tone(0.5, 2200, 1500, time, 0.02, 0.02, output, { hold: 0.1 })
}
