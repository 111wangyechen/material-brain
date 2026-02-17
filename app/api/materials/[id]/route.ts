import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import type { Material } from '@/types';

// GET - 获取单个素材
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const material = db.prepare(`
      SELECT
        m.id,
        m.title,
        m.content,
        m.summary,
        m.source_url as sourceUrl,
        m.tags,
        m.highlights,
        m.created_at as createdAt,
        m.updated_at as updatedAt
      FROM materials m
      WHERE m.id = ?
    `).get(id) as any;

    if (!material) {
      return NextResponse.json({ error: 'Material not found' }, { status: 404 });
    }

    const parsedMaterial: Material = {
      ...material,
      tags: material.tags ? JSON.parse(material.tags) : [],
      highlights: material.highlights ? JSON.parse(material.highlights) : [],
    };

    return NextResponse.json(parsedMaterial);
  } catch (error) {
    console.error('Error fetching material:', error);
    return NextResponse.json({ error: 'Failed to fetch material' }, { status: 500 });
  }
}

// PUT - 更新素材
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { title, content, summary, tags, highlights } = body;

    const now = new Date().toISOString();

    // 更新素材
    const updateMaterial = db.prepare(`
      UPDATE materials
      SET title = ?,
          content = ?,
          summary = ?,
          tags = ?,
          highlights = ?,
          updated_at = ?
      WHERE id = ?
    `);

    updateMaterial.run(
      title,
      content,
      summary,
      JSON.stringify(tags),
      JSON.stringify(highlights),
      now,
      id
    );

    // 删除旧的标签关联
    db.prepare('DELETE FROM material_tags WHERE material_id = ?').run(id);

    // 添加新的标签关联
    if (tags && tags.length > 0) {
      const insertMaterialTag = db.prepare(`
        INSERT OR IGNORE INTO material_tags (material_id, tag_id)
        SELECT ?, id FROM tags WHERE name IN (${tags.map(() => '?').join(',')})
      `);

      insertMaterialTag.run(id, ...tags);
    }

    const material: Material = {
      id,
      title,
      content,
      summary,
      tags,
      highlights,
      createdAt: '', // 从数据库获取
      updatedAt: now,
    };

    return NextResponse.json(material);
  } catch (error) {
    console.error('Error updating material:', error);
    return NextResponse.json({ error: 'Failed to update material' }, { status: 500 });
  }
}

// DELETE - 删除素材
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    db.prepare('DELETE FROM materials WHERE id = ?').run(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting material:', error);
    return NextResponse.json({ error: 'Failed to delete material' }, { status: 500 });
  }
}
