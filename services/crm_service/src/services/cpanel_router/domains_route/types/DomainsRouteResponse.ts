
export type DomainsRouteResponse = 
{
  route_id: string
  domain: string
  domain_type: "cpanel" | "crm" | "tenant"
  parent_route_id?: (string) | null
  tenant_id?: (string) | null
  schema_name?: (string) | null
  db_name?: (string) | null
  application_code: string
  name?: (string) | null
  title?: (string) | null
  description?: (string) | null
  api_endpoint?: (string) | null
  web_endpoint?: (string) | null
  logo_url?: (string) | null
  favicon_url?: (string) | null
  images: unknown
  config: unknown
  metadata: unknown
  is_primary: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}
