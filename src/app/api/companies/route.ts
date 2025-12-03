import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

// GET /api/companies - Fetch all companies
export async function GET() {
    try {
        const companies = await sql`SELECT name FROM companies ORDER BY name`;
        const companyNames = companies.map((c: any) => c.name);

        return NextResponse.json(companyNames);
    } catch (error) {
        console.error('Error fetching companies:', error);
        return NextResponse.json(
            { error: 'Failed to fetch companies' },
            { status: 500 }
        );
    }
}

// POST /api/companies - Add a new company
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name } = body;

        if (!name || name.trim().length === 0) {
            return NextResponse.json(
                { error: 'Company name is required' },
                { status: 400 }
            );
        }

        await sql`INSERT INTO companies (name) VALUES (${name.trim()})`;

        return NextResponse.json({ success: true, name: name.trim() }, { status: 201 });
    } catch (error: any) {
        // Handle unique constraint violation
        if (error?.code === '23505') {
            return NextResponse.json(
                { error: 'Company already exists' },
                { status: 409 }
            );
        }

        console.error('Error adding company:', error);
        return NextResponse.json(
            { error: 'Failed to add company' },
            { status: 500 }
        );
    }
}

// DELETE /api/companies?name=CompanyName - Delete a company
export async function DELETE(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const name = searchParams.get('name');

        if (!name) {
            return NextResponse.json(
                { error: 'Company name is required' },
                { status: 400 }
            );
        }

        // Check if company has bookings
        const bookings = await sql`
            SELECT COUNT(*) as count FROM bookings WHERE company_name = ${name}
        `;

        if (bookings[0].count > 0) {
            return NextResponse.json(
                { error: 'Cannot delete company with existing bookings' },
                { status: 409 }
            );
        }

        await sql`DELETE FROM companies WHERE name = ${name}`;

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting company:', error);
        return NextResponse.json(
            { error: 'Failed to delete company' },
            { status: 500 }
        );
    }
}
