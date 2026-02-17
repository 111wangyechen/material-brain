/**
 * AI 服务模块 - 封装 OpenAI 兼容 API 调用
 */

// AI 分析结果类型
export interface MaterialAnalysis {
  title: string;
  summary: string;
  tags: string[];
  highlights: string[];
}

// 语义搜索结果类型
export interface SemanticSearchResult {
  id: string;
  reason: string;
}

// 预设的标签类型
const TAG_CATEGORIES = {
  type: ['案例', '数据', '观点', '方法论', '金句', '故事'],
  topic: ['职场', '成长', '情感', '商业', '科技', '生活'],
};

/**
 * 调用 OpenAI 兼容 API
 */
async function callAI(prompt: string, systemPrompt?: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  const apiBase = process.env.OPENAI_API_BASE || 'https://api.openai.com/v1';
  const model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';

  if (!apiKey) {
    throw new Error('OPENAI_API_KEY 环境变量未设置');
  }

  const messages: { role: string; content: string }[] = [];
  
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  
  messages.push({ role: 'user', content: prompt });

  const response = await fetch(`${apiBase}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 1000,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`AI API 调用失败: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}

/**
 * 解析 AI 返回的 JSON
 */
function parseJSON<T>(text: string): T | null {
  try {
    // 尝试直接解析
    return JSON.parse(text);
  } catch {
    // 尝试从 markdown 代码块中提取
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1].trim());
      } catch {
        return null;
      }
    }
    
    // 尝试匹配 JSON 对象
    const objMatch = text.match(/\{[\s\S]*\}/);
    if (objMatch) {
      try {
        return JSON.parse(objMatch[0]);
      } catch {
        return null;
      }
    }
    
    return null;
  }
}

/**
 * 分析素材内容 - 生成标题、摘要、标签、金句
 */
export async function analyzeMaterial(content: string): Promise<MaterialAnalysis> {
  const systemPrompt = `你是一个专业的内容分析助手，专门帮助内容创作者整理和分类素材。
你需要分析用户提供的内容，提取关键信息。
请始终返回有效的 JSON 格式，不要包含其他内容。`;

  const prompt = `请分析以下内容，返回 JSON 格式：

内容：
${content}

请返回：
{
  "title": "简洁的标题（10字以内，概括核心主题）",
  "summary": "内容摘要（100字以内，提炼核心观点）",
  "tags": ["标签1", "标签2", "标签3"],
  "highlights": ["金句或关键观点1", "金句或关键观点2"]
}

标签请从以下类别中选择（可以选多个，3-5个为宜）：
- 内容类型：${TAG_CATEGORIES.type.join('、')}
- 主题领域：${TAG_CATEGORIES.topic.join('、')}
- 或者根据内容创建更精准的自定义标签

注意事项：
1. title 要简洁有力，让人一眼看懂内容主题
2. summary 要提炼核心价值，便于快速回忆
3. tags 要精准，便于后续检索
4. highlights 提取原文中的金句或关键观点（保持原文表述）`;

  try {
    const response = await callAI(prompt, systemPrompt);
    const result = parseJSON<MaterialAnalysis>(response);
    
    if (!result) {
      throw new Error('AI 返回格式解析失败');
    }
    
    // 验证和清理结果
    return {
      title: result.title?.slice(0, 20) || '未命名素材',
      summary: result.summary?.slice(0, 200) || '',
      tags: Array.isArray(result.tags) ? result.tags.slice(0, 5) : [],
      highlights: Array.isArray(result.highlights) ? result.highlights.slice(0, 5) : [],
    };
  } catch (error) {
    console.error('AI 分析失败:', error);
    // 返回基础分析结果
    return {
      title: content.slice(0, 20).replace(/\n/g, ' ') + '...',
      summary: content.slice(0, 100).replace(/\n/g, ' '),
      tags: [],
      highlights: [],
    };
  }
}

/**
 * 语义搜索 - 根据用户查询找到相关素材
 */
export async function semanticSearch(
  query: string, 
  materials: { id: string; title: string; summary: string; tags: string[] }[]
): Promise<SemanticSearchResult[]> {
  if (materials.length === 0) {
    return [];
  }

  const systemPrompt = `你是一个智能搜索助手，帮助用户从素材库中找到最相关的内容。
你需要理解用户的搜索意图，并从素材列表中找出最匹配的内容。
请始终返回有效的 JSON 格式。`;

  const materialList = materials.map((m, idx) => 
    `[${idx}] ID: ${m.id}\n标题: ${m.title}\n摘要: ${m.summary}\n标签: ${m.tags.join(', ')}`
  ).join('\n\n');

  const prompt = `用户想要查找：${query}

素材库中的内容列表：
${materialList}

请返回最相关的素材ID列表（最多5个），按相关度排序，并简要说明匹配原因。
返回 JSON 格式：
{
  "results": [
    {"id": "素材ID", "reason": "匹配原因（简短说明为什么这个素材符合用户需求）"}
  ]
}

注意：
1. 理解用户的真实意图，不只是关键词匹配
2. 考虑内容类型是否符合（如用户找案例就推荐案例类素材）
3. 如果没有相关素材，返回空数组`;

  try {
    const response = await callAI(prompt, systemPrompt);
    const result = parseJSON<{ results: SemanticSearchResult[] }>(response);
    
    if (!result || !Array.isArray(result.results)) {
      return [];
    }
    
    // 验证 ID 是否存在于素材列表中
    const validIds = new Set(materials.map(m => m.id));
    return result.results
      .filter(r => validIds.has(r.id))
      .slice(0, 5);
  } catch (error) {
    console.error('语义搜索失败:', error);
    return [];
  }
}

/**
 * 检查 AI 服务是否可用
 */
export function isAIEnabled(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

/**
 * 获取 AI 配置信息（用于调试）
 */
export function getAIConfig() {
  return {
    enabled: isAIEnabled(),
    model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
    apiBase: process.env.OPENAI_API_BASE || 'https://api.openai.com/v1',
  };
}
