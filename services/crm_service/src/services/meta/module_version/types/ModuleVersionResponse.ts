
export type ModuleVersionResponse =
  {
    module_version_id: string
    module_id: string
    version_no: number
    schema_json: object
    publication_status: string
    published_at?: (string) | null
    created_at: string
    updated_at: string
  }
