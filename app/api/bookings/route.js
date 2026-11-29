import { NextResponse } from 'next/server';
import db from '../../../lib/db';
import { getUserFromRequest } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let filter = {};
    if (status) filter.status = status;

    if (user.role === 'customer') {
      filter.customerId = user.id;
    } else if (user.role === 'vendor') {
      const vendor = await db.getVendorByUserId(user.id);
      if (!vendor) {
        return NextResponse.json({ bookings: [] });
      }
      filter.vendorId = vendor._id;
    } // if admin, no customer/vendor filter so they see all platform bookings

    const bookings = await db.getBookings(filter);
    return NextResponse.json({ bookings });
  } catch (err) {
    console.error('Fetch bookings error:', err);
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please log in as a couple/customer to book.' }, { status: 401 });
    }

    const body = await request.json();
    const { vendorId, eventDate, serviceName, budget, guestCount, notes } = body;

    if (!vendorId || !eventDate || !serviceName || !budget) {
      return NextResponse.json(
        { error: 'Please provide all required fields: vendor, event date, service, and budget.' },
        { status: 400 }
      );
    }

    // Check if the vendor is already booked or blocked on this date
    const isBooked = await db.isVendorBookedOnDate(vendorId, eventDate);
    if (isBooked) {
      return NextResponse.json(
        { error: 'This vendor is already unavailable or booked on this date. Please select another date.' },
        { status: 409 }
      );
    }

    const newBooking = await db.createBooking({
      customer: user.id,
      vendor: vendorId,
      eventDate,
      serviceName,
      budget: Number(budget),
      guestCount: Number(guestCount) || 100,
      notes: notes || '',
    });

    return NextResponse.json(
      { booking: newBooking, message: 'Booking request sent successfully!' },
      { status: 201 }
    );
  } catch (err) {
    console.error('Create booking error:', err);
    return NextResponse.json({ error: err.message || 'Failed to submit booking request' }, { status: 500 });
  }
}
