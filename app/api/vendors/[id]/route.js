import { NextResponse } from 'next/server';
import db from '../../../../lib/db';
import { getUserFromRequest } from '../../../../lib/auth';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const vendor = await db.getVendorById(id);

    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found' }, { status: 404 });
    }

    return NextResponse.json({ vendor });
  } catch (err) {
    console.error('Fetch vendor error:', err);
    return NextResponse.json({ error: 'Failed to fetch vendor' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const { id } = params;
    const vendor = await db.getVendorById(id);
    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found' }, { status: 404 });
    }

    // Only vendor owner or admin can update
    if (vendor.user !== user.id && user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. You do not have permission to edit this vendor.' }, { status: 403 });
    }

    const updateData = await request.json();
    const updated = await db.updateVendor(id, updateData);

    return NextResponse.json({ vendor: updated, message: 'Vendor updated successfully' });
  } catch (err) {
    console.error('Update vendor error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update vendor' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { id } = params;
    await db.deleteVendor(id);

    return NextResponse.json({ message: 'Vendor deleted successfully' });
  } catch (err) {
    console.error('Delete vendor error:', err);
    return NextResponse.json({ error: 'Failed to delete vendor' }, { status: 500 });
  }
}
