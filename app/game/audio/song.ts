import type { SongStep } from '#engine/audio'

export type MusicSection = 'main' | 'organ' | 'horde' | 'boss'

export interface SongPosition extends SongStep<MusicSection> {
  /** The progress to the encore, from 0 to 1. More progress adds more instruments. */
  voiceLevel: number
}
