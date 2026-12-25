import { sounds } from './audio/sounds'
import { createCat } from './cat'
import { createMatteo } from './matteo'
import { burst, showToast, type World } from './world'

export type DevGift = 'cat' | 'sword' | 'matteo'

const FUR = '#f2f0ea'
const STEEL = '#cfd6e6'
const GREEN = '#00dc82'

export function grantGift(world: World, gift: DevGift): void {
  if (gift === 'sword') grantSword(world)
  else if (gift === 'matteo') grantMatteo(world)
  else if (!world.cat) grantCat(world)
  else grantBattleCat(world)
}

function grantMatteo(world: World): void {
  if (world.save.hasMatteo) return
  const { x, y, facing } = world.player
  world.save.hasMatteo = true
  world.matteo = { ...createMatteo({ x, y }), mode: 'hop', vy: -150, facing }
  showToast(world, 'Dev: Matteo', 1.2)
}

function grantCat(world: World): void {
  const { x, y, facing } = world.player
  world.save.hasCat = true
  world.cat = { ...createCat({ x, y }), mode: 'leap', vy: -150, facing }
  burst(world, x, y - 4, FUR, 6, 40)
  sounds.catMeow()
  showToast(world, 'Dev: Patak', 1.2)
}

function grantBattleCat(world: World): void {
  const cat = world.cat
  if (!cat || world.save.heroForm) return
  equipSword(world)
  world.save.heroForm = true
  Object.assign(cat, createCat(cat), { facing: cat.facing })
  burst(world, cat.x, cat.y - 8, GREEN, 20, 110)
  sounds.battleRoar()
  showToast(world, 'Dev: battle cat', 1.2)
}

function grantSword(world: World): void {
  if (world.save.hasSword) return
  equipSword(world)
  burst(world, world.player.x, world.player.y - 12, STEEL, 12, 80)
  sounds.swordDraw()
  showToast(world, 'Dev: The Edge', 1.2)
}

function equipSword(world: World): void {
  world.save.hasSword = true
  world.player.attack = null
}
