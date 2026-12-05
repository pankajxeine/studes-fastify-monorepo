
export type ModuleNavigationRequest = 
{
  application_id: string
  module_id: string
  navigation_code: string
  name: string
  label: string
  localization_key?: (string) | null
  path?: (string) | null
  page_type?: string
  icon?: (string) | null
  section_code?: (string) | null
  parent_navigation_id?: (string) | null
  sort_order?: number
  is_enabled?: boolean
  requires_auth?: boolean
}
