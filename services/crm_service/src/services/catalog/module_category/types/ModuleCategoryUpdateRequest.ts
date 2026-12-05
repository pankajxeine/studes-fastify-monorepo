
export type ModuleCategoryUpdateRequest = 
{
  application_id: string
  category_code: string
  name: string
  description: (string) | null
  icon: (string) | null
  parent_category_id: (string) | null
  sort_order: number
  is_active: boolean
}
