export type AgentModel = 'autocompleter' | 'spammer' | 'refactorer' | 'orchestrator'

export type SuitModel = Exclude<AgentModel, 'orchestrator'>

export const standsAtPost = (model: AgentModel) => model === 'spammer' || model === 'orchestrator'

export const isOrchestrator = (model: AgentModel) => model === 'orchestrator'

export const HORDE_MODELS: AgentModel[] = ['autocompleter', 'refactorer', 'spammer']
