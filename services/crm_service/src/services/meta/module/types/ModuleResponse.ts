
export type ModuleResponse = 
{
  module_id: string
  module_code: string
  module_name: string
  api_base_path?: (string) | null
  icon?: (string) | null
  description?: (string) | null
  schema_name: string
  table_name: string
  current_version: number
  is_active: boolean
  created_at: string
  updated_at: string
  meta_module_version?: Array<{
    moduleVersionId: string
    moduleId: string
    versionNo: number
    schemaJson: Record<string, unknown>
    publicationStatus: string
    publishedAt?: string | null
    createdAt?: string
  }>
}
