'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Sun, Moon, Laptop } from 'lucide-react';

export function ThemeToggle() {
  const [theme, setTheme] = useState<'system' | 'light' | 'dark'>('system');

  const applyTheme = useCallback((t: 'system' | 'light' | 'dark') => {
    const root = document.documentElement;
    if (t === 'dark') {
      root.classList.add('dark');
    } else if (t === 'light') {
      root.classList.remove('dark');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('theme') as 'system' | 'light' | 'dark' | null;
    const initial = saved || 'system';
    setTheme(initial);
    applyTheme(initial);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      const current = (localStorage.getItem('theme') as 'system' | 'light' | 'dark' | null) || 'system';
      if (current === 'system') {
        applyTheme('system');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [applyTheme]);

  const handleSelect = (nextTheme: 'system' | 'light' | 'dark') => {
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    applyTheme(nextTheme);
  };

  return (
    <div
      role="group"
      aria-label="Theme selection"
      className="inline-flex items-center gap-1 p-1 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs"
    >
      <button
        type="button"
        onClick={() => handleSelect('light')}
        aria-pressed={theme === 'light'}
        className={`flex items-center gap-1 px-2 py-1 rounded transition-colors ${
          theme === 'light'
            ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 font-semibold'
            : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50'
        }`}
      >
        <Sun className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Light</span>
      </button>

      <button
        type="button"
        onClick={() => handleSelect('dark')}
        aria-pressed={theme === 'dark'}
        className={`flex items-center gap-1 px-2 py-1 rounded transition-colors ${
          theme === 'dark'
            ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 font-semibold'
            : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50'
        }`}
      >
        <Moon className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Dark</span>
      </button>

      <button
        type="button"
        onClick={() => handleSelect('system')}
        aria-pressed={theme === 'system'}
        className={`flex items-center gap-1 px-2 py-1 rounded transition-colors ${
          theme === 'system'
            ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 font-semibold'
            : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50'
        }`}
      >
        <Laptop className="w-3.5 h-3.5" aria-hidden="true" />
        <span>System</span>
      </button>
    </div>
  );
}
