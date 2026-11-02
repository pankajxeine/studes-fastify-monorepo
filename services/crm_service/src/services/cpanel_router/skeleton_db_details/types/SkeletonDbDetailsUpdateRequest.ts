
export type SkeletonDbDetailsUpdateRequest = 
{
  database_name: string
  schema_name: (string) | null
  environment: (string) | null
  industry: string
  template_version: string
  status: "active" | "inactive"
  configuration: unknown
}
