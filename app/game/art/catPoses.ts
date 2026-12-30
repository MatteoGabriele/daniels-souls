import type { SpriteRows } from '#engine/pixel'

export interface Pose {
  body: SpriteRows
  legs: SpriteRows
  tail: SpriteRows
  lift?: number
}

const BODY: SpriteRows = [
  '..........K..K',
  '..........KKKK',
  '..........KeWe',
  '...WKKKWWWWWnW',
  '..WWKKKWWWWWW.',
  '...wWWWWWWWww.',
  '..............',
  '..............',
]

const LEGS = {
  stand: ['', '', '', '', '', '', '....w.W..w.W..', '....w.W..w.W..'],
  stepA: ['', '', '', '', '', '', '....w.W..w.W..', '...w...W..W...'],
  stepB: ['', '', '', '', '', '', '....w.W..w.W..', '.....W..w...W.'],
  reach: ['', '', '', '', '', '', '...wW.....wW..', '..wW........wW'],
  gather: ['', '', '', '', '', '', '.....wWwW.....', '......wW......'],
  rise: ['', '', '', '', '', '', '..wW......wW..', '.wW.........W.'],
  fall: ['', '', '', '', '', '', '....wW...wW...', '....w.W...w.W.'],
  crouch: ['', '', '', '', '', '', '...wWW..wWW...', '..............'],
  pounce: ['', '', '', '', '', '', '..wW.......WWW', '.wW..........W'],
  cling: ['', '', '', '', '', '', '...wW.....wW..', '...w.......W..', '...w.......W..'],
  pat: ['', '', '', '', '', '', '...wW......WW.', '...w.........W', '...w..........'],
} satisfies Record<string, SpriteRows>

const TAILS = {
  up: ['.KK', '.K.', '.K.', '..K'],
  curl: ['KK.', '.K.', '.K.', '..K'],
  back: ['', '', 'K..', '.KK'],
  trail: ['', '', '', 'KKK'],
} satisfies Record<string, SpriteRows>

const SIT: SpriteRows = [
  '........K..K..',
  '........KKKK..',
  '........KeWe..',
  '........WWnW..',
  '......KKWWW...',
  '.....KKKWWW...',
  '....WKKWWWW...',
  '...WWWWWWWW...',
  '...wWWWWWWW...',
  '...wWWWw.WW...',
]

const SIT_TAIL: SpriteRows = ['', '', '', '', '', '', '', '', 'K..', '.KK']
const SIT_FLICK: SpriteRows = ['', '', '', '', '', '', '', 'K..', 'K..', '.KK']

const GROOM_UP: SpriteRows = [
  '..............',
  '........K..K..',
  '........KKKK..',
  '........KkWk.W',
  '......KKWWnWWW',
  '.....KKKWWW...',
  '....WKKWWWW...',
  '...WWWWWWWW...',
  '...wWWWWWWW...',
  '...wWWWw.WW...',
]

const GROOM_DOWN: SpriteRows = [
  '..............',
  '..............',
  '........K..K..',
  '........KKKK..',
  '......KKKkWkWW',
  '.....KKKWWnWW.',
  '....WKKWWWW...',
  '...WWWWWWWW...',
  '...wWWWWWWW...',
  '...wWWWw.WW...',
]

const PAW_UP: SpriteRows = [
  '........K..K..',
  '........KKKK..',
  '........KeWe..',
  '........WWnW..',
  '......KKWWW...',
  '.....KKKWWWW..',
  '....WKKWWW.W..',
  '...WWWWWWW....',
  '...wWWWWWW....',
  '...wWWWwW.....',
]

const PAW_OUT: SpriteRows = [
  '........K..K..',
  '........KKKK..',
  '........KeWe..',
  '........WWnW..',
  '......KKWWW.WW',
  '.....KKKWWWWW.',
  '....WKKWWW....',
  '...WWWWWWW....',
  '...wWWWWWW....',
  '...wWWWwW.....',
]

const UPRIGHT: SpriteRows = [
  '........K..K..',
  '........KKKKWW',
  '........KeWewW',
  '........WWnWWw',
  '.......KWWWWw.',
  '......KKWWWw..',
  '......KKWWW...',
  '.....KKKWWW...',
  '.....KKWWWw...',
  '....WKWWWW....',
  '....WWWWWW....',
  '....wWWWWw....',
  '....wWW.WW....',
  '....wWWW.WW...',
]

const UPRIGHT_BACK: SpriteRows = [
  '........K..K..',
  '........KKKK..',
  '........KeWe..',
  '........WWnW..',
  '.......KWWWWW.',
  '......KKWWwWW.',
  ...UPRIGHT.slice(6),
]

const UPRIGHT_TAIL: SpriteRows = ['', '', '', '', '', '', '', '', '', '', '', 'K..', 'K..', '.KK']

const LOAF: SpriteRows = [
  '..........K..K',
  '..........KKKK',
  '..........KeWe',
  '...WKKKWWWWWnW',
  '..WWKKKWWWWWWw',
  '..wWWWWWWWWWw.',
]

const LOAF_TAIL: SpriteRows = ['', '', '', '', '.K.', 'KK.']
const LOAF_FLICK: SpriteRows = ['', '', '', '', '', 'KKK']

const STRETCH: SpriteRows = [
  '..............',
  '...WKKW.......',
  '..WWKKKWW.....',
  '..WWWWWWWWK..K',
  '..Ww..wWWWKKKK',
  '..Ww....WWKeWe',
  '..Ww.....WWWnW',
  '..Ww....wWWWWW',
]

const STRETCH_TAIL: SpriteRows = ['K.', '.K', '.K']

const EMPTY: SpriteRows = []

export const POSES = {
  stand: { body: BODY, legs: LEGS.stand, tail: TAILS.up },
  standCurl: { body: BODY, legs: LEGS.stand, tail: TAILS.curl },
  stepA: { body: BODY, legs: LEGS.stepA, tail: TAILS.up },
  stepB: { body: BODY, legs: LEGS.stepB, tail: TAILS.up },
  reach: { body: BODY, legs: LEGS.reach, tail: TAILS.back },
  gather: { body: BODY, legs: LEGS.gather, tail: TAILS.back, lift: 1 },
  rise: { body: BODY, legs: LEGS.rise, tail: TAILS.trail },
  tuck: { body: BODY, legs: LEGS.gather, tail: TAILS.trail },
  fall: { body: BODY, legs: LEGS.fall, tail: TAILS.up },
  crouch: { body: BODY, legs: LEGS.crouch, tail: TAILS.back, lift: -1 },
  pounce: { body: BODY, legs: LEGS.pounce, tail: TAILS.trail },
  cling: { body: BODY, legs: LEGS.cling, tail: TAILS.up },
  pat: { body: BODY, legs: LEGS.pat, tail: TAILS.curl },
  sit: { body: SIT, legs: EMPTY, tail: SIT_TAIL },
  sitFlick: { body: SIT, legs: EMPTY, tail: SIT_FLICK },
  groomUp: { body: GROOM_UP, legs: EMPTY, tail: SIT_TAIL },
  groomDown: { body: GROOM_DOWN, legs: EMPTY, tail: SIT_TAIL },
  pawUp: { body: PAW_UP, legs: EMPTY, tail: SIT_TAIL },
  pawOut: { body: PAW_OUT, legs: EMPTY, tail: SIT_FLICK },
  upright: { body: UPRIGHT, legs: EMPTY, tail: UPRIGHT_TAIL },
  uprightBack: { body: UPRIGHT_BACK, legs: EMPTY, tail: UPRIGHT_TAIL },
  loaf: { body: LOAF, legs: EMPTY, tail: LOAF_TAIL },
  loafFlick: { body: LOAF, legs: EMPTY, tail: LOAF_FLICK },
  stretch: { body: STRETCH, legs: EMPTY, tail: STRETCH_TAIL },
} satisfies Record<string, Pose>

export type PoseName = keyof typeof POSES

export const POSE_WIDTH = 14
