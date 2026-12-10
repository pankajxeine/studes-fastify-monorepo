
export type MetaModuleVersionUpdateRequest = 
{
  module_id: string
  version_no: number
  schema_json: unknown
  publication_status: string
  published_at: (string) | null
}
