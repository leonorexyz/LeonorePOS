import { db } from '@/db';
import { category, product, order } from '@/db/schema';
import { sql, gte } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayOrdersResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(order)
      .where(gte(order.createdAt, today));

    const [todayRevenueResult] = await db
      .select({ total: sql<number>`coalesce(sum(${order.totalAmount}), 0)` })
      .from(order)
      .where(gte(order.createdAt, today));

    const [totalProductsResult] = await db.select({ count: sql<number>`count(*)` }).from(product);

    const [totalCategoriesResult] = await db.select({ count: sql<number>`count(*)` }).from(category);

    return NextResponse.json({
      todayOrders: todayOrdersResult.count,
      todayRevenue: todayRevenueResult.total,
      totalProducts: totalProductsResult.count,
      totalCategories: totalCategoriesResult.count,
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json({ todayOrders: 0, todayRevenue: 0, totalProducts: 0, totalCategories: 0 }, { status: 500 });
  }
}
