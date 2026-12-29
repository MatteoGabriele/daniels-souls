import { MAX_VIEW_WIDTH, VIEW_HEIGHT, VIEW_WIDTH } from './constants'

export const viewport = { width: VIEW_WIDTH }

export function fitViewport(aspect: number): void {
  const width = Math.round((VIEW_HEIGHT * aspect) / 2) * 2
  viewport.width = Math.max(VIEW_WIDTH, Math.min(MAX_VIEW_WIDTH, width))
}
