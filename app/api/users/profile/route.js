import { NextResponse } from 'next/server';
import db from '../../../../lib/db';
import { getUserFromRequest, hashPassword } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await db.findUserById(user.id);
    let vendor = null;
    if (user.role === 'vendor') {
      vendor = await db.getVendorByUserId(user.id);
    }

    return NextResponse.json({ user: profile, vendor });
  } catch (err) {
    console.error('Get profile error:', err);
    return NextResponse.json({ error: 'Failed to fetch user profile' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, phone, city, weddingDate, avatar, password, vendorData } = body;

    const updateFields = {};
    if (name) updateFields.name = name;
    if (phone !== undefined) updateFields.phone = phone;
    if (city !== undefined) updateFields.city = city;
    if (weddingDate !== undefined) updateFields.weddingDate = weddingDate;
    if (avatar) updateFields.avatar = avatar;
    if (password && password.trim().length >= 6) {
      updateFields.password = await hashPassword(password);
    }

    const updatedUser = await db.updateUser(user.id, updateFields);

    let updatedVendor = null;
    if (user.role === 'vendor' && vendorData) {
      const vendor = await db.getVendorByUserId(user.id);
      if (vendor) {
        updatedVendor = await db.updateVendor(vendor._id, vendorData);
      }
    }

    return NextResponse.json({
      user: updatedUser,
      vendor: updatedVendor,
      message: 'Profile updated successfully!',
    });
  } catch (err) {
    console.error('Update profile error:', err);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
