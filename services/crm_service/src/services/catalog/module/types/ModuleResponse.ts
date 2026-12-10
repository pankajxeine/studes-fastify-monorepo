
export type ModuleResponse = 
{
  record_code: string
  module_id: string
  application_id: string
  category_id?: (string) | null
  metadata_module_id?: (string) | null
  module_code: string
  name: string
  description?: (string) | null
  icon?: (string) | null
  is_core: boolean
  is_active: boolean
  sort_order: number
  created_at: string
  created_by?: (string) | null
  updated_at: string
  updated_by?: (string) | null
}
