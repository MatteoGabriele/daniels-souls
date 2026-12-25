import { cordDip } from '../cordPull'
import { pineappleSpot } from '../level'
import { isPineappleTalking, pineappleTurn, whispers } from '../party'
import type { World } from '../world'
import { drawDenDark } from './denDark'
import { drawNeonRoute } from './neonRoute'
import { drawParty } from './party'
import { drawHiddenGuest } from './partyGuest'
import { drawPartyMice } from './partyMice'
import { drawCord, drawVeil } from './veil'
import { drawVeilSpill } from './veilSpill'
import { drawWhisper } from './whisper'

const SIGN_SHOWS_AT = 0.45

export function drawLaunchParty(ctx: CanvasRenderingContext2D, world: World): void {
  const { clock, veilTime, player } = world
  const { x, y } = pineappleSpot
  const calls = whispers(world)
  drawDenDark(ctx)
  drawNeonRoute(ctx, clock, veilTime > SIGN_SHOWS_AT)
  drawVeil(ctx, veilTime, clock)
  drawParty(ctx, clock)
  drawVeilSpill(ctx, veilTime, clock)
  drawCord(ctx, cordDip(world))
  drawHiddenGuest(ctx, { x, y, clock, turn: pineappleTurn(world), talking: isPineappleTalking(world), wiggle: calls.length > 0, gaze: player.x < x ? -1 : 1 })
  drawPartyMice(ctx, clock)
  for (const age of calls) drawWhisper(ctx, pineappleSpot, age)
}
