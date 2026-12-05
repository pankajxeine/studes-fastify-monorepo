
export type FeatureUpdateRequest = 
{
  module_id: string
  feature_code: string
  name: string
  description: (string) | null
  config: string
  notify: string
  overage_allowed: boolean
  is_active: boolean
  sort_order: number
}
