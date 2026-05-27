'use client';

import React from 'react';
import { motion } from 'motion/react';
import { HiSun, HiMoon } from 'react-icons/hi';
import { useTheme } from '@/hooks/useTheme';

interface ThemeToggleProps {
  className?: string;
}

export default function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={toggleTheme}
      className={`
        relative p-2.5 rounded-xl
        text-[var(--text-secondary)] hover:text-[var(--text-primary)]
        hover:bg-secondary-100 dark:hover:bg-secondary-800
        transition-colors duration-200
        ${className}
      `}
      aria-label="Toggle theme"
    >
      <motion.div
        key={theme}
        initial={{ rotate: -90, scale: 0 }}
        animate={{ rotate: 0, scale: 1 }}
        exit={{ rotate: 90, scale: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {theme === 'dark' ? (
          <HiSun className="w-5 h-5 text-amber-400" />
        ) : (
          <HiMoon className="w-5 h-5 text-primary-500" />
        )}
      </motion.div>
    </motion.button>
  );
}
