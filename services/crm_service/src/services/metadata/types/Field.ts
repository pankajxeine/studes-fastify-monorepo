import type { Lookup } from './Lookup'
import type { RequiredRule } from './RequiredRule'
import type { VisibilityRule } from './VisibilityRule'

export type Field = 
{
  name: string
  label: string
  type: string
  widget?: string
  primaryKey?: boolean
  nullable?: boolean
  readonly?: boolean
  required?: RequiredRule
  visibility?: VisibilityRule
  validation?: Record<string, unknown>
  lookup?: Lookup
}
