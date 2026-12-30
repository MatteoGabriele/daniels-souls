import { context2d, drawSprite, type Palette, type SpriteRows } from '#engine/pixel'

const GLOVE: SpriteRows = [
  '................',
  '.....#####......',
  '...##rrrrr##....',
  '..#rrwrrrrrr#...',
  '..#rwrrrrrrrr#..',
  '.#rrwrrrrrrrr#..',
  '.#rrrrrrrrrrr#..',
  '.#rrrr##rrrrr#..',
  '.#rrr#rr#rrrr#..',
  '..#rr#rrr#rr#...',
  '..#rrr#rr#rr#...',
  '...#rrr##rr#....',
  '...#########....',
  '...#wwwwwww#....',
  '...#wwwwwww#....',
  '...#########....',
]

const BOLT: SpriteRows = [
  '................',
  '........####....',
  '.......#ggg#....',
  '......#ggg#.....',
  '.....#ggg#......',
  '....#ggg#.......',
  '...#ggg#####....',
  '..#gggggggg#....',
  '..#####gwg#.....',
  '.....#gwg#......',
  '....#gwg#.......',
  '....#wg#........',
  '...#wg#.........',
  '...#g#..........',
  '...##...........',
  '................',
]

const REST: SpriteRows = [
  '................',
  '.......#........',
  '......#y#.......',
  '......#yy#......',
  '.....#yfy#......',
  '....#yfffy#.....',
  '...#yffwfy#.....',
  '...#yfwwfy#.....',
  '...#yffwfy#.....',
  '....#yyyy#......',
  '.##..####..##...',
  '#dd######dd#....',
  '.##dddddd##.....',
  '.##dddddd##.....',
  '#dd######dd#....',
  '.##......##.....',
]

const OPEN: SpriteRows = [
  '................',
  '..#########.....',
  '..#ddddddd#.....',
  '..#d#####d#.....',
  '..#d#kkk#d#.....',
  '..#d#kkk#d#..#..',
  '..#d#kkk#d#..##.',
  '..#d#kkk######y#',
  '..#d#kkk#yyyyyy#',
  '..#d#kkk######y#',
  '..#d#kkk#d#..##.',
  '..#d#kkk#d#..#..',
  '..#d#kkk#d#.....',
  '..#d#kkk#d#.....',
  '..#########.....',
  '................',
]

const CLIMB: SpriteRows = [
  '................',
  '...##......##...',
  '...#d######d#...',
  '...#dddddddd#...',
  '...#d######d#...',
  '...#d#....#d#...',
  '...#d######d#...',
  '...#dddddddd#...',
  '...#d######d#...',
  '...#d#....#d#...',
  '...#d######d#...',
  '...#dddddddd#...',
  '...#d######d#...',
  '...#d#....#d#...',
  '...##......##...',
  '................',
]

const LOOK: SpriteRows = [
  '................',
  '.....#####......',
  '...##wwwww##....',
  '..#wwyyyyyww#...',
  '..#wyyyyyyyw#...',
  '.#wyywyyyyyyw#..',
  '.#wywyyyyyyyw#..',
  '.#wyyyyyyyyyw#..',
  '.#wyyyyyyyyyw#..',
  '..#wyyyyyyyw#...',
  '..#wwyyyyyww#...',
  '...##wwwww###...',
  '.....#####dd#...',
  '..........#dd#..',
  '...........#dd#.',
  '............###.',
]

const TALK: SpriteRows = [
  '................',
  '.##############.',
  '#wwwwwwwwwwwwww#',
  '#wwwwwwwwwwwwww#',
  '#wwwwwwwwwwwwww#',
  '#ww###w##w###ww#',
  '#ww###w##w###ww#',
  '#wwwwwwwwwwwwww#',
  '#wwwwwwwwwwwwww#',
  '.####www#######.',
  '....#ww#........',
  '....#w#.........',
  '....##..........',
  '................',
  '................',
  '................',
]

const PLUG: SpriteRows = [
  '................',
  '...##....##.....',
  '..#ww#..#ww#....',
  '..#ww#..#ww#....',
  '..#ww#..#ww#....',
  '.############...',
  '.#dddddddddd#...',
  '.#dyydddddddd#..',
  '.#dyydddddddd#..',
  '.#dddddddddd#...',
  '..#dddddddd#....',
  '...##dddd##.....',
  '.....#dd#.......',
  '.....#dd####....',
  '......#ddddd#...',
  '.......#####....',
]

const WHEEL: SpriteRows = [
  '.....######.....',
  '...##dddddd##...',
  '..#ddd####ddd#..',
  '.#dd##yyyy##dd#.',
  '.#d#..#yy#..#d#.',
  '#dd#..#yy#..#dd#',
  '#d###.#yy#.###d#',
  '#d#yyyyddyyyy#d#',
  '#d#yyyyddyyyy#d#',
  '#d###.#yy#.###d#',
  '#dd#..#yy#..#dd#',
  '.#d#..#yy#..#d#.',
  '.#dd##yyyy##dd#.',
  '..#ddd####ddd#..',
  '...##dddddd##...',
  '.....######.....',
]

const COLORS: Palette = {
  '#': '#14080a',
  r: '#c0263a',
  w: '#f4ead6',
  y: '#ffe27a',
  d: '#a8823a',
  k: '#2a1410',
  g: '#00dc82',
  f: '#ff7a2a',
}

const ICONS = {
  glove: GLOVE,
  bolt: BOLT,
  rest: REST,
  open: OPEN,
  climb: CLIMB,
  look: LOOK,
  talk: TALK,
  plug: PLUG,
  wheel: WHEEL,
} satisfies Record<string, SpriteRows>

export type TouchIconName = keyof typeof ICONS

export const TOUCH_ICON_SIZE = 16

export function drawTouchIcon(canvas: HTMLCanvasElement, name: TouchIconName): void {
  const ctx = context2d(canvas)

  ctx.clearRect(0, 0, TOUCH_ICON_SIZE, TOUCH_ICON_SIZE)
  drawSprite(ctx, ICONS[name], COLORS, 0, 0)
}
