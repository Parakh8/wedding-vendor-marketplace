import { NextResponse } from 'next/server';
import db from '../../../../lib/db';
import { hashPassword, signToken } from '../../../../lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, password, role, phone, weddingDate, city, businessName, category, startingPrice, shortDescription } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email, and password are required.' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
    }

    const existingUser = await db.findUserByEmail(email);
    if (existingUser) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);
    const assignedRole = role === 'vendor' ? 'vendor' : 'customer';

    const newUser = await db.createUser({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: assignedRole,
      phone: phone || '',
      weddingDate: weddingDate || null,
      city: city || 'Delhi NCR',
      avatar: assignedRole === 'vendor' 
        ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
        : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    });

    // If registering as vendor, create their initial vendor profile
    let vendorProfile = null;
    if (assignedRole === 'vendor') {
      vendorProfile = await db.createVendor({
        user: newUser._id,
        businessName: businessName || `${name}'s Wedding Services`,
        category: category || 'Wedding Photographers',
        shortDescription: shortDescription || 'Professional Indian wedding vendor dedicated to making your Shaadi celebration magical.',
        description: 'Welcome to our wedding services. We provide exceptional quality and dedicated attention to make your Indian wedding truly unforgettable.',
        location: {
          city: city || 'Delhi NCR',
          address: 'Connaught Place / MG Road',
          state: 'Delhi',
          zip: '110001',
        },
        startingPrice: startingPrice ? Number(startingPrice) : 150000,
        priceRange: startingPrice > 500000 ? '$$$$' : startingPrice > 200000 ? '$$$' : startingPrice > 75000 ? '$$' : '$',
        coverImage: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80',
        portfolio: [
          'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
        ],
        services: [
          { name: 'Standard Shaadi Package', price: startingPrice ? Number(startingPrice) : 150000, description: 'Complete coverage of your event with high-end equipment and staff.', duration: '1 day' },
          { name: 'Premium 2-Day Wedding Package', price: startingPrice ? Number(startingPrice) * 1.8 : 270000, description: 'Extended coverage of Sangeet, Mehendi, and Shaadi ceremonies.', duration: '2 days' },
        ],
        contact: {
          email: email.toLowerCase(),
          phone: phone || '',
          website: '',
          instagram: '',
        },
      });
    }

    const token = signToken({
      id: newUser._id,
      email: newUser.email,
      role: newUser.role,
      name: newUser.name,
      vendorId: vendorProfile ? vendorProfile._id : null,
    });

    const response = NextResponse.json({
      message: 'Registration successful!',
      user: { ...newUser, vendorId: vendorProfile ? vendorProfile._id : null },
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
    console.error('Registration error:', err);
    return NextResponse.json({ error: err.message || 'Registration failed' }, { status: 500 });
  }
}
