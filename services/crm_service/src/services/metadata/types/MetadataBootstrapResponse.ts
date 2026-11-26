import type { ModuleSummary } from './ModuleSummary'

export type MetadataBootstrapResponse = 
{
  version?: number
  modules?: ModuleSummary[]
  enums?: Record<string, unknown>
  lovs?: Record<string, unknown>
}
