
export type ModuleCategoryResponse = 
{
  record_code: string
  category_id: string
  application_id: string
  category_code: string
  name: string
  description?: (string) | null
  icon?: (string) | null
  parent_category_id?: (string) | null
  sort_order: number
  is_active: boolean
  created_at: string
  created_by?: (string) | null
  updated_at: string
  updated_by?: (string) | null
}
