import { denVent } from '../level'

const TOP = 42

export const VEIL = {
  left: denVent.x + 4,
  width: 90,
  top: TOP,
  floor: denVent.y,
  height: denVent.y - TOP,
  hooks: 9,
}

export const smooth = (value: number) => {
  const t = Math.min(1, Math.max(0, value))

  return t * t * (3 - 2 * t)
}
