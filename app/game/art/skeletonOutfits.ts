import type { Outfit } from '../outfits'
import { recolor, type Palette, type SpriteRows } from '../pixel'

export interface OutfitLook {
  body: SpriteRows
  colors: Palette
  angry: Palette
  outline: Palette
  flash: Palette
  weapon: 'sword' | 'martini'
  offhand: 'shield' | 'tray' | 'none'
  flamingo: boolean
}

const BONES = { b: '#e0d8c0', E: '#1a1014', T: '#3a2a2a' }
const NEON = { p: '#ff5fa8', t: '#3ad0c8', S: '#ff5fa8' }
const SUIT = { k: '#4a4658', v: '#9a2a40', r: '#140c10', w: '#f4f0e8' }

const RAG_BODY: SpriteRows = [
  '...bbbb...',
  '..bbbbbbb.',
  '..bbbEbEb.',
  '..bbbbbbb.',
  '...bbTbT..',
  '....bb....',
  '..bbbbbb..',
  '..b.bb.b..',
  '..bbbbbb..',
  '..b.bb.b..',
  '...bbbb...',
  '....bb....',
  '..cccccc..',
  '..cc.c.c..',
]

const SWIMMER_BODY: SpriteRows = [
  '...bbbb...',
  '..ttttttt.',
  '..bbSESES.',
  '..bbbbbbb.',
  '...bbTbT..',
  '....bb....',
  '..bbbbbb..',
  '..b.bb.b..',
  '..bbbbbb..',
  '..b.bb.b..',
  '...bbbb...',
  '....bb....',
  '..pttttp..',
  '..pp..pp..',
]

const FLOATER_BODY: SpriteRows = [
  '...bbbb...',
  '..bbbbbbb.',
  '..bbbEbEb.',
  '..bbbbbbb.',
  '...bbTbT..',
  '....bb....',
  '..bbbbbb..',
  '..b.bb.b..',
  '..bbbbbb..',
  '..b.bb.b..',
  '...bbbb...',
  '....bb....',
  '..tttttt..',
  '..tt..tt..',
]

const BARTENDER_BODY: SpriteRows = [
  '...bbbb...',
  '..bbbbbbb.',
  '..bbbEbEb.',
  '..bbbbbbb.',
  '...bbTbT..',
  '...rwwr...',
  '..vvwwvv..',
  '..v.ww.v..',
  '..vvwwvv..',
  '..v.ww.v..',
  '...vwwv...',
  '....bb....',
  '..kkkkkk..',
  '..kk..kk..',
]

function outfitLook(body: SpriteRows, colors: Palette, parts: Pick<OutfitLook, 'weapon' | 'offhand' | 'flamingo'>): OutfitLook {
  return {
    body,
    colors,
    angry: { ...colors, E: '#ff3030' },
    outline: recolor(colors, '#140c10'),
    flash: recolor(colors, '#ffffff'),
    ...parts,
  }
}

const SOLDIER = { weapon: 'sword', offhand: 'shield', flamingo: false } as const
const SWIMMER = { weapon: 'sword', offhand: 'none', flamingo: false } as const

export const OUTFITS: Record<Outfit, OutfitLook> = {
  rag: outfitLook(RAG_BODY, { ...BONES, c: '#5a1a1a' }, SOLDIER),
  swimmer: outfitLook(SWIMMER_BODY, { ...BONES, ...NEON }, SWIMMER),
  floater: outfitLook(FLOATER_BODY, { ...BONES, ...NEON }, { ...SWIMMER, flamingo: true }),
  bartender: outfitLook(BARTENDER_BODY, { ...BONES, ...SUIT }, { weapon: 'martini', offhand: 'tray', flamingo: false }),
}
