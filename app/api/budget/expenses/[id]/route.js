import { NextResponse } from 'next/server';
import db from '../../../../../lib/db';
import { getUserFromRequest } from '../../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function PUT(request, { params }) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const { id } = params;
    const updateData = await request.json();

    const updatedBudget = await db.updateExpense(user.id, id, updateData);
    if (!updatedBudget) {
      return NextResponse.json({ error: 'Expense item not found' }, { status: 404 });
    }

    return NextResponse.json({ budget: updatedBudget, message: 'Expense updated successfully' });
  } catch (err) {
    console.error('Update expense error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update expense' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const { id } = params;
    const updatedBudget = await db.deleteExpense(user.id, id);

    return NextResponse.json({ budget: updatedBudget, message: 'Expense deleted successfully' });
  } catch (err) {
    console.error('Delete expense error:', err);
    return NextResponse.json({ error: 'Failed to delete expense' }, { status: 500 });
  }
}
