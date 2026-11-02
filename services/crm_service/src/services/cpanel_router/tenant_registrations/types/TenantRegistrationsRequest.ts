
export type TenantRegistrationsRequest = 
{
  tenant_id: string
  route_id?: (string) | null
  status?: "provisioning" | "active" | "failed" | "suspended" | "deprovisioned"
  requested_at?: string
  completed_at?: (string) | null
  error_message?: (string) | null
  metadata?: unknown
}
