import type { SpriteRows } from '#engine/pixel'

export interface SpinView {
  rows: SpriteRows
  flip?: boolean
}

const SIDE: SpriteRows = [
  '.....d.d...',
  '.....ddKd..',
  '.....dKed..',
  '.....dWWWn.',
  '....dWWW...',
  '...dKKWW...',
  '..dKKWWW...',
  '..WWWWWW...',
  '.dwWWWWW...',
  'dKwWWwWW...',
]

const SIDE_TO_FRONT: SpriteRows = [
  '.....d..d..',
  '.....dddd..',
  '.....dKeW..',
  '.....dWWWn.',
  '....dWWW...',
  '...dKWWW...',
  '..dKKWWW...',
  '..WKWWWW...',
  '.dwWWWWW...',
  '.dwWWwWW...',
]

const HALF_FRONT: SpriteRows = [
  '....d..d...',
  '....dddKd..',
  '....dKeWe..',
  '....dWWnW..',
  '....WWWW...',
  '...dKWWW...',
  '..dKKWWW...',
  '..WKWWWW...',
  '..wWWWWW...',
  '.dwWWwWW...',
]

const NEAR_FRONT: SpriteRows = [
  '....d...d..',
  '....ddddd..',
  '....deWed..',
  '.....WnW...',
  '....WWW....',
  '...dWWWd...',
  '..dKWWWd...',
  '..WKWWWd...',
  '..wWWWWW...',
  '..wWWwWW...',
]

const FRONT: SpriteRows = [
  '...d...d...',
  '...ddddd...',
  '...deWed...',
  '....WnW....',
  '....WWW....',
  '...dWWWd...',
  '...dWWWd...',
  '...dWWWd...',
  '..wWWWWWw..',
  '..wWWwWWw..',
]

const SIDE_TO_BACK: SpriteRows = [
  '.....d.d...',
  '.....ddKd..',
  '.....dKKe..',
  '.....dKWWn.',
  '....dWWW...',
  '...dKKWW...',
  '..dKKKWW...',
  '..WKKWWW...',
  '.dwWWWWW...',
  'dKwWWwWW...',
]

const HALF_BACK: SpriteRows = [
  '....d..d...',
  '....dddKd..',
  '....dKKKd..',
  '....dKKKW..',
  '....dWWW...',
  '...dKKKW...',
  '..dKKKWW...',
  '..WKKWWW...',
  '..dwWWWW...',
  '.dKwWWwW...',
  '.d.........',
]

const NEAR_BACK: SpriteRows = [
  '....d...d..',
  '....ddddd..',
  '....dKKKd..',
  '....dKKKd..',
  '....WKWW...',
  '...dKKKW...',
  '..WKKKKW...',
  '..WKKKWW...',
  '..wWKWWW...',
  '..wKKWWw...',
  '...d.......',
]

const BACK: SpriteRows = [
  '...d...d...',
  '...ddddd...',
  '...dKKKd...',
  '...dKKKd...',
  '....WKW....',
  '...dKKKd...',
  '...dKKKd...',
  '...WKKKW...',
  '..wWWKWWw..',
  '..wWWKWWw..',
  '.....dd....',
]

export const SPIN_VIEWS: SpinView[] = [
  { rows: SIDE },
  { rows: SIDE_TO_FRONT },
  { rows: HALF_FRONT },
  { rows: NEAR_FRONT },
  { rows: FRONT },
  { rows: NEAR_FRONT, flip: true },
  { rows: HALF_FRONT, flip: true },
  { rows: SIDE_TO_FRONT, flip: true },
  { rows: SIDE, flip: true },
  { rows: SIDE_TO_BACK, flip: true },
  { rows: HALF_BACK, flip: true },
  { rows: NEAR_BACK, flip: true },
  { rows: BACK },
  { rows: NEAR_BACK },
  { rows: HALF_BACK },
  { rows: SIDE_TO_BACK },
]
