import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function PUT(request: Request) {
    try {
        const { email, name, phone } = await request.json();

        if (!email) {
            return NextResponse.json({ message: 'Email is required to identify user' }, { status: 400 });
        }

        // Update user
        await pool.query('UPDATE users SET name = ?, phone = ? WHERE email = ?', [name, phone, email]);

        // Fetch updated user to return
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM users WHERE email = ?', [email]);
        const user = rows[0];

        return NextResponse.json({
            message: 'Profile updated successfully',
            user: { id: user.id, name: user.name, email: user.email, phone: user.phone }
        }, { status: 200 });

    } catch (error) {
        console.error('Profile update error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
