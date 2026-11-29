import { NextResponse } from 'next/server';
import db from '../../../lib/db';
import { getUserFromRequest } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get('vendorId');

    if (!vendorId) {
      return NextResponse.json({ error: 'Vendor ID is required' }, { status: 400 });
    }

    const availability = await db.getVendorAvailability(vendorId);
    return NextResponse.json({ availability });
  } catch (err) {
    console.error('Fetch availability error:', err);
    return NextResponse.json({ error: 'Failed to fetch vendor availability' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const body = await request.json();
    const { vendorId, date, reason } = body;

    if (!vendorId || !date) {
      return NextResponse.json({ error: 'Vendor ID and date are required' }, { status: 400 });
    }

    // Check authorization: must be vendor owner or admin
    const vendor = await db.getVendorById(vendorId);
    if (!vendor) {
      return NextResponse.json({ error: 'Vendor not found' }, { status: 404 });
    }

    if (vendor.user !== user.id && user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. You cannot manage this calendar.' }, { status: 403 });
    }

    const result = await db.toggleDateAvailability(vendorId, date, reason);
    return NextResponse.json({
      ...result,
      message: result.available ? 'Date is now marked as available.' : 'Date has been blocked.',
    });
  } catch (err) {
    console.error('Toggle date availability error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update date availability' }, { status: 500 });
  }
}
