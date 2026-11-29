import { NextResponse } from 'next/server';
import db from '../../../../lib/db';
import { getUserFromRequest } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const body = await request.json();
    const { title, category, estimatedCost, actualCost, paid, notes, date } = body;

    if (!title || !category) {
      return NextResponse.json({ error: 'Title and category are required for an expense.' }, { status: 400 });
    }

    const validCategories = [
      'Venue',
      'Photography',
      'Catering',
      'Decoration',
      'Makeup',
      'Clothing',
      'Entertainment',
      'Miscellaneous'
    ];

    if (!validCategories.includes(category)) {
      return NextResponse.json({ error: 'Invalid category selected.' }, { status: 400 });
    }

    const updatedBudget = await db.addExpense(user.id, {
      title,
      category,
      estimatedCost: Number(estimatedCost || 0),
      actualCost: Number(actualCost || 0),
      paid: Boolean(paid),
      notes: notes || '',
      date: date || '',
    });

    return NextResponse.json({ budget: updatedBudget, message: 'Expense added successfully' }, { status: 201 });
  } catch (err) {
    console.error('Add expense error:', err);
    return NextResponse.json({ error: err.message || 'Failed to add expense' }, { status: 500 });
  }
}
