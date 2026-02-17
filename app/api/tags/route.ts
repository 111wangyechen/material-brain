import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import type { Tag } from '@/types';

// GET - 获取所有标签
export async function GET() {
  try {
    const tags = db.prepare(`
      SELECT
        t.id,
        t.name,
        t.category,
        t.color,
        t.created_at as createdAt
      FROM tags t
      ORDER BY t.category, t.name
    `).all() as Tag[];

    return NextResponse.json(tags);
  } catch (error) {
    console.error('Error fetching tags:', error);
    return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 });
  }
}

// POST - 创建新标签
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, category, color } = body;

    if (!name || !category) {
      return NextResponse.json({ error: 'Name and category are required' }, { status: 400 });
    }

    const id = uuidv4();
    const now = new Date().toISOString();
    const finalColor = color || '#6B7280';

    const insertTag = db.prepare(`
      INSERT INTO tags (id, name, category, color, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    insertTag.run(id, name, category, finalColor, now);

    const tag: Tag = {
      id,
      name,
      category,
      color: finalColor,
      createdAt: now,
    };

    return NextResponse.json(tag, { status: 201 });
  } catch (error) {
    console.error('Error creating tag:', error);
    return NextResponse.json({ error: 'Failed to create tag' }, { status: 500 });
  }
}
