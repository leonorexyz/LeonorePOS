import { db } from '@/db';
import { category } from '@/db/schema';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const categories = await db.select().from(category).orderBy(category.name);
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const [newCategory] = await db.insert(category).values({ name: name.trim() }).returning();
    return NextResponse.json(newCategory, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
