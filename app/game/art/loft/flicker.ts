import { noise } from '../../pixel'

const SPELL = 9
const LENGTH = 0.9

export function emblemPower(clock: number): number {
  const spell = Math.floor(clock / SPELL)
  const age = clock - spell * SPELL - 2 - noise(spell + 17) * 5
  if (age < 0 || age > LENGTH) return 1
  if (noise(Math.floor(age * 18) + spell * 31) > 0.5) return 1
  return age > 0.3 && age < 0.55 ? 0 : 0.35
}
