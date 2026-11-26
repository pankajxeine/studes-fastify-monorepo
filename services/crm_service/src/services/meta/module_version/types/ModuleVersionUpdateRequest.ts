
export type ModuleVersionUpdateRequest =
  {
    module_id: string
    version_no: number
    schema_json: object
    publication_status: string
    published_at: (string) | null
  }
