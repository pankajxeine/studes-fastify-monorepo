
export type Lookup = 
{
  type?: "lov" | "enum" | "reference"
  code?: string
  name?: string
  entity?: string
  foreignKey?: string
  profile?: string
  displayField?: string
}
