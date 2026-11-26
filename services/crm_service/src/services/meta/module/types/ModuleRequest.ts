
export type ModuleSchemaJson = {
  entity: string
  table: string
  primaryKey: string
  fields: Array<{
    name: string
    [key: string]: unknown
  }>
  [key: string]: unknown
}

export type ModuleRequest = {
  module_code: string
  module_name: string
  api_base_path?: (string) | null
  icon?: (string) | null
  description?: (string) | null
  schema_name: string
  table_name: string
  is_active?: boolean
  schema_json: ModuleSchemaJson
}
