import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

// API route to initialize the database
export async function GET() {
    try {
        // Create companies table
        await sql`
      CREATE TABLE IF NOT EXISTS companies (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

        // Create bookings table
        await sql`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        room_id VARCHAR(50) NOT NULL,
        company_name VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        start_time TIME NOT NULL,
        end_time TIME NOT NULL,
        checked_in_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT unique_booking UNIQUE (room_id, date, start_time)
      )
    `;

        // Create indexes
        await sql`CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(date)`;
        await sql`CREATE INDEX IF NOT EXISTS idx_bookings_company ON bookings(company_name)`;
        await sql`CREATE INDEX IF NOT EXISTS idx_bookings_room_date ON bookings(room_id, date)`;

        // Insert initial company
        await sql`INSERT INTO companies (name) VALUES ('Code Labs') ON CONFLICT (name) DO NOTHING`;

        return NextResponse.json({
            success: true,
            message: 'Database initialized successfully'
        });
    } catch (error) {
        console.error('Error initializing database:', error);
        return NextResponse.json(
            { error: 'Failed to initialize database', details: String(error) },
            { status: 500 }
        );
    }
}
