import { type Transaction, Sequelize } from 'sequelize';
import sequelize from './sequelize.js';

/** Compatibility facade for SQL-heavy OIDC adapter/provisioning code. New code should use models. */
export type QueryResult<T extends object = any> = { rows: T[]; rowCount: number };

async function execute<T extends object = any>(text: string, values: unknown[] = [], transaction?: Transaction): Promise<QueryResult<T>> {
  const response = await sequelize.query<T>(text, { bind: values, transaction } as any) as [T[] | T | null, { rowCount?: number }];
  const [result, metadata] = response;
  const rows = (Array.isArray(result) ? result : []) as T[];
  return { rows, rowCount: Number((metadata as { rowCount?: number }).rowCount ?? rows.length) };
}

export const query = execute;

/** Transaction adapter used by existing provisioning code; queries still execute through Sequelize. */
export const pool = {
  query: execute,
  async connect() {
    const transaction = await sequelize.transaction();
    let closed = false;
    return {
      async query<T extends object = any>(text: string, values: unknown[] = []) {
        const command = text.trim().toUpperCase();
        if (command === 'BEGIN') return { rows: [] as T[], rowCount: 0 };
        if (command === 'COMMIT') { if (!closed) { closed = true; await transaction.commit(); } return { rows: [] as T[], rowCount: 0 }; }
        if (command === 'ROLLBACK') { if (!closed) { closed = true; await transaction.rollback(); } return { rows: [] as T[], rowCount: 0 };
        }
        return execute<T>(text, values, transaction);
      },
      async release() { if (!closed) { closed = true; await transaction.rollback(); } },
      async commit() { if (!closed) { closed = true; await transaction.commit(); } },
      async rollback() { if (!closed) { closed = true; await transaction.rollback(); } }
    };
  },
  end: () => sequelize.close()
};

export async function withTransaction<T>(callback: (transaction: Transaction) => Promise<T>): Promise<T> {
  return sequelize.transaction(callback);
}

export { Sequelize, sequelize };
