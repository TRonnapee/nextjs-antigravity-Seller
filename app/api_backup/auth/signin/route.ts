import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcrypt';
import { RowDataPacket } from 'mysql2';

export async function POST(request: Request) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
        }

        // Find user
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM users WHERE email = ?', [email]);

        if (rows.length === 0) {
            return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
        }

        const user = rows[0];

        // Check password
        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
        }

        // In a real app, you would set a session cookie or return a JWT here.
        // For this demo, we'll just return success.

        return NextResponse.json({
            message: 'Login successful',
            user: { id: user.id, name: user.name, email: user.email, phone: user.phone }
        }, { status: 200 });

    } catch (error) {
        console.error('Signin error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
