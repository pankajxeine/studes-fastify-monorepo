
export type MigrationsDetailsResponse = 
{
  migration_id: string
  tenant_id: string
  schema_name: string
  folder?: (string) | null
  year_folder?: (string) | null
  file_name: string
  checksum?: (string) | null
  status: "pending" | "running" | "succeeded" | "failed" | "rolled_back"
  execution_started_at?: (string) | null
  execution_finished_at?: (string) | null
  error_message?: (string) | null
  created_at: string
  updated_at: string
}
