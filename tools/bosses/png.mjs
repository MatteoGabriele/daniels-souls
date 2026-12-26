import { deflateSync } from 'node:zlib'

const CRC_TABLE = Array.from({ length: 256 }, (_, seed) => {
  let value = seed
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
  return value >>> 0
})

function chunk(name, data) {
  const body = Buffer.concat([Buffer.from(name), data])
  const crc = body.reduce((value, byte) => CRC_TABLE[(value ^ byte) & 255] ^ (value >>> 8), -1)
  const out = Buffer.alloc(body.length + 8)
  out.writeUInt32BE(data.length)
  body.copy(out, 4)
  out.writeUInt32BE((crc ^ -1) >>> 0, body.length + 4)
  return out
}

export function encodePng(width, colors) {
  const palette = [[0, 0, 0]]
  const known = new Map()
  const height = colors.length / width
  const rows = Buffer.alloc(height * (width + 1))
  colors.forEach((color, index) => {
    if (!color) return
    const key = color.join()
    if (!known.has(key)) known.set(key, palette.push(color) - 1)
    rows[Math.floor(index / width) * (width + 1) + 1 + (index % width)] = known.get(key)
  })
  if (palette.length > 256) throw new Error(`The sheet has ${palette.length} colors. The limit is 256.`)
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 3
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  return Buffer.concat([signature, chunk('IHDR', header), chunk('PLTE', Buffer.from(palette.flat())), chunk('tRNS', Buffer.from([0])), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}
