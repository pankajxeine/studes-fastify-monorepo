/** Quote a PostgreSQL identifier. Call only with schema names read from the trusted registry. */
export function quoteIdentifier(identifier: string): string {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/.test(identifier)) {
    throw new Error('Invalid trusted schema identifier');
  }
  return `"${identifier.replace(/"/g, '""')}"`;
}
