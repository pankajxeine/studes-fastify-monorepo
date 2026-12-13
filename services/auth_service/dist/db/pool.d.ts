import { type Transaction, Sequelize } from 'sequelize';
import sequelize from './sequelize.js';
/** Compatibility facade for SQL-heavy OIDC adapter/provisioning code. New code should use models. */
export type QueryResult<T extends object = any> = {
    rows: T[];
    rowCount: number;
};
declare function execute<T extends object = any>(text: string, values?: unknown[], transaction?: Transaction): Promise<QueryResult<T>>;
export declare const query: typeof execute;
/** Transaction adapter used by existing provisioning code; queries still execute through Sequelize. */
export declare const pool: {
    query: typeof execute;
    connect(): Promise<{
        query<T extends object = any>(text: string, values?: unknown[]): Promise<{
            rows: T[];
            rowCount: number;
        }>;
        release(): Promise<void>;
        commit(): Promise<void>;
        rollback(): Promise<void>;
    }>;
    end: () => Promise<void>;
};
export declare function withTransaction<T>(callback: (transaction: Transaction) => Promise<T>): Promise<T>;
export { Sequelize, sequelize };
