'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// 预设主题色
export const themeColors = [
  { name: '海洋蓝', primary: '#3B82F6', light: '#EFF6FF', dark: '#1E40AF' },
  { name: '翠绿', primary: '#10B981', light: '#ECFDF5', dark: '#065F46' },
  { name: '紫罗兰', primary: '#8B5CF6', light: '#F5F3FF', dark: '#5B21B6' },
  { name: '玫瑰红', primary: '#F43F5E', light: '#FFF1F2', dark: '#BE123C' },
  { name: '琥珀橙', primary: '#F59E0B', light: '#FFFBEB', dark: '#B45309' },
  { name: '靛青', primary: '#06B6D4', light: '#ECFEFF', dark: '#0E7490' },
  { name: '粉紫', primary: '#EC4899', light: '#FDF2F8', dark: '#BE185D' },
  { name: '石墨灰', primary: '#6B7280', light: '#F9FAFB', dark: '#374151' },
];

export type ThemeMode = 'light' | 'dark';
export type ThemeColor = typeof themeColors[number];

interface ThemeContextType {
  mode: ThemeMode;
  themeColor: ThemeColor;
  toggleMode: () => void;
  setThemeColor: (color: ThemeColor) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');
  const [themeColor, setThemeColor] = useState<ThemeColor>(themeColors[0]);
  const [mounted, setMounted] = useState(false);

  // 从 localStorage 加载设置
  useEffect(() => {
    setMounted(true);
    const savedMode = localStorage.getItem('theme-mode') as ThemeMode;
    const savedColorName = localStorage.getItem('theme-color');
    
    if (savedMode) {
      setMode(savedMode);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setMode('dark');
    }
    
    if (savedColorName) {
      const color = themeColors.find(c => c.name === savedColorName);
      if (color) setThemeColor(color);
    }
  }, []);

  // 应用主题到 document
  useEffect(() => {
    if (!mounted) return;
    
    const root = document.documentElement;
    
    // 设置明暗模式
    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    // 设置 CSS 变量
    root.style.setProperty('--color-primary', themeColor.primary);
    root.style.setProperty('--color-primary-light', themeColor.light);
    root.style.setProperty('--color-primary-dark', themeColor.dark);
    
    // 保存到 localStorage
    localStorage.setItem('theme-mode', mode);
    localStorage.setItem('theme-color', themeColor.name);
  }, [mode, themeColor, mounted]);

  const toggleMode = () => {
    setMode(prev => prev === 'light' ? 'dark' : 'light');
  };

  // 避免闪烁
  if (!mounted) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ mode, themeColor, toggleMode, setThemeColor }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
