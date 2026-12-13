import { Sequelize } from 'sequelize';
import { config } from '../config.js';
/** Shared Sequelize connection for the central auth database. */
export const sequelize = new Sequelize(config.DATABASE_URL, {
    dialect: 'postgres',
    logging: false,
    pool: { max: 20, min: 0, idle: 10_000 },
    dialectOptions: config.NODE_ENV === 'production' ? { ssl: { rejectUnauthorized: true } } : undefined
});
export default sequelize;
