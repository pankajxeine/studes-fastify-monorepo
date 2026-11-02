
export type MasterPasswordsUpdateRequest = 
{
  default_username: string
  application: string
  secret_ref: string
  encrypted_password: (string) | null
  from_domain: (string) | null
  last_password_updated: (string) | null
}
