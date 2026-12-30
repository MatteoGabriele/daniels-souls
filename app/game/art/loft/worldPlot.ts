import { noise } from '#engine/math'

type Coast = readonly (readonly [number, number])[]

const TAKEN: Coast[] = [
  [
    [-168, 66],
    [-156, 71],
    [-128, 70],
    [-95, 72],
    [-80, 73],
    [-84, 62],
    [-93, 58],
    [-80, 52],
    [-77, 62],
    [-65, 60],
    [-56, 52],
    [-66, 45],
    [-75, 38],
    [-81, 31],
    [-80, 25],
    [-84, 30],
    [-97, 28],
    [-97, 19],
    [-87, 21],
    [-82, 9],
    [-78, 8],
    [-92, 14],
    [-105, 20],
    [-115, 31],
    [-124, 40],
    [-125, 49],
    [-135, 58],
    [-152, 59],
    [-165, 55],
  ],
  [
    [60, 69],
    [75, 73],
    [105, 77],
    [140, 73],
    [170, 70],
    [179, 66],
    [163, 60],
    [156, 52],
    [150, 59],
    [135, 54],
    [140, 47],
    [128, 40],
    [127, 35],
    [121, 39],
    [122, 30],
    [110, 20],
    [107, 10],
    [101, 13],
    [104, 1],
    [98, 10],
    [92, 22],
    [80, 14],
    [77, 7],
    [72, 20],
    [58, 25],
    [58, 18],
    [44, 12],
    [35, 29],
    [28, 37],
    [40, 42],
    [48, 42],
    [60, 50],
  ],
  [
    [129, 31],
    [141, 34],
    [145, 43],
    [140, 43],
    [137, 37],
  ],
  [
    [-10, 36],
    [-10, 44],
    [-2, 44],
    [-5, 49],
    [4, 52],
    [9, 55],
    [5, 60],
    [14, 68],
    [26, 71],
    [42, 67],
    [60, 69],
    [60, 50],
    [48, 42],
    [30, 45],
    [26, 36],
    [20, 38],
    [14, 44],
    [18, 38],
    [10, 43],
    [0, 37],
  ],
  [
    [-10, 51],
    [1, 50],
    [2, 54],
    [-4, 59],
    [-10, 55],
  ],
]

const NEXT: Coast[] = [
  [
    [-55, 76],
    [-20, 76],
    [-22, 70],
    [-42, 60],
    [-52, 66],
  ],
  [
    [-79, 9],
    [-62, 11],
    [-50, 1],
    [-35, -6],
    [-39, -18],
    [-48, -27],
    [-58, -38],
    [-66, -46],
    [-68, -55],
    [-75, -50],
    [-71, -30],
    [-71, -18],
    [-81, -6],
    [-78, 2],
  ],
  [
    [-17, 15],
    [-16, 27],
    [-6, 34],
    [10, 35],
    [20, 31],
    [32, 30],
    [36, 22],
    [43, 11],
    [51, 11],
    [40, -4],
    [40, -16],
    [33, -27],
    [27, -35],
    [18, -35],
    [12, -17],
    [13, -5],
    [9, 4],
    [-8, 4],
  ],
  [
    [113, -22],
    [130, -12],
    [137, -15],
    [142, -10],
    [153, -27],
    [150, -39],
    [138, -35],
    [130, -32],
    [115, -35],
  ],
  [
    [96, 5],
    [105, -6],
    [116, -8],
    [118, 4],
    [108, 1],
  ],
]

interface MapPixel {
  x: number
  y: number
  isTaken: boolean
}

function isInside(coast: Coast, x: number, y: number): boolean {
  const isInsideCoast = coast.reduce((inside, [ax, ay], i) => {
    const [bx, by] = coast[(i + 1) % coast.length] ?? [ax, ay]

    if (ay > y === by > y) {
      return inside
    }

    const crossing = ((bx - ax) * (y - ay)) / (by - ay) + ax

    return x < crossing ? !inside : inside
  }, false)

  return isInsideCoast
}

export function plotWorld(width: number, height: number): MapPixel[] {
  const pixels: MapPixel[] = []

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const lon = -170 + ((x + 0.5) / width) * 352
      const lat = 77 - ((y + 0.5) / height) * 133
      const isOn = (coast: Coast) => isInside(coast, lon, lat)

      const isTaken = TAKEN.some(isOn)
      const isNext = NEXT.some(isOn)

      if (isTaken) {
        pixels.push({ x, y, isTaken: true })
      } else if (isNext) {
        pixels.push({ x, y, isTaken: noise(x * 7 + y * 31) > 0.94 })
      }
    }
  }

  return pixels
}
