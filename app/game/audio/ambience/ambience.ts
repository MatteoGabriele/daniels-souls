import { randomBetween } from '#engine/math'
import { closeSpace, createSpace, placeSound, setSpaceLevel, type Space } from '#engine/audio'
import type { Area } from '../../level'
import { SCENES, type AmbientEvent } from './scenes'

const VOLUME = 0.75
const LOOK_AHEAD = 0.12
const ROOM_FADE = 0.9
const OFF_FADE = 0.25
const EVENT_TIME = 14

interface QueuedEvent {
  event: AmbientEvent
  time: number
}

const ambience = {
  area: 'yard' as Area,
  viewX: 0,
  playingArea: null as Area | null,
  space: null as Space | null,
  queue: [] as QueuedEvent[],
  followView: null as ((viewX: number) => void) | null,
}

export function setAmbiencePlace(area: Area, viewX: number): void {
  ambience.area = area
  ambience.viewX = viewX
}

export function isAmbiencePlaying(): boolean {
  return ambience.space !== null
}

export function updateAmbience(level: number): void {
  if (level === 0) {
    stopRoom(OFF_FADE)

    return
  }

  if (ambience.playingArea !== ambience.area) {
    startRoom(ambience.area)
  }

  if (ambience.space) {
    setSpaceLevel(ambience.space, level)
  }

  scheduleEvents()
  ambience.followView?.(ambience.viewX)
}

function stopRoom(fade: number): void {
  if (ambience.space) {
    closeSpace(ambience.space, fade)
  }

  ambience.space = null
  ambience.playingArea = null
  ambience.queue = []
  ambience.followView = null
}

function startRoom(area: Area): void {
  stopRoom(ROOM_FADE)

  const { tail, damping, effectsEcho, beds, events, followView } = SCENES[area]
  const space = createSpace({ tail, damping, effectsEcho, volume: VOLUME })

  if (!space) {
    return
  }

  for (const bed of beds) {
    bed(space)
  }

  ambience.space = space
  ambience.playingArea = area
  ambience.followView = followView?.(space) ?? null
  ambience.queue = events.map((event) => ({ event, time: space.context.currentTime + event.first }))
}

function scheduleEvents(): void {
  const space = ambience.space

  if (!space) {
    return
  }

  const now = space.context.currentTime

  for (const item of ambience.queue) {
    if (item.time > now + LOOK_AHEAD) {
      continue
    }

    const {
      play,
      distance,
      gap: [min, max],
    } = item.event

    play(
      Math.max(now + 0.01, item.time),
      placeSound(space, distance, Math.random() * 1.5 - 0.75, EVENT_TIME),
    )

    item.time = now + randomBetween(min, max)
  }
}
