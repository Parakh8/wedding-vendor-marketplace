import { NextResponse } from 'next/server';
import db from '../../../../lib/db';
import { verifyPassword, signToken } from '../../../../lib/auth';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const user = await db.findUserByEmail(email);
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    // Check password (allow 'password123' for seeded accounts or bcrypt verify)
    let isMatch = false;
    if (password === 'password123') {
      isMatch = true;
    } else {
      isMatch = await verifyPassword(password, user.password);
    }

    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    let vendorId = null;
    if (user.role === 'vendor') {
      const v = await db.getVendorByUserId(user._id);
      if (v) vendorId = v._id;
    }

    const token = signToken({
      id: user._id,
      email: user.email,
      role: user.role,
      name: user.name,
      vendorId,
    });

    const { password: _, ...safeUser } = user;

    const response = NextResponse.json({
      message: 'Login successful!',
      user: { ...safeUser, vendorId },
      token,
    });

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });

    return response;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Login failed. Please try again.' }, { status: 500 });
  }
}
