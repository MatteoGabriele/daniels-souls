import { createViewport } from '#engine/pixel'
import { MAX_VIEW_WIDTH, VIEW_HEIGHT, VIEW_WIDTH } from './constants'

export const viewport = createViewport({
  height: VIEW_HEIGHT,
  minWidth: VIEW_WIDTH,
  maxWidth: MAX_VIEW_WIDTH,
})
