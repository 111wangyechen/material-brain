'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Material, Tag } from '@/types';
import { useTheme, themeColors, ThemeColor } from '@/contexts/ThemeContext';

// 排序选项
type SortOption = 'newest' | 'oldest' | 'title-asc' | 'title-desc';
const sortOptions = [
  { value: 'newest', label: '最新创建' },
  { value: 'oldest', label: '最早创建' },
  { value: 'title-asc', label: '标题 A-Z' },
  { value: 'title-desc', label: '标题 Z-A' },
];

// Toast 通知组件
function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error' | 'info'; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';

  return (
    <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-2xl shadow-2xl text-white z-[100] animate-slide-up ${bgColor}`}>
      <div className="flex items-center gap-3">
        {type === 'success' && (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        )}
        {type === 'error' && (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        )}
        {type === 'info' && (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )}
        <span className="font-medium">{message}</span>
      </div>
    </div>
  );
}

// 确认对话框组件
function ConfirmDialog({ title, message, onConfirm, onCancel, confirmText = '确认', danger = false }: {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  danger?: boolean;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] animate-fade-in">
      <div className="bg-[var(--card-bg)] rounded-2xl p-8 max-w-md w-full mx-4 animate-scale-up shadow-2xl">
        <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">{title}</h3>
        <p className="text-[var(--text-secondary)] mb-8">{message}</p>
        <div className="flex justify-end gap-4">
          <button
            onClick={onCancel}
            className="px-6 py-2.5 border border-[var(--border-color)] rounded-xl hover:bg-[var(--bg-tertiary)] transition-all font-medium"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className={`px-6 py-2.5 rounded-xl transition-all font-medium ${
              danger ? 'bg-red-500 text-white hover:bg-red-600' : 'btn-primary'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// 设置面板组件
function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { mode, themeColor, toggleMode, setThemeColor } = useTheme();

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] animate-fade-in">
      <div className="settings-panel p-8 max-w-lg w-full mx-4 animate-scale-up">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-bold text-[var(--text-primary)]">设置</h3>
          <button onClick={onClose} className="p-2 hover:bg-[var(--bg-tertiary)] rounded-xl transition-all">
            <svg className="w-6 h-6 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 深色模式切换 */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-semibold text-[var(--text-primary)] mb-1">深色模式</h4>
              <p className="text-sm text-[var(--text-secondary)]">切换明亮/暗黑主题</p>
            </div>
            <button
              onClick={toggleMode}
              className={`toggle-switch ${mode === 'dark' ? 'active' : ''}`}
            />
          </div>
        </div>

        {/* 主题色选择 */}
        <div className="mb-8">
          <h4 className="font-semibold text-[var(--text-primary)] mb-4">主题色</h4>
          <div className="grid grid-cols-4 gap-4">
            {themeColors.map((color) => (
              <button
                key={color.name}
                onClick={() => setThemeColor(color)}
                className={`theme-color-dot ${themeColor.name === color.name ? 'active' : ''}`}
                style={{ backgroundColor: color.primary }}
                title={color.name}
              />
            ))}
          </div>
          <p className="text-sm text-[var(--text-tertiary)] mt-3">当前：{themeColor.name}</p>
        </div>

        {/* 快捷键说明 */}
        <div>
          <h4 className="font-semibold text-[var(--text-primary)] mb-4">快捷键</h4>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">新建素材</span>
              <div className="flex gap-1">
                <span className="kbd">Ctrl</span>
                <span className="kbd">N</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">搜索素材</span>
              <div className="flex gap-1">
                <span className="kbd">Ctrl</span>
                <span className="kbd">K</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">全选/取消全选</span>
              <div className="flex gap-1">
                <span className="kbd">Ctrl</span>
                <span className="kbd">A</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">删除选中</span>
              <div className="flex gap-1">
                <span className="kbd">Delete</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">取消选择/关闭</span>
              <div className="flex gap-1">
                <span className="kbd">Esc</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 批量操作栏组件
function BatchActionBar({ selectedCount, onDelete, onTag, onClear }: {
  selectedCount: number;
  onDelete: () => void;
  onTag: () => void;
  onClear: () => void;
}) {
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 batch-action-bar px-8 py-4 flex items-center gap-6 animate-slide-up z-50">
      <span className="font-medium">已选择 {selectedCount} 项</span>
      <div className="h-6 w-px bg-white/30" />
      <button onClick={onTag} className="flex items-center gap-2 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-all">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
        批量打标签
      </button>
      <button onClick={onDelete} className="flex items-center gap-2 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-all">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        删除
      </button>
      <button onClick={onClear} className="flex items-center gap-2 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-all">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
        取消
      </button>
    </div>
  );
}

// 批量打标签模态框
function BatchTagModal({ onClose, onConfirm, tags }: {
  onClose: () => void;
  onConfirm: (tagNames: string[]) => void;
  tags: Tag[];
}) {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const toggleTag = (tagName: string) => {
    setSelectedTags(prev => 
      prev.includes(tagName) ? prev.filter(t => t !== tagName) : [...prev, tagName]
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] animate-fade-in">
      <div className="bg-[var(--card-bg)] rounded-2xl p-8 max-w-lg w-full mx-4 animate-scale-up shadow-2xl">
        <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6">批量添加标签</h3>
        <div className="flex flex-wrap gap-3 mb-8">
          {tags.map((tag) => (
            <button
              key={tag.id}
              onClick={() => toggleTag(tag.name)}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                selectedTags.includes(tag.name)
                  ? 'text-white shadow-lg'
                  : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
              }`}
              style={{
                backgroundColor: selectedTags.includes(tag.name) ? tag.color : undefined,
              }}
            >
              {tag.name}
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-4">
          <button onClick={onClose} className="px-6 py-2.5 border border-[var(--border-color)] rounded-xl hover:bg-[var(--bg-tertiary)] transition-all font-medium">
            取消
          </button>
          <button
            onClick={() => onConfirm(selectedTags)}
            disabled={selectedTags.length === 0}
            className="px-6 py-2.5 btn-primary rounded-xl font-medium disabled:opacity-50"
          >
            确认添加
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { mode, themeColor } = useTheme();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailSidebar, setShowDetailSidebar] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [showSortMenu, setShowSortMenu] = useState(false);
  
  // 批量选择
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isSelecting, setIsSelecting] = useState(false);
  const [showBatchTagModal, setShowBatchTagModal] = useState(false);
  const [showBatchDeleteConfirm, setShowBatchDeleteConfirm] = useState(false);

  // AI 语义搜索
  const [isAISearching, setIsAISearching] = useState(false);
  const [matchReasons, setMatchReasons] = useState<Map<string, string>>(new Map());
  const [aiSearchMode, setAISearchMode] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
  };

  // 获取所有标签
  const fetchTags = async () => {
    try {
      const res = await fetch('/api/tags');
      const data = await res.json();
      setTags(data);
    } catch (error) {
      console.error('Error fetching tags:', error);
    }
  };

  // 获取素材列表
  const fetchMaterials = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (selectedTag) params.append('tag', selectedTag);
      if (searchQuery) params.append('q', searchQuery);

      const res = await fetch(`/api/materials?${params.toString()}`);
      const data = await res.json();
      setMaterials(data);
    } catch (error) {
      console.error('Error fetching materials:', error);
      showToast('加载素材失败', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
    fetchMaterials();
  }, [selectedTag]);

  // 搜索延迟
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!aiSearchMode) {
        fetchMaterials();
        setMatchReasons(new Map()); // 清除匹配原因
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchQuery, aiSearchMode]);

  // AI 语义搜索
  const handleAISearch = async () => {
    if (!searchQuery.trim()) {
      showToast('请输入搜索内容', 'info');
      return;
    }

    setIsAISearching(true);
    setAISearchMode(true);

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.aiEnabled === false) {
          showToast('AI 服务未配置，请设置 OPENAI_API_KEY', 'error');
        } else {
          showToast(data.error || 'AI 搜索失败', 'error');
        }
        setAISearchMode(false);
        return;
      }

      if (data.results && data.results.length > 0) {
        setMaterials(data.results);
        // 保存匹配原因
        const reasons = new Map<string, string>();
        data.results.forEach((r: { id: string; matchReason?: string }) => {
          if (r.matchReason) {
            reasons.set(r.id, r.matchReason);
          }
        });
        setMatchReasons(reasons);
        showToast(`找到 ${data.results.length} 条相关素材`, 'success');
      } else {
        setMaterials([]);
        setMatchReasons(new Map());
        showToast('未找到相关素材', 'info');
      }
    } catch (error) {
      console.error('AI search error:', error);
      showToast('AI 搜索出错', 'error');
      setAISearchMode(false);
    } finally {
      setIsAISearching(false);
    }
  };

  // 清除搜索
  const clearSearch = () => {
    setSearchQuery('');
    setAISearchMode(false);
    setMatchReasons(new Map());
    fetchMaterials();
  };

  // 排序素材
  const sortedMaterials = [...materials].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'title-asc':
        return a.title.localeCompare(b.title, 'zh-CN');
      case 'title-desc':
        return b.title.localeCompare(a.title, 'zh-CN');
      default:
        return 0;
    }
  });

  // 快捷键处理
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+N 新建
      if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        setShowAddModal(true);
      }
      // Ctrl+K 搜索
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      // Ctrl+A 全选
      if (e.ctrlKey && e.key === 'a' && !showAddModal && !showDetailSidebar) {
        e.preventDefault();
        if (selectedIds.size === materials.length) {
          setSelectedIds(new Set());
          setIsSelecting(false);
        } else {
          setSelectedIds(new Set(materials.map(m => m.id)));
          setIsSelecting(true);
        }
      }
      // Delete 删除选中
      if (e.key === 'Delete' && selectedIds.size > 0) {
        e.preventDefault();
        setShowBatchDeleteConfirm(true);
      }
      // Esc 取消
      if (e.key === 'Escape') {
        if (showAddModal) setShowAddModal(false);
        else if (showDetailSidebar) setShowDetailSidebar(false);
        else if (showSettings) setShowSettings(false);
        else if (selectedIds.size > 0) {
          setSelectedIds(new Set());
          setIsSelecting(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showAddModal, showDetailSidebar, showSettings, selectedIds, materials]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMaterials();
  };

  const handleAddMaterial = async (materialData: { title?: string; content: string; sourceUrl?: string; tags: string[]; highlights: string[] }) => {
    try {
      const res = await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(materialData),
      });

      if (res.ok) {
        setShowAddModal(false);
        fetchMaterials();
        showToast('素材添加成功', 'success');
      } else {
        showToast('添加失败', 'error');
      }
    } catch (error) {
      console.error('Error adding material:', error);
      showToast('添加失败', 'error');
    }
  };

  const handleMaterialClick = (material: Material) => {
    if (isSelecting) {
      toggleSelect(material.id);
    } else {
      setSelectedMaterial(material);
      setShowDetailSidebar(true);
    }
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
    if (newSelected.size === 0) {
      setIsSelecting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;

    try {
      const res = await fetch(`/api/materials/${deleteTargetId}`, { method: 'DELETE' });

      if (res.ok) {
        setShowDeleteConfirm(false);
        setShowDetailSidebar(false);
        setDeleteTargetId(null);
        fetchMaterials();
        showToast('素材已删除', 'success');
      } else {
        showToast('删除失败', 'error');
      }
    } catch (error) {
      console.error('Error deleting material:', error);
      showToast('删除失败', 'error');
    }
  };

  // 批量删除
  const handleBatchDelete = async () => {
    try {
      const promises = Array.from(selectedIds).map(id =>
        fetch(`/api/materials/${id}`, { method: 'DELETE' })
      );
      await Promise.all(promises);
      setSelectedIds(new Set());
      setIsSelecting(false);
      setShowBatchDeleteConfirm(false);
      fetchMaterials();
      showToast(`已删除 ${selectedIds.size} 条素材`, 'success');
    } catch (error) {
      showToast('批量删除失败', 'error');
    }
  };

  // 批量打标签
  const handleBatchTag = async (tagNames: string[]) => {
    try {
      const promises = Array.from(selectedIds).map(async (id) => {
        const material = materials.find(m => m.id === id);
        if (!material) return;
        const newTags = [...new Set([...material.tags, ...tagNames])];
        return fetch(`/api/materials/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...material, tags: newTags }),
        });
      });
      await Promise.all(promises);
      setSelectedIds(new Set());
      setIsSelecting(false);
      setShowBatchTagModal(false);
      fetchMaterials();
      showToast(`已为 ${selectedIds.size} 条素材添加标签`, 'success');
    } catch (error) {
      showToast('批量打标签失败', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      {/* 顶部导航 */}
      <header className="bg-[var(--bg-primary)] border-b border-[var(--border-color)] sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-6">
          <div className="flex items-center justify-between gap-8">
            {/* Logo */}
            <div className="flex items-center gap-4 flex-shrink-0">
              <div 
                className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
                style={{ backgroundColor: themeColor.primary }}
              >
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div className="hidden md:block">
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">创作素材脑</h1>
                <p className="text-sm text-[var(--text-tertiary)]">收藏即整理，写稿即召回</p>
              </div>
            </div>

            {/* 搜索框 */}
            <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
              <div className="relative group flex gap-2">
                <div className="relative flex-1">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={aiSearchMode ? "AI 语义搜索中..." : "搜索素材... (例如: 找一个职场沟通的案例)"}
                    className="w-full px-6 py-3.5 pl-14 pr-12 bg-[var(--bg-tertiary)] border-2 border-transparent rounded-2xl focus:bg-[var(--bg-primary)] focus:border-[var(--color-primary)] outline-none transition-all text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
                  />
                  <svg className="w-6 h-6 text-[var(--text-tertiary)] absolute left-5 top-1/2 -translate-y-1/2 group-focus-within:text-[var(--color-primary)] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={clearSearch}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors p-1"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
                {/* AI 搜索按钮 */}
                <button
                  type="button"
                  onClick={handleAISearch}
                  disabled={isAISearching || !searchQuery.trim()}
                  className={`px-4 py-3.5 rounded-2xl font-medium transition-all flex items-center gap-2 whitespace-nowrap disabled:opacity-50 ${
                    aiSearchMode 
                      ? 'text-white shadow-lg' 
                      : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
                  }`}
                  style={{ backgroundColor: aiSearchMode ? themeColor.primary : undefined }}
                  title="AI 语义搜索"
                >
                  {isAISearching ? (
                    <div className="w-5 h-5 border-2 border-current/30 border-t-current rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  )}
                  <span className="hidden sm:inline">AI 搜索</span>
                </button>
              </div>
              {/* AI 搜索模式提示 */}
              {aiSearchMode && (
                <div className="mt-2 flex items-center gap-2 text-sm text-[var(--color-primary)]">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>当前为 AI 语义搜索结果，点击清除按钮返回全部素材</span>
                </div>
              )}
            </form>

            {/* 操作按钮 */}
            <div className="flex items-center gap-3 flex-shrink-0">
              {/* 设置按钮 */}
              <button
                onClick={() => setShowSettings(true)}
                className="p-3 rounded-xl hover:bg-[var(--bg-tertiary)] transition-all"
                title="设置"
              >
                <svg className="w-6 h-6 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>

              {/* 添加按钮 */}
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-6 py-3 btn-primary rounded-2xl font-medium shadow-lg"
                style={{ backgroundColor: themeColor.primary }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="hidden sm:inline">添加素材</span>
              </button>
            </div>
          </div>

          {/* 标签筛选栏 */}
          <div className="mt-8 flex items-center gap-4 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setSelectedTag(null)}
              className={`px-5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                selectedTag === null
                  ? 'text-white shadow-lg'
                  : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
              }`}
              style={{ backgroundColor: selectedTag === null ? themeColor.primary : undefined }}
            >
              全部
            </button>
            {tags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => setSelectedTag(selectedTag === tag.name ? null : tag.name)}
                className={`px-5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  selectedTag === tag.name
                    ? 'text-white shadow-lg'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
                }`}
                style={{ backgroundColor: selectedTag === tag.name ? tag.color : undefined }}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
        {/* 工具栏 */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <p className="text-[var(--text-secondary)]">
              共 <span className="font-semibold text-[var(--text-primary)]">{materials.length}</span> 条素材
            </p>
            {!isSelecting && materials.length > 0 && (
              <button
                onClick={() => setIsSelecting(true)}
                className="text-sm text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
              >
                批量操作
              </button>
            )}
          </div>

          {/* 排序 */}
          <div className="relative">
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              className="flex items-center gap-2 px-4 py-2 bg-[var(--bg-tertiary)] rounded-xl hover:bg-[var(--bg-secondary)] transition-all text-sm text-[var(--text-secondary)]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
              </svg>
              {sortOptions.find(o => o.value === sortBy)?.label}
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {showSortMenu && (
              <>
                <div className="fixed inset-0" onClick={() => setShowSortMenu(false)} />
                <div className="absolute right-0 mt-2 dropdown-menu py-2 min-w-[160px] animate-slide-down z-50">
                  {sortOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setSortBy(option.value as SortOption);
                        setShowSortMenu(false);
                      }}
                      className={`dropdown-item w-full text-left text-sm ${
                        sortBy === option.value ? 'text-[var(--color-primary)] font-medium' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-[var(--card-bg)] rounded-2xl p-8 border border-[var(--border-color)]">
                <div className="space-y-4">
                  <div className="h-7 skeleton-shimmer rounded-lg w-3/4"></div>
                  <div className="space-y-3">
                    <div className="h-5 skeleton-shimmer rounded-lg"></div>
                    <div className="h-5 skeleton-shimmer rounded-lg w-5/6"></div>
                    <div className="h-5 skeleton-shimmer rounded-lg w-4/6"></div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <div className="h-8 w-20 skeleton-shimmer rounded-xl"></div>
                    <div className="h-8 w-20 skeleton-shimmer rounded-xl"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : materials.length === 0 ? (
          <div className="text-center py-24">
            <div 
              className="w-28 h-28 mx-auto mb-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${themeColor.primary}15` }}
            >
              <svg className="w-14 h-14" style={{ color: `${themeColor.primary}60` }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-3">还没有素材</h3>
            <p className="text-[var(--text-secondary)] mb-8 text-lg">点击上方「添加素材」按钮开始收集吧</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-3 px-8 py-4 btn-primary rounded-2xl font-medium text-lg shadow-xl"
              style={{ backgroundColor: themeColor.primary }}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              添加第一条素材
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {sortedMaterials.map((material, index) => (
              <MaterialCard
                key={material.id}
                material={material}
                onClick={() => handleMaterialClick(material)}
                isSelecting={isSelecting}
                isSelected={selectedIds.has(material.id)}
                onToggleSelect={() => toggleSelect(material.id)}
                themeColor={themeColor}
                index={index}
                matchReason={matchReasons.get(material.id)}
              />
            ))}
          </div>
        )}
      </main>

      {/* 批量操作栏 */}
      {selectedIds.size > 0 && (
        <BatchActionBar
          selectedCount={selectedIds.size}
          onDelete={() => setShowBatchDeleteConfirm(true)}
          onTag={() => setShowBatchTagModal(true)}
          onClear={() => {
            setSelectedIds(new Set());
            setIsSelecting(false);
          }}
        />
      )}

      {/* Toast 通知 */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* 确认删除对话框 */}
      {showDeleteConfirm && (
        <ConfirmDialog
          title="确认删除"
          message="确定要删除这条素材吗？此操作无法撤销。"
          onConfirm={handleDeleteConfirm}
          onCancel={() => { setShowDeleteConfirm(false); setDeleteTargetId(null); }}
          confirmText="确认删除"
          danger
        />
      )}

      {/* 批量删除确认 */}
      {showBatchDeleteConfirm && (
        <ConfirmDialog
          title="确认批量删除"
          message={`确定要删除选中的 ${selectedIds.size} 条素材吗？此操作无法撤销。`}
          onConfirm={handleBatchDelete}
          onCancel={() => setShowBatchDeleteConfirm(false)}
          confirmText="确认删除"
          danger
        />
      )}

      {/* 批量打标签 */}
      {showBatchTagModal && (
        <BatchTagModal
          onClose={() => setShowBatchTagModal(false)}
          onConfirm={handleBatchTag}
          tags={tags}
        />
      )}

      {/* 设置面板 */}
      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}

      {/* 添加素材模态框 */}
      {showAddModal && (
        <AddMaterialModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddMaterial}
          tags={tags}
          themeColor={themeColor}
        />
      )}

      {/* 素材详情侧边栏 */}
      {showDetailSidebar && selectedMaterial && (
        <MaterialDetailSidebar
          material={selectedMaterial}
          onClose={() => setShowDetailSidebar(false)}
          onUpdate={fetchMaterials}
          tags={tags}
          onDeleteRequest={(id: string) => { setDeleteTargetId(id); setShowDeleteConfirm(true); }}
          themeColor={themeColor}
        />
      )}
    </div>
  );
}

// 素材卡片组件
function MaterialCard({ material, onClick, isSelecting, isSelected, onToggleSelect, themeColor, index, matchReason }: {
  material: Material;
  onClick: () => void;
  isSelecting: boolean;
  isSelected: boolean;
  onToggleSelect: () => void;
  themeColor: ThemeColor;
  index: number;
  matchReason?: string;
}) {
  return (
    <div
      onClick={onClick}
      className={`group bg-[var(--card-bg)] rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border-2 hover:-translate-y-1 ${
        isSelected ? 'border-[var(--color-primary)] card-selected' : 'border-transparent hover:border-[var(--border-color)]'
      }`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* AI 匹配原因 */}
      {matchReason && (
        <div className="mb-4 p-3 bg-[var(--color-primary-light)] dark:bg-[var(--color-primary)]/10 rounded-xl">
          <div className="flex items-start gap-2">
            <svg className="w-4 h-4 text-[var(--color-primary)] mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <p className="text-sm text-[var(--color-primary)]">{matchReason}</p>
          </div>
        </div>
      )}
      <div className="flex items-start justify-between gap-4 mb-4">
        <h3 className="font-bold text-lg text-[var(--text-primary)] line-clamp-2 group-hover:text-[var(--color-primary)] transition-colors flex-1">
          {material.title}
        </h3>
        {isSelecting && (
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(e) => { e.stopPropagation(); onToggleSelect(); }}
            className="checkbox-custom flex-shrink-0 mt-1"
            onClick={(e) => e.stopPropagation()}
          />
        )}
      </div>
      <p className="text-[var(--text-secondary)] mb-6 line-clamp-3 leading-relaxed">
        {material.summary || material.content.slice(0, 150)}
      </p>
      {material.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {material.tags.slice(0, 3).map((tag, idx) => (
            <span
              key={idx}
              className="px-3 py-1.5 bg-[var(--bg-tertiary)] text-[var(--text-secondary)] text-xs rounded-lg font-medium"
            >
              {tag}
            </span>
          ))}
          {material.tags.length > 3 && (
            <span className="px-3 py-1.5 bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] text-xs rounded-lg">
              +{material.tags.length - 3}
            </span>
          )}
        </div>
      )}
      <div className="flex items-center justify-between pt-4 border-t border-[var(--border-color)]">
        <p className="text-xs text-[var(--text-tertiary)]">
          {new Date(material.createdAt).toLocaleDateString('zh-CN')}
        </p>
        <svg className="w-5 h-5 text-[var(--text-tertiary)] group-hover:text-[var(--color-primary)] group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </div>
  );
}

// 添加素材模态框
function AddMaterialModal({ onClose, onAdd, tags, themeColor }: {
  onClose: () => void;
  onAdd: (data: { title?: string; content: string; sourceUrl?: string; tags: string[]; highlights: string[] }) => void;
  tags: Tag[];
  themeColor: ThemeColor;
}) {
  const [mode, setMode] = useState<'text' | 'url'>('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [url, setUrl] = useState('');
  const [isScraping, setIsScraping] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleScrape = async () => {
    if (!url) return;
    setIsScraping(true);
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (res.ok) {
        setTitle(data.title);
        setContent(data.content);
        setMode('text');
      } else {
        alert('抓取失败: ' + data.error);
      }
    } catch {
      alert('抓取失败');
    } finally {
      setIsScraping(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return;
    setIsSaving(true);
    await onAdd({
      title: title || undefined,
      content,
      sourceUrl: url || undefined,
      tags: [],
      highlights: [],
    });
    setIsSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-[var(--card-bg)] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-auto shadow-2xl animate-scale-up">
        <div className="p-8 border-b border-[var(--border-color)]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">添加素材</h2>
            <button onClick={onClose} className="p-2 hover:bg-[var(--bg-tertiary)] rounded-xl transition-all">
              <svg className="w-6 h-6 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setMode('text')}
              className={`flex-1 py-3 px-6 rounded-xl font-medium transition-all ${
                mode === 'text' ? 'text-white shadow-lg' : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
              }`}
              style={{ backgroundColor: mode === 'text' ? themeColor.primary : undefined }}
            >
              粘贴文本
            </button>
            <button
              onClick={() => setMode('url')}
              className={`flex-1 py-3 px-6 rounded-xl font-medium transition-all ${
                mode === 'url' ? 'text-white shadow-lg' : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
              }`}
              style={{ backgroundColor: mode === 'url' ? themeColor.primary : undefined }}
            >
              输入 URL
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8">
          {mode === 'url' ? (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-3">网页链接</label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-5 py-3.5 border-2 border-[var(--border-color)] rounded-xl focus:outline-none focus:border-[var(--color-primary)] transition-all bg-[var(--bg-primary)] text-[var(--text-primary)]"
                />
              </div>
              <button
                type="button"
                onClick={handleScrape}
                disabled={isScraping || !url}
                className="w-full py-3.5 btn-primary rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ backgroundColor: themeColor.primary }}
              >
                {isScraping ? (
                  <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>抓取中...</>
                ) : (
                  <>抓取内容</>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-3">标题（可选）</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="输入标题..."
                  className="w-full px-5 py-3.5 border-2 border-[var(--border-color)] rounded-xl focus:outline-none focus:border-[var(--color-primary)] transition-all bg-[var(--bg-primary)] text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-3">内容 *</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={10}
                  placeholder="粘贴或输入内容..."
                  className="w-full px-5 py-4 border-2 border-[var(--border-color)] rounded-xl focus:outline-none focus:border-[var(--color-primary)] resize-none transition-all bg-[var(--bg-primary)] text-[var(--text-primary)] custom-scrollbar"
                  required
                />
                <p className="text-xs text-[var(--text-tertiary)] mt-2">{content.length} 字符</p>
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-end gap-4">
            <button type="button" onClick={onClose} disabled={isSaving} className="px-6 py-3 border-2 border-[var(--border-color)] rounded-xl hover:bg-[var(--bg-tertiary)] transition-all font-medium disabled:opacity-50">
              取消
            </button>
            <button
              type="submit"
              disabled={!content || isSaving}
              className="px-8 py-3 btn-primary rounded-xl font-medium disabled:opacity-50 flex items-center gap-2"
              style={{ backgroundColor: themeColor.primary }}
            >
              {isSaving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  AI 分析中...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  保存并 AI 分析
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 素材详情侧边栏
function MaterialDetailSidebar({ material, onClose, onUpdate, tags, onDeleteRequest, themeColor }: {
  material: Material;
  onClose: () => void;
  onUpdate: () => void;
  tags: Tag[];
  onDeleteRequest: (id: string) => void;
  themeColor: ThemeColor;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editedMaterial, setEditedMaterial] = useState(material);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const res = await fetch(`/api/materials/${material.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editedMaterial),
      });
      if (res.ok) {
        onUpdate();
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Error updating material:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleTag = (tagName: string) => {
    const currentTags = editedMaterial.tags;
    if (currentTags.includes(tagName)) {
      setEditedMaterial({ ...editedMaterial, tags: currentTags.filter((t) => t !== tagName) });
    } else {
      setEditedMaterial({ ...editedMaterial, tags: [...currentTags, tagName] });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in">
      <div className="flex-1 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="w-full max-w-2xl bg-[var(--card-bg)] h-full overflow-auto shadow-2xl animate-slide-in-right custom-scrollbar">
        <div className="p-8 border-b border-[var(--border-color)] sticky top-0 bg-[var(--card-bg)] z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">素材详情</h2>
            <button onClick={onClose} className="p-2 hover:bg-[var(--bg-tertiary)] rounded-xl transition-all">
              <svg className="w-6 h-6 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* 标题 */}
          <div>
            {isEditing ? (
              <input
                type="text"
                value={editedMaterial.title}
                onChange={(e) => setEditedMaterial({ ...editedMaterial, title: e.target.value })}
                className="w-full text-2xl font-bold border-b-2 border-[var(--border-color)] focus:border-[var(--color-primary)] outline-none pb-3 transition-colors bg-transparent text-[var(--text-primary)]"
                placeholder="输入标题"
              />
            ) : (
              <h3 className="text-2xl font-bold text-[var(--text-primary)]">{material.title}</h3>
            )}
          </div>

          {/* 标签 */}
          <div>
            <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4">标签</h4>
            <div className="flex flex-wrap gap-3">
              {tags.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => isEditing && toggleTag(tag.name)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    editedMaterial.tags.includes(tag.name)
                      ? 'text-white shadow-md'
                      : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
                  } ${!isEditing && 'cursor-default'}`}
                  style={{ backgroundColor: editedMaterial.tags.includes(tag.name) ? tag.color : undefined }}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>

          {/* 摘要 */}
          {material.summary && (
            <div>
              <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-[var(--color-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                AI 摘要
              </h4>
              <p className="text-[var(--text-secondary)] bg-[var(--color-primary-light)] dark:bg-[var(--color-primary)]/10 p-4 rounded-xl leading-relaxed">
                {material.summary}
              </p>
            </div>
          )}

          {/* 金句/关键观点 */}
          {material.highlights && material.highlights.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
                金句/关键观点
              </h4>
              <ul className="space-y-3">
                {material.highlights.map((highlight, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-[var(--text-secondary)] bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl">
                    <span className="text-amber-500 font-bold">“</span>
                    <span className="leading-relaxed">{highlight}</span>
                    <span className="text-amber-500 font-bold">”</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 正文 */}
          <div>
            <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4">正文</h4>
            <div className="text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed bg-[var(--bg-tertiary)] p-6 rounded-xl max-h-96 overflow-y-auto custom-scrollbar">
              {material.content}
            </div>
          </div>

          {/* 来源链接 */}
          {material.sourceUrl && (
            <div>
              <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">来源</h4>
              <a href={material.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] hover:underline break-all inline-flex items-center gap-2">
                {material.sourceUrl}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          )}

          {/* 元信息 */}
          <div className="text-sm text-[var(--text-tertiary)] pt-6 border-t border-[var(--border-color)]">
            <p>创建于: {new Date(material.createdAt).toLocaleString('zh-CN')}</p>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="p-8 border-t border-[var(--border-color)] sticky bottom-0 bg-[var(--card-bg)]">
          <div className="flex gap-4">
            {isEditing ? (
              <>
                <button onClick={() => { setEditedMaterial(material); setIsEditing(false); }} disabled={isSaving} className="flex-1 px-6 py-3 border-2 border-[var(--border-color)] rounded-xl hover:bg-[var(--bg-tertiary)] transition-all font-medium disabled:opacity-50">
                  取消
                </button>
                <button onClick={handleSave} disabled={isSaving} className="flex-1 px-6 py-3 btn-primary rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-2" style={{ backgroundColor: themeColor.primary }}>
                  {isSaving ? <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>保存中...</> : '保存'}
                </button>
              </>
            ) : (
              <>
                <button onClick={() => setIsEditing(true)} className="flex-1 px-6 py-3 border-2 border-[var(--border-color)] rounded-xl hover:bg-[var(--bg-tertiary)] transition-all font-medium flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  编辑
                </button>
                <button onClick={() => onDeleteRequest(material.id)} className="flex-1 px-6 py-3 border-2 border-red-300 text-red-500 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-all font-medium flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  删除
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
