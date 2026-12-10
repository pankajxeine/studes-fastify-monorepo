
export type MetaModuleVersionResponse = 
{
  module_version_id: string
  module_id: string
  version_no: number
  schema_json: unknown
  publication_status: string
  published_at?: (string) | null
  created_at: string
  updated_at: string
}
