import { NextResponse } from 'next/server';
import db from '../../../lib/db';
import { getUserFromRequest } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get('vendorId');
    const customerId = searchParams.get('customerId');

    const reviews = await db.getReviews({ vendorId, customerId });
    return NextResponse.json({ reviews });
  } catch (err) {
    console.error('Fetch reviews error:', err);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const body = await request.json();
    const { vendorId, bookingId, rating, comment } = body;

    if (!vendorId || !bookingId || !rating || !comment) {
      return NextResponse.json(
        { error: 'Please provide vendor, booking, rating (1-5), and a review comment.' },
        { status: 400 }
      );
    }

    if (Number(rating) < 1 || Number(rating) > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5 stars.' }, { status: 400 });
    }

    // Verify booking belongs to this customer and is completed (or accepted/completed)
    const booking = await db.getBookingById(bookingId);
    if (!booking) {
      return NextResponse.json({ error: 'Associated booking was not found.' }, { status: 404 });
    }

    const bookingCustomerId = booking.customer._id || booking.customer;
    if (bookingCustomerId !== user.id) {
      return NextResponse.json({ error: 'You can only review bookings made from your account.' }, { status: 403 });
    }

    if (booking.status !== 'completed' && booking.status !== 'accepted') {
      return NextResponse.json(
        { error: 'Reviews can only be submitted for completed or confirmed bookings.' },
        { status: 400 }
      );
    }

    const review = await db.createReview({
      customer: user.id,
      vendor: vendorId,
      booking: bookingId,
      rating: Number(rating),
      comment: comment.trim(),
    });

    return NextResponse.json({ review, message: 'Thank you! Your review has been published.' }, { status: 201 });
  } catch (err) {
    console.error('Create review error:', err);
    return NextResponse.json({ error: err.message || 'Failed to submit review' }, { status: 400 });
  }
}

export async function DELETE(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Admin authorization required.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Review ID is required' }, { status: 400 });
    }

    await db.deleteReview(id);
    return NextResponse.json({ message: 'Review successfully removed by administrator.' });
  } catch (err) {
    console.error('Delete review error:', err);
    return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 });
  }
}
