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
