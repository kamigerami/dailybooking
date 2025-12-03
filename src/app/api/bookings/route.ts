import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

// GET /api/bookings - Fetch all bookings, optionally filtered by date
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const date = searchParams.get('date');

        let bookings;
        if (date) {
            bookings = await sql`SELECT * FROM bookings WHERE date = ${date} ORDER BY start_time`;
        } else {
            bookings = await sql`SELECT * FROM bookings ORDER BY date, start_time`;
        }

        // Convert database format to app format
        const formattedBookings = bookings.map((b: any) => {
            // Format date to YYYY-MM-DD (handle Date objects or strings)
            const dateObj = typeof b.date === 'string' ? new Date(b.date) : b.date;
            // Add 12 hours to handle timezone shifts (e.g. 23:00 previous day)
            // This ensures we get the correct calendar date
            const adjustedDate = new Date(dateObj.getTime() + 12 * 60 * 60 * 1000);
            const formattedDate = adjustedDate.toISOString().split('T')[0];

            // Format times to HH:mm
            const startTime = typeof b.start_time === 'string' ? b.start_time.substring(0, 5) : b.start_time;
            const endTime = typeof b.end_time === 'string' ? b.end_time.substring(0, 5) : b.end_time;

            return {
                id: b.id.toString(),
                roomId: b.room_id,
                companyName: b.company_name,
                date: formattedDate,
                startTime,
                endTime,
                checkedInAt: b.checked_in_at,
            };
        });

        return NextResponse.json(formattedBookings);
    } catch (error) {
        console.error('Error fetching bookings:', error);
        return NextResponse.json(
            { error: 'Failed to fetch bookings' },
            { status: 500 }
        );
    }
}

// POST /api/bookings - Create a new booking
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { roomId, companyName, date, startTime, endTime } = body;

        // Validate required fields
        if (!roomId || !companyName || !date || !startTime || !endTime) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Check for conflicts
        const conflicts = await sql`
            SELECT * FROM bookings 
            WHERE room_id = ${roomId}
            AND date = ${date}
            AND (
                (start_time < ${endTime} AND end_time > ${startTime})
                OR (start_time >= ${startTime} AND start_time < ${endTime})
            )
        `;

        if (conflicts.length > 0) {
            return NextResponse.json(
                { error: 'Time slot already booked', details: conflicts },
                { status: 409 }
            );
        }

        // Insert booking
        const result = await sql`
            INSERT INTO bookings (room_id, company_name, date, start_time, end_time)
            VALUES (${roomId}, ${companyName}, ${date}, ${startTime}, ${endTime})
            RETURNING *
        `;

        const booking = result[0];

        // Format date to YYYY-MM-DD
        const dateObj = typeof booking.date === 'string' ? new Date(booking.date) : booking.date;
        // Add 12 hours to handle timezone shifts
        const adjustedDate = new Date(dateObj.getTime() + 12 * 60 * 60 * 1000);
        const formattedDate = adjustedDate.toISOString().split('T')[0];

        const formattedBooking = {
            id: booking.id.toString(),
            roomId: booking.room_id,
            companyName: booking.company_name,
            date: formattedDate,
            startTime: booking.start_time.substring(0, 5),
            endTime: booking.end_time.substring(0, 5),
        };

        return NextResponse.json(formattedBooking, { status: 201 });
    } catch (error) {
        console.error('Error creating booking:', error);
        return NextResponse.json(
            { error: 'Failed to create booking' },
            { status: 500 }
        );
    }
}

// DELETE /api/bookings?id=123 - Delete a booking
export async function DELETE(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { error: 'Booking ID is required' },
                { status: 400 }
            );
        }

        await sql`DELETE FROM bookings WHERE id = ${id}`;

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting booking:', error);
        return NextResponse.json(
            { error: 'Failed to delete booking' },
            { status: 500 }
        );
    }
}
