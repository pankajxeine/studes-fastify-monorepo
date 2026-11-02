
export type ProvisioningRunsResponse = 
{
  provisioning_run_id: string
  registration_id: string
  script_name: string
  status: "queued" | "running" | "succeeded" | "failed"
  started_at?: (string) | null
  finished_at?: (string) | null
  output: unknown
  error_message?: (string) | null
  created_at: string
  updated_at: string
}
