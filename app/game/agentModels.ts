export type AgentModel =
  | 'autocompleter'
  | 'spammer'
  | 'refactorer'
  | 'orchestrator'
  | 'raw'
  | 'scraper'

export type SuitModel = Exclude<AgentModel, 'orchestrator' | 'raw' | 'scraper'>

export const standsAtPost = (model: AgentModel) =>
  model === 'spammer' || model === 'orchestrator' || model === 'raw'

export const isOrchestrator = (model: AgentModel) => model === 'orchestrator'

export const isRaw = (model: AgentModel) => model === 'raw'

export const isScraper = (model: AgentModel) => model === 'scraper'

export const HORDE_MODELS: AgentModel[] = ['autocompleter', 'refactorer', 'spammer']
