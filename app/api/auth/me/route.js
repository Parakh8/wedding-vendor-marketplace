import { NextResponse } from 'next/server';
import { getUserFromRequest } from '../../../../lib/auth';
import db from '../../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const payload = getUserFromRequest(request);
    if (!payload) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const user = await db.findUserById(payload.id);
    if (!user) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    let vendorId = payload.vendorId || null;
    if (user.role === 'vendor' && !vendorId) {
      const v = await db.getVendorByUserId(user._id);
      if (v) vendorId = v._id;
    }

    return NextResponse.json({
      user: {
        ...user,
        vendorId,
      },
    });
  } catch (err) {
    console.error('Auth me error:', err);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
