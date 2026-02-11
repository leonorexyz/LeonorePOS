import { db } from '@/db';
import { orderItem } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const items = await db
      .select()
      .from(orderItem)
      .where(eq(orderItem.orderId, parseInt(id)));

    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching order items:', error);
    return NextResponse.json([], { status: 500 });
  }
}
