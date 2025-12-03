import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
    try {
        // Add checked_in_at column if it doesn't exist
        await sql`
      ALTER TABLE bookings 
      ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMP;
    `;

        return NextResponse.json({
            success: true,
            message: 'Database migrated successfully: added checked_in_at column'
        });
    } catch (error) {
        console.error('Error migrating database:', error);
        return NextResponse.json(
            { error: 'Failed to migrate database', details: String(error) },
            { status: 500 }
        );
    }
}
