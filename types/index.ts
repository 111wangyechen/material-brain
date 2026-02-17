export interface Material {
  id: string;
  title: string;
  content: string;
  summary: string;
  sourceUrl?: string;
  tags: string[];
  highlights: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  category: 'type' | 'topic' | 'custom';
  color: string;
  createdAt: string;
}

export interface MaterialInput {
  title?: string;
  content: string;
  sourceUrl?: string;
  tags?: string[];
  highlights?: string[];
  summary?: string;
}

export interface SearchResult {
  id: string;
  reason: string;
}

export interface AIAnalysisResult {
  title: string;
  summary: string;
  tags: string[];
  highlights: string[];
}
