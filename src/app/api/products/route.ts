import { db } from '@/db';
import { product } from '@/db/schema';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const products = await db.select().from(product).orderBy(product.name);
    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, price, description, image, categoryId, isAvailable } = body;

    if (!name?.trim() || !price || !categoryId) {
      return NextResponse.json({ error: 'Name, price, and category are required' }, { status: 400 });
    }

    const [newProduct] = await db
      .insert(product)
      .values({
        name: name.trim(),
        price: parseFloat(price),
        description: description?.trim() || null,
        image: image?.trim() || null,
        categoryId: parseInt(categoryId),
        isAvailable: isAvailable !== false,
      })
      .returning();

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
