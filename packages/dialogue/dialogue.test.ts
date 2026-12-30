import { describe, expect, it } from 'vite-plus/test'
import { advanceTalk, createTalk, lineOf, typeTalk } from './index.ts'

const createTestTalk = () =>
  createTalk([
    { speaker: 'Ada', text: 'A. B' },
    { speaker: 'Bo', text: 'Yes' },
  ])

describe('typeTalk', () => {
  it('waits, and then types one character at a time', () => {
    const talk = createTestTalk()

    expect(typeTalk(talk, 0.1)).toBe(false)
    expect(typeTalk(talk, 0.3)).toBe(true)
    expect(talk.shown).toBe(1)
  })

  it('waits longer after a sentence', () => {
    const talk = createTestTalk()

    typeTalk(talk, 1)

    const wait = talk.wait

    typeTalk(talk, 1)
    expect(talk.wait).toBeGreaterThan(wait)
    typeTalk(talk, 1)
    expect(talk.wait).toBeLessThan(0.1)
  })

  it('stops at the end of the page', () => {
    const talk = createTestTalk()
    const typed = Array.from({ length: 6 }, () => typeTalk(talk, 1))

    expect(typed.filter(Boolean)).toHaveLength(4)
  })
})

describe('advanceTalk', () => {
  it('shows the full page before it opens the next one', () => {
    const talk = createTestTalk()

    expect(advanceTalk(talk)).toBe(false)
    expect(talk).toMatchObject({ page: 0, shown: 4 })
    expect(advanceTalk(talk)).toBe(false)
    expect(lineOf(talk)?.speaker).toBe('Bo')
  })

  it('returns true after the last page', () => {
    const talk = createTestTalk()

    const turns = [1, 2, 3, 4]

    const results = turns.map(() => advanceTalk(talk))

    expect(results).toEqual([false, false, false, true])
  })
})
