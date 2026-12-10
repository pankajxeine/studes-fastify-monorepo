
export type ModuleRequest = 
{
  application_id: string
  category_id?: (string) | null
  metadata_module_id?: (string) | null
  module_code: string
  name: string
  description?: (string) | null
  icon?: (string) | null
  is_core?: boolean
  is_active?: boolean
  sort_order?: number
}
