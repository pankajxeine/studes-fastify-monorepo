
export type TenantRegistrationsResponse = 
{
  registration_id: string
  tenant_id: string
  route_id?: (string) | null
  status: "provisioning" | "active" | "failed" | "suspended" | "deprovisioned"
  requested_at: string
  completed_at?: (string) | null
  error_message?: (string) | null
  metadata: unknown
  created_at: string
  updated_at: string
}
