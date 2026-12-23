'use client';

import React, { useEffect, useCallback, useSyncExternalStore } from 'react';
import { Sun, Moon, Laptop } from 'lucide-react';

type ThemeMode = 'system' | 'light' | 'dark';

function subscribeTheme(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('theme-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('theme-change', callback);
  };
}

function getThemeSnapshot(): ThemeMode {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark' || saved === 'system') {
    return saved;
  }
  return 'system';
}

function getServerSnapshot(): ThemeMode {
  return 'system';
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerSnapshot);

  const applyTheme = useCallback((t: ThemeMode) => {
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
    applyTheme(theme);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (getThemeSnapshot() === 'system') {
        applyTheme('system');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme, applyTheme]);

  const handleSelect = (nextTheme: ThemeMode) => {
    localStorage.setItem('theme', nextTheme);
    applyTheme(nextTheme);
    window.dispatchEvent(new Event('theme-change'));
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
