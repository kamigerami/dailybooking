import { neon } from '@neondatabase/serverless';
import { Pool } from 'pg';

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is not set');
}

// Use neon for cloud databases, pg for local PostgreSQL
const isLocalPostgres = process.env.DATABASE_URL.includes('localhost') || 
                       process.env.DATABASE_URL.includes('127.0.0.1');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

// Export a simple query function that works with both local and cloud databases
export const sql = async (query: TemplateStringsArray, ...values: unknown[]) => {
    if (isLocalPostgres) {
        // Use pg for local PostgreSQL
        const client = await pool.connect();
        try {
            // Convert template literal to parameterized query
            let queryString = query[0];
            for (let i = 1; i < query.length; i++) {
                queryString += `$${i}` + query[i];
            }
            const result = await client.query(queryString, values);
            return result.rows;
        } finally {
            client.release();
        }
    } else {
        // Use neon for cloud databases
        const neonSql = neon(process.env.DATABASE_URL!);
        return neonSql(query, ...values);
    }
};
