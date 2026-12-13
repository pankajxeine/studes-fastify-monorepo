import { Sequelize } from 'sequelize';
import sequelize from './sequelize.js';
async function execute(text, values = [], transaction) {
    const response = await sequelize.query(text, { bind: values, transaction });
    const [result, metadata] = response;
    const rows = (Array.isArray(result) ? result : []);
    return { rows, rowCount: Number(metadata.rowCount ?? rows.length) };
}
export const query = execute;
/** Transaction adapter used by existing provisioning code; queries still execute through Sequelize. */
export const pool = {
    query: execute,
    async connect() {
        const transaction = await sequelize.transaction();
        let closed = false;
        return {
            async query(text, values = []) {
                const command = text.trim().toUpperCase();
                if (command === 'BEGIN')
                    return { rows: [], rowCount: 0 };
                if (command === 'COMMIT') {
                    if (!closed) {
                        closed = true;
                        await transaction.commit();
                    }
                    return { rows: [], rowCount: 0 };
                }
                if (command === 'ROLLBACK') {
                    if (!closed) {
                        closed = true;
                        await transaction.rollback();
                    }
                    return { rows: [], rowCount: 0 };
                }
                return execute(text, values, transaction);
            },
            async release() { if (!closed) {
                closed = true;
                await transaction.rollback();
            } },
            async commit() { if (!closed) {
                closed = true;
                await transaction.commit();
            } },
            async rollback() { if (!closed) {
                closed = true;
                await transaction.rollback();
            } }
        };
    },
    end: () => sequelize.close()
};
export async function withTransaction(callback) {
    return sequelize.transaction(callback);
}
export { Sequelize, sequelize };
