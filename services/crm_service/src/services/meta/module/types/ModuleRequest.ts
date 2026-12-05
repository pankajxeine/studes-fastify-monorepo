
export type ModuleRequest =
  {
    module_code: string
    module_name: string
    api_base_path?: (string) | null
    icon?: (string) | null
    description?: (string) | null
    schema_name: string
    table_name: string
    current_version?: number
    is_active?: boolean
    schema_json: any
  }
