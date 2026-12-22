import type { Area } from './level'

export type AgentModel = 'autocompleter' | 'spammer' | 'refactorer'

export const standsAtPost = (model: AgentModel) => model === 'spammer'

export const AREA_MODELS: Record<Area, AgentModel> = {
  yard: 'autocompleter', deck: 'autocompleter', bar: 'spammer', pool: 'refactorer', roof: 'refactorer', dataCenter: 'refactorer',
}

export const HORDE_MODELS: AgentModel[] = ['autocompleter', 'refactorer', 'spammer']
