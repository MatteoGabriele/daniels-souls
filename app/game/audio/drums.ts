import { clap, kick, noise, tone } from './synth'

const CONGA_STEPS: Record<number, [from: number, to: number]> = { 3: [230, 190], 6: [170, 130], 10: [230, 190], 14: [170, 130] }

export function playDrums(time: number, swung: number, step: number, bossBeat: boolean, output?: AudioNode): void {
  if (step === 0 || step === 8 || (bossBeat && (step === 4 || step === 12))) kick(time, output)
  if (step === 4 || step === 12) clap(time, output)
  const conga = CONGA_STEPS[step]
  if (conga) tone('triangle', conga[0], conga[1], swung, 0.12, 0.2, output, { hold: 0.15 })
  if (step === 6 || step === 14) {
    tone(0.5, 810, 810, swung, 0.06, 0.018, output, { hold: 0.2 })
    tone(0.5, 540, 540, swung, 0.06, 0.012, output, { hold: 0.2 })
  }
  noise(swung, 0.02, step % 2 ? 0.018 : 0.04, false, output)
}
