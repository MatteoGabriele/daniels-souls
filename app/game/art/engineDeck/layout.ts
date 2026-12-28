import type { Light } from '../lighting'
import { ROOM } from '../serviceLayout'

const { left: LEFT } = ROOM

export const CONSOLE = { x: LEFT + 22, top: 132 }
export const TIN = { x: LEFT + 58, y: CONSOLE.top }
export const AUDIT = { x: LEFT + 54, y: 82 }
export const FAN = { x: LEFT + 221, y: 95, radius: 37, rim: 43 }
export const BEAMS = [LEFT + 80, LEFT + 164, LEFT + 268]
export const TUBE_LAMP = { x: LEFT + 48, y: 55 }
export const BEACON = { x: LEFT + 125, y: 77 }
export const NOTICE = { x: LEFT + 287, y: 84, width: 25, height: 16 }
export const NOTICE_LAMP = { x: NOTICE.x + 12, y: NOTICE.y - 9 }
export const RADIO = { x: CONSOLE.x + 5, y: CONSOLE.top - 34 }
export const BUCKET = { x: LEFT + 173, y: 148 }

export const ENGINE_DECK_LIGHTS: Light[] = [
  { x: LEFT + 46, y: 116, radius: 48, strength: 0.6, tint: [8, 26, 26] },
  { x: LEFT + 52, y: 82, radius: 64, strength: 0.34, tint: [10, 20, 26] },
  { x: BEACON.x, y: 100, radius: 54, strength: 0.5, tint: [36, 18, 4] },
  { x: FAN.x, y: 98, radius: 78, strength: 0.46, tint: [8, 26, 36] },
  { x: FAN.x - 14, y: 152, radius: 66, strength: 0.42, tint: [6, 24, 32] },
  { x: NOTICE_LAMP.x, y: 92, radius: 44, strength: 0.5, tint: [34, 22, 8] },
]
