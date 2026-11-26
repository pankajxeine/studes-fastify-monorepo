import type { ApiConfiguration } from './ApiConfiguration'
import type { DatabaseInfo } from './DatabaseInfo'
import type { Field } from './Field'
import type { Form } from './Form'
import type { GridDefinition } from './GridDefinition'
import type { Workflow } from './Workflow'

export type ModuleSchema = 
{
  entity: string
  title?: string
  description?: string
  database: DatabaseInfo
  api?: ApiConfiguration
  profiles?: Record<string, unknown>
  forms?: Form[]
  fields: Field[]
  grid?: GridDefinition
  workflow?: Workflow
}
