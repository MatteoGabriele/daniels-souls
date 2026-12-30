import { easeInOut, lerp } from '#engine/math'
import { looseSoul } from './entities'
import { firstSoul, startSpot, type Point } from './level'
import { burst, type World } from './world'

type LessonStep = 'walk' | 'follow' | 'jump'

export interface SoulGuide extends Point {
  step: LessonStep | 'enter'
  time: number
  from: Point
}

interface Lesson extends Point {
  keys: string[]
  next: SoulGuide['step']
}

const LESSONS: Record<LessonStep, Lesson> = {
  walk: { x: startSpot.x + 36, y: firstSoul.y - 14, keys: ['D', '→'], next: 'follow' },
  follow: { x: firstSoul.x - 30, y: firstSoul.y - 16, keys: ['D', '→'], next: 'jump' },
  jump: { x: firstSoul.x, y: firstSoul.y - 46, keys: ['Space'], next: 'enter' },
}

const REACH = { walk: 20, jump: 16, height: 20, past: 24 }
const FOLLOW_SPEED = 4
const KEY_DELAY = 0.4
const ENTER_TIME = 0.9
export const SOUL_GLOW_TIME = 1.8

export const chestOf = ({ x, y }: Point): Point => ({ x, y: y - 8 })

export function createSoulGuide(): SoulGuide {
  const { x, y } = LESSONS.walk

  return { x, y, step: 'walk', time: 0, from: { x, y } }
}

export function updateSoulGuide(world: World, dt: number): void {
  world.player.soulGlow = Math.max(0, world.player.soulGlow - dt)

  const guide = world.guide

  if (!guide) {
    return
  }

  guide.time += dt

  if (guide.step === 'enter') {
    enterDaniel(world, guide)
  } else {
    teach(world, guide, guide.step, dt)
  }
}

export function guideKeys(guide: SoulGuide): string[] {
  if (guide.step === 'enter' || guide.time < KEY_DELAY) {
    return []
  }

  return LESSONS[guide.step].keys
}

function teach(world: World, guide: SoulGuide, step: LessonStep, dt: number): void {
  const { x, y, next } = LESSONS[step]
  const pull = 1 - Math.exp(-dt * FOLLOW_SPEED)

  guide.x += (x + Math.sin(world.clock * 1.7) * 2 - guide.x) * pull
  guide.y += (y + Math.sin(world.clock * 3) * 2 - guide.y) * pull

  if (!isLearned(world.player, step)) {
    return
  }

  if (step === 'jump') {
    burst(world, guide.x, guide.y, '#8fd8ff', 8, 50)
  }

  Object.assign(guide, { step: next, time: 0, from: { x: guide.x, y: guide.y } })
}

function isLearned(player: Point, step: LessonStep): boolean {
  const ahead = LESSONS[step].x - player.x

  if (step !== 'jump') {
    return ahead < REACH.walk
  }

  return (
    ahead < -REACH.past || (Math.abs(ahead) < REACH.jump && player.y < firstSoul.y - REACH.height)
  )
}

function enterDaniel(world: World, guide: SoulGuide): void {
  const progress = Math.min(1, guide.time / ENTER_TIME)
  const pull = easeInOut(progress)
  const chest = chestOf(world.player)

  guide.x = lerp(guide.from.x, chest.x, pull)
  guide.y = lerp(guide.from.y, chest.y, pull)

  if (progress < 1) {
    return
  }

  world.guide = null
  world.essences.push(looseSoul({ x: world.player.x, y: world.player.y - 4 }))
}
