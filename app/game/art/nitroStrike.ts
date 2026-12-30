import type { View } from '#engine/camera'
import { VIEW_HEIGHT } from '../constants'
import type { NitroBlast } from '../entities'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

const FOCUS_TIME = 0.7
const FOCUS_DARK = 0.55

export function drawNitroFocus(ctx: Ctx, blast: NitroBlast, view: View): void {
  if (blast.time >= FOCUS_TIME) {
    return
  }

  const dark = FOCUS_DARK * (1 - blast.time / FOCUS_TIME) ** 2

  const focus = ctx.createRadialGradient(
    blast.x,
    blast.y,
    18,
    blast.x,
    blast.y,
    viewport.width * 0.6,
  )

  focus.addColorStop(0, 'rgba(0,0,0,0)')
  focus.addColorStop(1, `rgba(0,4,2,${dark})`)
  ctx.fillStyle = focus
  ctx.fillRect(view.x, view.y, viewport.width, VIEW_HEIGHT)
}
