
export type SkeletonDbDetailsResponse = 
{
  skeleton_db_id: string
  database_name: string
  schema_name?: (string) | null
  environment?: (string) | null
  industry: string
  template_version: string
  status: "active" | "inactive"
  configuration: unknown
  created_at: string
  updated_at: string
}
