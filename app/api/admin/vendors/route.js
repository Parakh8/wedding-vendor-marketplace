import { NextResponse } from 'next/server';
import db from '../../../../lib/db';
import { getUserFromRequest } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const vendors = await db.getVendors({ approvedOnly: false });
    return NextResponse.json({ vendors });
  } catch (err) {
    console.error('Admin vendors error:', err);
    return NextResponse.json({ error: 'Failed to fetch all vendors' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { vendorId, isApproved, featured } = await request.json();
    if (!vendorId) {
      return NextResponse.json({ error: 'Vendor ID is required' }, { status: 400 });
    }

    const updateData = {};
    if (isApproved !== undefined) updateData.isApproved = Boolean(isApproved);
    if (featured !== undefined) updateData.featured = Boolean(featured);

    const updated = await db.updateVendor(vendorId, updateData);
    return NextResponse.json({ vendor: updated, message: 'Vendor status successfully updated' });
  } catch (err) {
    console.error('Update vendor status error:', err);
    return NextResponse.json({ error: 'Failed to update vendor' }, { status: 500 });
  }
}
