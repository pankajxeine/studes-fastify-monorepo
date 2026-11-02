
export type ProvisioningRunsUpdateRequest = 
{
  registration_id: string
  script_name: string
  status: "queued" | "running" | "succeeded" | "failed"
  started_at: (string) | null
  finished_at: (string) | null
  output: unknown
  error_message: (string) | null
}
