import { NextResponse } from 'next/server';
import db from '../../../lib/db';
import { getUserFromRequest } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const city = searchParams.get('city');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const minRating = searchParams.get('minRating');
    const search = searchParams.get('search');
    const featured = searchParams.get('featured') === 'true' ? true : undefined;
    const sort = searchParams.get('sort'); // price_asc, price_desc, rating_desc, popular

    let vendors = await db.getVendors({
      category: category || undefined,
      city: city || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      minRating: minRating || undefined,
      search: search || undefined,
      featured,
    });

    if (sort === 'price_asc') {
      vendors.sort((a, b) => (a.startingPrice || 0) - (b.startingPrice || 0));
    } else if (sort === 'price_desc') {
      vendors.sort((a, b) => (b.startingPrice || 0) - (a.startingPrice || 0));
    } else if (sort === 'rating_desc') {
      vendors.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sort === 'popular') {
      vendors.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
    }

    return NextResponse.json({ vendors });
  } catch (err) {
    console.error('Fetch vendors error:', err);
    return NextResponse.json({ error: 'Failed to fetch vendors' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const body = await request.json();
    const vendor = await db.createVendor({
      ...body,
      user: user.id,
    });

    return NextResponse.json({ vendor, message: 'Vendor profile created successfully' }, { status: 201 });
  } catch (err) {
    console.error('Create vendor error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create vendor' }, { status: 500 });
  }
}
