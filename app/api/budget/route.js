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

    const budget = await db.getBudget(user.id);
    return NextResponse.json({ budget });
  } catch (err) {
    console.error('Fetch budget error:', err);
    return NextResponse.json({ error: 'Failed to fetch budget' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const body = await request.json();
    const { totalBudget } = body;

    if (totalBudget === undefined || isNaN(totalBudget) || Number(totalBudget) < 0) {
      return NextResponse.json({ error: 'Please provide a valid total budget amount.' }, { status: 400 });
    }

    const budget = await db.updateBudgetTotal(user.id, Number(totalBudget));
    return NextResponse.json({ budget, message: 'Total wedding budget updated successfully' });
  } catch (err) {
    console.error('Update budget error:', err);
    return NextResponse.json({ error: 'Failed to update total budget' }, { status: 500 });
  }
}
