import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import type { Material } from '@/types';
import { analyzeMaterial, isAIEnabled } from '@/lib/ai';

// GET - 获取所有素材
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const tag = searchParams.get('tag');
    const query = searchParams.get('q');

    let sql = `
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
    `;

    const params: string[] = [];

    if (tag) {
      sql += `
        JOIN material_tags mt ON m.id = mt.material_id
        JOIN tags t ON mt.tag_id = t.id
        WHERE t.name = ?
      `;
      params.push(tag);
    }

    if (query) {
      // 使用全文搜索
      const ftsQuery = `
        SELECT m.id, m.title, m.content, m.summary, m.source_url as sourceUrl,
               m.tags, m.highlights, m.created_at as createdAt, m.updated_at as updatedAt
        FROM materials_fts fts
        JOIN materials m ON fts.id = m.id
        WHERE materials_fts MATCH ?
      `;
      const materials = db.prepare(ftsQuery).all(query + '*') as { tags?: string; highlights?: string }[];
      const parsedMaterials = materials.map((m) => ({
        ...m,
        tags: m.tags ? JSON.parse(m.tags) : [],
        highlights: m.highlights ? JSON.parse(m.highlights) : [],
      }));
      return NextResponse.json(parsedMaterials);
    } else {
      sql += ' ORDER BY m.created_at DESC';
    }

    const materials = db.prepare(sql).all(...params) as { tags?: string; highlights?: string }[];
    const parsedMaterials = materials.map((m) => ({
      ...m,
      tags: m.tags ? JSON.parse(m.tags) : [],
      highlights: m.highlights ? JSON.parse(m.highlights) : [],
    }));

    return NextResponse.json(parsedMaterials);
  } catch (error) {
    console.error('Error fetching materials:', error);
    return NextResponse.json({ error: 'Failed to fetch materials' }, { status: 500 });
  }
}

// POST - 创建新素材
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, content, sourceUrl, tags = [], highlights = [], summary, useAI = true } = body;

    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const id = uuidv4();
    const now = new Date().toISOString();
    
    let finalTitle = title;
    let finalSummary = summary;
    let finalTags = tags;
    let finalHighlights = highlights;

    // 如果启用 AI 且没有提供完整信息，则调用 AI 分析
    if (useAI && isAIEnabled() && (!title || !summary || tags.length === 0)) {
      try {
        console.log('Analyzing material with AI...');
        const analysis = await analyzeMaterial(content);
        
        if (!finalTitle) finalTitle = analysis.title;
        if (!finalSummary) finalSummary = analysis.summary;
        if (finalTags.length === 0) finalTags = analysis.tags;
        if (finalHighlights.length === 0) finalHighlights = analysis.highlights;
        
        console.log('AI analysis complete:', { title: finalTitle, tags: finalTags });
      } catch (aiError) {
        console.error('AI analysis failed:', aiError);
        // AI 失败不影响素材保存
      }
    }

    // 如果 AI 也没有结果，使用默认值
    if (!finalTitle) finalTitle = content.slice(0, 50).replace(/\n/g, ' ');
    if (!finalSummary) finalSummary = content.slice(0, 100).replace(/\n/g, ' ');

    // 插入素材
    const insertMaterial = db.prepare(`
      INSERT INTO materials (id, title, content, summary, source_url, tags, highlights, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertMaterial.run(
      id,
      finalTitle,
      content,
      finalSummary,
      sourceUrl || null,
      JSON.stringify(finalTags),
      JSON.stringify(finalHighlights),
      now,
      now
    );

    // 处理标签关联
    if (finalTags.length > 0) {
      const insertMaterialTag = db.prepare(`
        INSERT OR IGNORE INTO material_tags (material_id, tag_id)
        SELECT ?, id FROM tags WHERE name IN (${finalTags.map(() => '?').join(',')})
      `);

      insertMaterialTag.run(id, ...finalTags);
    }

    const material: Material = {
      id,
      title: finalTitle,
      content,
      summary: finalSummary,
      sourceUrl,
      tags: finalTags,
      highlights: finalHighlights,
      createdAt: now,
      updatedAt: now,
    };

    return NextResponse.json(material, { status: 201 });
  } catch (error) {
    console.error('Error creating material:', error);
    return NextResponse.json({ error: 'Failed to create material' }, { status: 500 });
  }
}
