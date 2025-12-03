import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { id } = body;

        if (!id) {
            return NextResponse.json(
                { error: 'Booking ID is required' },
                { status: 400 }
            );
        }

        // Update checked_in_at to current timestamp
        const result = await sql`
            UPDATE bookings 
            SET checked_in_at = NOW() 
            WHERE id = ${id}
            RETURNING checked_in_at
        `;

        if (result.length === 0) {
            return NextResponse.json(
                { error: 'Booking not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            checkedInAt: result[0].checked_in_at
        });
    } catch (error) {
        console.error('Error checking in:', error);
        return NextResponse.json(
            { error: 'Failed to check in' },
            { status: 500 }
        );
    }
}
