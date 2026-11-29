import { NextResponse } from 'next/server';
import db from '../../../lib/db';
import { getUserFromRequest } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ wishlist: [] });
    }

    const wishlist = await db.getWishlist(user.id);
    return NextResponse.json({ wishlist });
  } catch (err) {
    console.error('Fetch wishlist error:', err);
    return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Please login to save to your wishlist.' }, { status: 401 });
    }

    const { vendorId } = await request.json();
    if (!vendorId) {
      return NextResponse.json({ error: 'Vendor ID is required' }, { status: 400 });
    }

    const result = await db.toggleWishlist(user.id, vendorId);
    return NextResponse.json({
      ...result,
      message: result.wishlisted ? 'Saved to your wishlist!' : 'Removed from wishlist.',
    });
  } catch (err) {
    console.error('Toggle wishlist error:', err);
    return NextResponse.json({ error: 'Failed to update wishlist' }, { status: 500 });
  }
}
