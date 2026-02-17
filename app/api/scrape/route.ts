import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // 验证 URL 格式
    try {
      new URL(url);
    } catch {
      return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
    }

    // 获取网页内容
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);

    // 提取标题
    let title = $('title').text().trim();
    if (!title) {
      title = $('h1').first().text().trim();
    }
    if (!title) {
      title = url;
    }

    // 移除不需要的元素
    $('script, style, nav, header, footer, aside, iframe, noscript').remove();

    // 提取正文内容
    let content = '';

    // 尝试常见的文章内容容器
    const contentSelectors = [
      'article',
      '[role="main"]',
      '.article-content',
      '.post-content',
      '.entry-content',
      '.content',
      'main',
    ];

    for (const selector of contentSelectors) {
      const element = $(selector);
      if (element.length > 0) {
        content = element.text().trim();
        if (content.length > 100) {
          break;
        }
      }
    }

    // 如果没有找到合适的内容，提取段落
    if (!content || content.length < 100) {
      content = $('p').map((_, el) => $(el).text().trim()).get().join('\n\n').trim();
    }

    // 如果还是没有内容，尝试 body
    if (!content || content.length < 100) {
      content = $('body').text().trim();
    }

    // 清理内容
    content = content
      .replace(/\s+/g, ' ')
      .replace(/\n\s*\n/g, '\n\n')
      .trim();

    return NextResponse.json({
      title,
      content,
      sourceUrl: url,
    });
  } catch (error: any) {
    console.error('Error scraping URL:', error);

    if (error.code === 'ECONNABORTED') {
      return NextResponse.json({ error: 'Request timeout' }, { status: 408 });
    }

    return NextResponse.json(
      { error: 'Failed to scrape URL: ' + (error.message || 'Unknown error') },
      { status: 500 }
    );
  }
}
