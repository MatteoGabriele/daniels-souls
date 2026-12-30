import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import {
  bassRoot,
  chordFor,
  chordLadder,
  CHORDS,
  createSequencer,
  initAudio,
  lowRoot,
  midiToFrequency,
  playNow,
  setMuted,
  stepLength,
  type SongStep,
} from './index.ts'

type Part = 'verse' | 'chorus'

const clock = { currentTime: 0 }

const doNothing = (): void => undefined
const acceptValue = (): boolean => true

/** An audio node that accepts each property and each call. */
function createFakeNode(): object {
  function readProperty(_: object, key: string | symbol): unknown {
    return key in doNothing ? Reflect.get(doNothing, key) : createFakeNode()
  }

  return new Proxy(doNothing, { get: readProperty, set: acceptValue, apply: createFakeNode })
}

function readContext(_: object, key: string | symbol): unknown {
  if (key === 'currentTime') {
    return clock.currentTime
  }

  return key === 'sampleRate' ? 100 : createFakeNode()
}

function FakeAudioContext(): object {
  return new Proxy({}, { get: readContext })
}

describe('notes', () => {
  it('converts a MIDI note to a frequency', () => {
    expect(midiToFrequency(69)).toBe(440)
    expect(midiToFrequency(57)).toBe(220)
  })

  it('returns the length of a sixteenth note', () => {
    expect(stepLength(120)).toBe(0.125)
  })
})

describe('chords', () => {
  it('repeats the bars in both directions', () => {
    expect(chordFor(['Em', 'G'], 2)).toBe(CHORDS.Em)
    expect(chordFor(['Em', 'G'], -1)).toBe(CHORDS.G)
  })

  it('moves the root to a low octave', () => {
    expect(bassRoot(CHORDS.C)).toBe(36)
    expect(lowRoot(CHORDS.B)).toBe(35)
  })

  it('lists the notes of a chord in all octaves', () => {
    expect(chordLadder(CHORDS.C, 60, 72)).toEqual([60, 64, 67, 72])
  })
})

describe('createSequencer', () => {
  const STEP = 0.1
  const TIMER_MS = 25
  let steps: SongStep<Part>[] = []

  const createSong = () =>
    createSequencer<Part>({
      sections: {
        verse: { bars: ['Em', 'G'], stepLength: STEP },
        chorus: { bars: ['C'], stepLength: STEP },
      },
      first: 'verse',
      volume: 1,
      playStep: (step) => steps.push(step),
    })

  function run(seconds: number): void {
    for (let time = 0; time < seconds * 1000; time += TIMER_MS) {
      clock.currentTime += TIMER_MS / 1000
      vi.advanceTimersByTime(TIMER_MS)
    }
  }

  beforeEach(() => {
    steps = []
    vi.useFakeTimers()
    vi.stubGlobal('window', globalThis)
    vi.stubGlobal('AudioContext', FakeAudioContext)
    initAudio()
  })

  afterEach(() => {
    setMuted(false)
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('stays silent until the pause ends', () => {
    const song = createSong()

    song.start()
    run(1)
    expect(steps).toEqual([])
    expect(song.beat()).toBeNull()
    song.setPaused(false)
    run(1)
    expect(steps.length).toBeGreaterThan(5)
    song.stop()
  })

  it('plays the steps in order with equal time between them', () => {
    const song = createSong()

    song.setPaused(false)
    song.start()
    run(2)
    song.stop()

    const firstSteps = steps.slice(0, 17)
    const positions = firstSteps.map(({ bar, step }) => bar * 16 + step)
    const expected = Array.from({ length: 17 }, (_, index) => index)

    expect(positions).toEqual(expected)

    expect((steps[10]?.time ?? 0) - (steps[0]?.time ?? 0)).toBeCloseTo(10 * STEP)
    expect(steps[16]?.chord).toBe(CHORDS.G)
  })

  it('changes a queued section at the next bar', () => {
    const song = createSong()

    song.setPaused(false)
    song.start()
    run(0.5)
    song.queueSection('chorus')
    run(1.5)
    song.stop()

    const first = steps.findIndex(({ section }) => section === 'chorus')

    expect(first).toBe(16)
    expect(steps[first]).toMatchObject({ step: 0, bar: 0, chord: CHORDS.C })
  })

  it('plays nothing after it stops', () => {
    const song = createSong()

    song.setPaused(false)
    song.start()
    run(0.5)
    song.stop()

    const count = steps.length

    run(0.5)
    expect(steps).toHaveLength(count)
  })

  it('does not play a sound effect while the sound is off', () => {
    const sound = vi.fn<(start: number) => void>()

    setMuted(true)
    playNow(sound)
    expect(sound).not.toHaveBeenCalled()
    setMuted(false)
    playNow(sound)
    expect(sound).toHaveBeenCalledOnce()
  })
})
