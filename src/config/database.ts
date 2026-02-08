/**
 * Database Configuration and Connection Pool
 * Uses Neon PostgreSQL with connection pooling
 */

import { Pool, PoolConfig } from 'pg';
import { neon, neonConfig } from '@neondatabase/serverless';
import { env } from './environment';

// Configure Neon for optimal performance
neonConfig.fetchConnectionCache = true;

/**
 * Pool configuration for production use
 */
const poolConfig: PoolConfig = {
    connectionString: env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false,
    },
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
};

/**
 * PostgreSQL connection pool instance
 */
export const pool = new Pool(poolConfig);

/**
 * Neon serverless SQL function for edge environments
 */
export const sql = neon(env.DATABASE_URL);

/**
 * Test database connection
 */
export const testConnection = async (): Promise<boolean> => {
    try {
        const client = await pool.connect();
        const result = await client.query('SELECT NOW()');
        client.release();
        console.log('✅ Database connected successfully:', result.rows[0].now);
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error);
        return false;
    }
};

/**
 * Graceful shutdown handler
 */
export const closePool = async (): Promise<void> => {
    try {
        await pool.end();
        console.log('🔌 Database pool closed');
    } catch (error) {
        console.error('Error closing database pool:', error);
    }
};

export default pool;
