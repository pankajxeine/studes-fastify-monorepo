
export type MetaLovResponse = 
{
  lov_id: string
  lov_type: string
  code: string
  label: string
  parent_id?: (string) | null
  sort_order: number
  attributes: unknown
  is_active: boolean
  created_at: string
  updated_at: string
}
