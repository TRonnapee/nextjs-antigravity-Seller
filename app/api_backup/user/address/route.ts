import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, name, phone, address, subdistrict, district, province, zipcode, label, isDefault } = body;

        if (!email) {
            return NextResponse.json({ message: 'User email is required' }, { status: 400 });
        }

        // Get user ID from email
        const [users] = await pool.query<RowDataPacket[]>('SELECT id FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }
        const userId = users[0].id;

        // If isDefault is true, set all other addresses of this user to is_default = false
        if (isDefault) {
            await pool.query('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [userId]);
        }

        // Insert new address
        const [result] = await pool.query(
            'INSERT INTO addresses (user_id, name, phone, address, subdistrict, district, province, zipcode, label, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, name, phone, address, subdistrict, district, province, zipcode, label, isDefault]
        );

        return NextResponse.json({ message: 'Address added successfully', addressId: (result as any).insertId }, { status: 201 });

    } catch (error) {
        console.error('Error adding address:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const email = searchParams.get('email');

        if (!email) {
            return NextResponse.json({ message: 'Email is required' }, { status: 400 });
        }

        const [users] = await pool.query<RowDataPacket[]>('SELECT id FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }
        const userId = users[0].id;

        const [addresses] = await pool.query<RowDataPacket[]>('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC', [userId]);

        return NextResponse.json({ addresses }, { status: 200 });

    } catch (error) {
        console.error('Error fetching addresses:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, email, name, phone, address, subdistrict, district, province, zipcode, label, isDefault } = body;

        if (!id || !email) {
            return NextResponse.json({ message: 'Address ID and email are required' }, { status: 400 });
        }

        // Verify user owns the address
        const [users] = await pool.query<RowDataPacket[]>('SELECT id FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }
        const userId = users[0].id;

        const [existing] = await pool.query<RowDataPacket[]>('SELECT id FROM addresses WHERE id = ? AND user_id = ?', [id, userId]);
        if (existing.length === 0) {
            return NextResponse.json({ message: 'Address not found or unauthorized' }, { status: 404 });
        }

        // If isDefault is true, unset others
        if (isDefault) {
            await pool.query('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [userId]);
        }

        await pool.query(
            'UPDATE addresses SET name=?, phone=?, address=?, subdistrict=?, district=?, province=?, zipcode=?, label=?, is_default=? WHERE id=?',
            [name, phone, address, subdistrict, district, province, zipcode, label, isDefault, id]
        );

        return NextResponse.json({ message: 'Address updated successfully' }, { status: 200 });

    } catch (error) {
        console.error('Error updating address:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        const email = searchParams.get('email');

        if (!id || !email) {
            return NextResponse.json({ message: 'Address ID and email are required' }, { status: 400 });
        }

        const [users] = await pool.query<RowDataPacket[]>('SELECT id FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }
        const userId = users[0].id;

        const [result] = await pool.query('DELETE FROM addresses WHERE id = ? AND user_id = ?', [id, userId]);

        if ((result as any).affectedRows === 0) {
            return NextResponse.json({ message: 'Address not found or unauthorized' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Address deleted successfully' }, { status: 200 });

    } catch (error) {
        console.error('Error deleting address:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
