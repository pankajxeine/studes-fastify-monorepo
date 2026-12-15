import type { Transaction } from 'sequelize';
import sequelize from './sequelize.js';

export interface QueryResult<T extends object = any> {
  rows: T[];
  rowCount: number;
}

/** All SQL access goes through the single configured Sequelize connection. */
export async function query<T extends object = any>(
  sql: string,
  bind: unknown[] = [],
  transaction?: Transaction,
): Promise<QueryResult<T>> {
  const result = await sequelize.query<T>(sql, { bind, transaction } as any) as [T[] | T | null, { rowCount?: number }];
  const [data, metadata] = result;
  const rows = (Array.isArray(data) ? data : []) as T[];
  return { rows, rowCount: Number(metadata?.rowCount ?? rows.length) };
}

/** Sequelize-managed transaction; no pg Pool/client lifecycle is exposed. */
export function withTransaction<T>(work: (transaction: Transaction) => Promise<T>): Promise<T> {
  return sequelize.transaction(work);
}

export async function closeDatabase(): Promise<void> {
  await sequelize.close();
}

export { sequelize };
