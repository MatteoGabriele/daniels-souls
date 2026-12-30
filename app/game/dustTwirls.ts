const ROUND_TIME = 27

const ENTRIES = [
  { at: 0.3, y: 118, speed: 88, size: 5 },
  { at: 5, y: 138, speed: 66, size: 3.5 },
  { at: 9.3, y: 126, speed: 84, size: 5 },
  { at: 9.6, y: 137, speed: 80, size: 3.5 },
  { at: 14.5, y: 108, speed: 70, size: 4 },
  { at: 18.4, y: 134, speed: 90, size: 4 },
  { at: 22.2, y: 116, speed: 68, size: 3.5 },
  { at: 22.6, y: 127, speed: 72, size: 5 },
]

const START_AHEAD = 12
const LIFE = 9

export interface Twirl {
  x: number
  y: number
  speed: number
  size: number
  age: number
}

export function createTwirls(before: number, now: number, viewRight: number): Twirl[] {
  if (now < 0) {
    return []
  }

  const passes = (at: number) =>
    Math.floor((now - at) / ROUND_TIME) > Math.floor((before - at) / ROUND_TIME)

  const newEntries = ENTRIES.filter(({ at }) => passes(at))

  const twirls = newEntries.map(({ y, speed, size }) => ({
    x: viewRight + START_AHEAD,
    y,
    speed,
    size,
    age: 0,
  }))

  return twirls
}

export const updateTwirls = (twirls: Twirl[], dt: number): Twirl[] =>
  twirls
    .map((twirl) => ({ ...twirl, x: twirl.x - twirl.speed * dt, age: twirl.age + dt }))
    .filter(({ age }) => age < LIFE)
