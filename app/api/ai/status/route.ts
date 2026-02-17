import { NextResponse } from 'next/server';
import { getAIConfig } from '@/lib/ai';

// GET - 获取 AI 配置状态
export async function GET() {
  const config = getAIConfig();
  
  return NextResponse.json({
    ...config,
    message: config.enabled 
      ? 'AI 服务已配置' 
      : 'AI 服务未配置，请设置 OPENAI_API_KEY 环境变量',
  });
}
