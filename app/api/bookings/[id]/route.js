import { NextResponse } from 'next/server';
import db from '../../../../lib/db';
import { getUserFromRequest } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const booking = await db.getBookingById(id);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    return NextResponse.json({ booking });
  } catch (err) {
    console.error('Get booking error:', err);
    return NextResponse.json({ error: 'Failed to retrieve booking' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const booking = await db.getBookingById(id);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    const body = await request.json();
    const { status, vendorNotes } = body;

    const validStatuses = ['pending', 'accepted', 'rejected', 'cancelled', 'completed'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // Role-based status authorization:
    // Customer can only cancel their own booking
    if (user.role === 'customer') {
      if (booking.customer._id !== user.id && booking.customer !== user.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (status !== 'cancelled') {
        return NextResponse.json({ error: 'Customers can only cancel bookings.' }, { status: 403 });
      }
    }

    // Vendor can accept, reject, or complete
    if (user.role === 'vendor') {
      const vendor = await db.getVendorByUserId(user.id);
      const bookingVendorId = booking.vendor._id || booking.vendor;
      if (!vendor || vendor._id !== bookingVendorId) {
        return NextResponse.json({ error: 'Unauthorized to modify this booking' }, { status: 403 });
      }

      // Check if accepting and already has a confirmed booking on that date
      if (status === 'accepted') {
        const isUnavailable = await db.isVendorBookedOnDate(bookingVendorId, booking.eventDate);
        // Note: isVendorBookedOnDate checks for existing accepted bookings or blocked dates
        if (isUnavailable) {
          return NextResponse.json(
            { error: 'Cannot accept: This date is already booked or marked unavailable.' },
            { status: 409 }
          );
        }
      }
    }

    const updated = await db.updateBookingStatus(id, status, vendorNotes);
    return NextResponse.json({ booking: updated, message: `Booking status updated to ${status}` });
  } catch (err) {
    console.error('Update booking status error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update booking status' }, { status: 500 });
  }
}
