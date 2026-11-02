
export type MasterPasswordsResponse = 
{
  master_password_id: string
  default_username: string
  application: string
  secret_ref: string
  encrypted_password?: (string) | null
  from_domain?: (string) | null
  last_password_updated?: (string) | null
  created_by?: (string) | null
  updated_by?: (string) | null
  created_at: string
  updated_at: string
}
