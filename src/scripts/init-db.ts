import 'dotenv/config';
import { sql } from '@/lib/db';
import { readFileSync } from 'fs';
import { join } from 'path';

async function initDatabase() {
    try {
        console.log('Initializing database...');

        // Read and execute schema
        const schemaPath = join(process.cwd(), 'src', 'db', 'schema.sql');
        const schema = readFileSync(schemaPath, 'utf-8');

        // Split by semicolon and execute each statement
        const statements = schema
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        for (const statement of statements) {
            await sql`${statement}`;
        }

        console.log('Database initialized successfully!');
    } catch (error) {
        console.error('Error initializing database:', error);
        throw error;
    }
}

initDatabase();
