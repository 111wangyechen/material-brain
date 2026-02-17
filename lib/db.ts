import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'material-brain.db');
const db = new Database(dbPath);

// 创建素材表
db.exec(`
  CREATE TABLE IF NOT EXISTS materials (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    summary TEXT,
    source_url TEXT,
    tags TEXT, -- JSON 数组字符串
    highlights TEXT, -- JSON 数组字符串
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`);

// 创建标签表
db.exec(`
  CREATE TABLE IF NOT EXISTS tags (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    color TEXT NOT NULL,
    created_at TEXT NOT NULL
  )
`);

// 创建素材标签关联表
db.exec(`
  CREATE TABLE IF NOT EXISTS material_tags (
    material_id TEXT NOT NULL,
    tag_id TEXT NOT NULL,
    PRIMARY KEY (material_id, tag_id),
    FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
  )
`);

// 创建全文搜索索引
db.exec(`
  CREATE VIRTUAL TABLE IF NOT EXISTS materials_fts USING fts5(
    id,
    title,
    content,
    summary,
    tags,
    content='materials',
    content_rowid='rowid'
  )
`);

// 创建触发器同步全文搜索
db.exec(`
  CREATE TRIGGER IF NOT EXISTS materials_ai AFTER INSERT ON materials BEGIN
    INSERT INTO materials_fts(rowid, id, title, content, summary, tags)
    VALUES (new.rowid, new.id, new.title, new.content, new.summary, new.tags);
  END;

  CREATE TRIGGER IF NOT EXISTS materials_ad AFTER DELETE ON materials BEGIN
    DELETE FROM materials_fts WHERE rowid = old.rowid;
  END;

  CREATE TRIGGER IF NOT EXISTS materials_au AFTER UPDATE ON materials BEGIN
    DELETE FROM materials_fts WHERE rowid = old.rowid;
    INSERT INTO materials_fts(rowid, id, title, content, summary, tags)
    VALUES (new.rowid, new.id, new.title, new.content, new.summary, new.tags);
  END;
`);

// 初始化预设标签
const initTags = [
  { name: '案例', category: 'type', color: '#3B82F6' },
  { name: '数据', category: 'type', color: '#10B981' },
  { name: '观点', category: 'type', color: '#F59E0B' },
  { name: '方法论', category: 'type', color: '#8B5CF6' },
  { name: '金句', category: 'type', color: '#EC4899' },
  { name: '故事', category: 'type', color: '#14B8A6' },
  { name: '职场', category: 'topic', color: '#6366F1' },
  { name: '成长', category: 'topic', color: '#84CC16' },
  { name: '情感', category: 'topic', color: '#F43F5E' },
  { name: '商业', category: 'topic', color: '#0EA5E9' },
  { name: '科技', category: 'topic', color: '#64748B' },
  { name: '生活', category: 'topic', color: '#F97316' },
];

const insertTag = db.prepare(`
  INSERT OR IGNORE INTO tags (id, name, category, color, created_at)
  VALUES (?, ?, ?, ?, ?)
`);

const { v4: uuidv4 } = require('uuid');
initTags.forEach(tag => {
  insertTag.run(uuidv4(), tag.name, tag.category, tag.color, new Date().toISOString());
});

export default db;
