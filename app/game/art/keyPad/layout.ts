export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export interface PadKey extends Box {
  id: string
  letters: string
  wear: number
}

export const FACE = { width: 208, height: 282 }
export const DISPLAY: Box = { x: 16, y: 30, width: 176, height: 38 }

const KEY = { width: 54, height: 42, left: 17, top: 88, stepX: 60, stepY: 46 }

const KEYS = [
  { id: '1', letters: '', wear: 0.12 },
  { id: '2', letters: 'ABC', wear: 0.08 },
  { id: '3', letters: 'DEF', wear: 0.05 },
  { id: '4', letters: 'GHI', wear: 0.1 },
  { id: '5', letters: 'JKL', wear: 0.16 },
  { id: '6', letters: 'MNO', wear: 0.06 },
  { id: '7', letters: 'PQRS', wear: 0.46 },
  { id: '8', letters: 'TUV', wear: 0.52 },
  { id: '9', letters: 'WXYZ', wear: 0.1 },
  { id: 'X', letters: '', wear: 0.2 },
  { id: '0', letters: '', wear: 0.14 },
  { id: '<', letters: '', wear: 0.26 },
]

export const PAD_KEYS: PadKey[] = KEYS.map((key, i) => ({
  ...key,
  x: KEY.left + (i % 3) * KEY.stepX,
  y: KEY.top + Math.floor(i / 3) * KEY.stepY,
  width: KEY.width,
  height: KEY.height,
}))
