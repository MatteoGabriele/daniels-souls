export interface Talk<Line extends { text: string }> {
  lines: readonly Line[]
  page: number
  /** The number of characters that are visible on the page. */
  shown: number
  /** The time before the next character, in seconds. */
  wait: number
}

const START_TIME = 0.35
const CHAR_TIME = 0.045
const STOP_TIME = 0.3

export function createTalk<Line extends { text: string }>(lines: readonly Line[]): Talk<Line> {
  return { lines, page: 0, shown: 0, wait: START_TIME }
}

export function lineOf<Line extends { text: string }>(talk: Talk<Line>): Line | undefined {
  return talk.lines[talk.page]
}

const textOf = (talk: Talk<{ text: string }>): string => lineOf(talk)?.text ?? ''

/** Types the page. Returns true when a new character appears. */
export function typeTalk(talk: Talk<{ text: string }>, seconds: number): boolean {
  talk.wait -= seconds

  const text = textOf(talk)

  if (talk.wait > 0 || talk.shown >= text.length) {
    return false
  }

  talk.shown++

  const endsSentence = text[talk.shown - 1] === '.' && text[talk.shown] === ' '

  talk.wait = endsSentence ? STOP_TIME : CHAR_TIME

  return true
}

/** Shows the full page, or opens the next one. Returns true after the last page. */
export function advanceTalk(talk: Talk<{ text: string }>): boolean {
  const { length } = textOf(talk)

  if (talk.shown < length) {
    talk.shown = length

    return false
  }

  talk.page++
  talk.shown = 0
  talk.wait = START_TIME

  return talk.page >= talk.lines.length
}
