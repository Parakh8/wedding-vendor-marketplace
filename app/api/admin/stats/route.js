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

    const stats = await db.getAdminStats();
    return NextResponse.json({ stats });
  } catch (err) {
    console.error('Admin stats error:', err);
    return NextResponse.json({ error: 'Failed to fetch platform statistics' }, { status: 500 });
  }
}
