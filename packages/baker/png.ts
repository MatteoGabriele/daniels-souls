import { deflateSync } from 'node:zlib'

export type Rgb = readonly [red: number, green: number, blue: number]

const MAX_COLORS = 256
const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const BIT_DEPTH = 8
const INDEXED_COLOR = 3

const CRC_POLYNOMIAL = 0xedb88320

const CRC_TABLE = Array.from({ length: 256 }, (_, seed) => {
  let value = seed

  for (let bit = 0; bit < 8; bit++) {
    const isOdd = (value & 1) === 1

    value >>>= 1

    if (isOdd) {
      value ^= CRC_POLYNOMIAL
    }
  }

  return value >>> 0
})

function checksum(bytes: Buffer): number {
  let value = -1

  for (const byte of bytes) {
    value = (CRC_TABLE[(value ^ byte) & 255] ?? 0) ^ (value >>> 8)
  }

  return (value ^ -1) >>> 0
}

function chunk(name: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(name), data])
  const out = Buffer.alloc(body.length + 8)

  out.writeUInt32BE(data.length)
  body.copy(out, 4)
  out.writeUInt32BE(checksum(body), body.length + 4)

  return out
}

/** Encodes the pixels as a PNG with a palette. A null pixel is transparent. */
export function encodePng(width: number, colors: readonly (Rgb | null)[]): Buffer {
  const palette: Rgb[] = [[0, 0, 0]]
  const known = new Map<string, number>()
  const height = colors.length / width
  const rows = Buffer.alloc(height * (width + 1))

  colors.forEach((color, index) => {
    if (!color) {
      return
    }

    const key = color.join()
    const entry = known.get(key) ?? palette.push(color) - 1

    known.set(key, entry)
    rows[Math.floor(index / width) * (width + 1) + 1 + (index % width)] = entry
  })

  if (palette.length > MAX_COLORS) {
    throw new Error(`The sheet has ${palette.length} colors. The limit is ${MAX_COLORS}.`)
  }

  const header = Buffer.alloc(13)

  header.writeUInt32BE(width)
  header.writeUInt32BE(height, 4)
  header[8] = BIT_DEPTH
  header[9] = INDEXED_COLOR

  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', header),
    chunk('PLTE', Buffer.from(palette.flat())),
    chunk('tRNS', Buffer.from([0])),
    chunk('IDAT', deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}
