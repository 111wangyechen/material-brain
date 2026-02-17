import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { semanticSearch, isAIEnabled } from '@/lib/ai';

// POST - 语义搜索
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query } = body;

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    // 检查 AI 是否可用
    if (!isAIEnabled()) {
      return NextResponse.json({ 
        error: 'AI 服务未配置，请设置 OPENAI_API_KEY 环境变量',
        aiEnabled: false 
      }, { status: 503 });
    }

    // 获取所有素材的基本信息用于语义搜索
    const materials = db.prepare(`
      SELECT id, title, summary, tags
      FROM materials
      ORDER BY created_at DESC
      LIMIT 100
    `).all() as { id: string; title: string; summary: string; tags: string }[];

    const parsedMaterials = materials.map(m => ({
      id: m.id,
      title: m.title,
      summary: m.summary || '',
      tags: m.tags ? JSON.parse(m.tags) : [],
    }));

    // 调用语义搜索
    const searchResults = await semanticSearch(query, parsedMaterials);

    if (searchResults.length === 0) {
      return NextResponse.json({ 
        results: [],
        message: '未找到相关素材'
      });
    }

    // 获取完整素材信息
    const ids = searchResults.map(r => r.id);
    const placeholders = ids.map(() => '?').join(',');
    const fullMaterials = db.prepare(`
      SELECT 
        id, title, content, summary, 
        source_url as sourceUrl, tags, highlights,
        created_at as createdAt, updated_at as updatedAt
      FROM materials 
      WHERE id IN (${placeholders})
    `).all(...ids) as { id: string; tags?: string; highlights?: string }[];

    // 保持搜索结果的顺序，并附加匹配原因
    const results = searchResults.map(sr => {
      const material = fullMaterials.find(m => m.id === sr.id);
      if (!material) return null;
      return {
        ...material,
        tags: material.tags ? JSON.parse(material.tags) : [],
        highlights: material.highlights ? JSON.parse(material.highlights) : [],
        matchReason: sr.reason,
      };
    }).filter(Boolean);

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Semantic search error:', error);
    return NextResponse.json({ error: '搜索失败' }, { status: 500 });
  }
}
