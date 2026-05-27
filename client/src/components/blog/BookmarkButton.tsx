'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { HiBookmark } from 'react-icons/hi';
import * as userService from '@/services/userService';
import { useAppSelector } from '@/store/hooks';
import { showToast } from '@/components/ui/Toast';

interface BookmarkButtonProps {
  blogId: string;
}

export default function BookmarkButton({ blogId }: BookmarkButtonProps) {
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    userService.checkBookmark(blogId)
      .then((res) => setSaved(res.data.data?.bookmarked || false))
      .catch(() => {});
  }, [blogId, isAuthenticated]);

  const handleToggle = async () => {
    if (!isAuthenticated || loading) return;
    setLoading(true);
    setSaved(!saved);
    try {
      await userService.toggleBookmark(blogId);
      showToast('success', saved ? 'Removed from bookmarks' : 'Saved to bookmarks');
    } catch {
      setSaved(saved);
      showToast('error', 'Failed to update bookmark');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={handleToggle}
      disabled={!isAuthenticated}
      className={`p-2.5 rounded-xl transition-all ${
        saved
          ? 'bg-accent-50 dark:bg-accent-900/20 text-accent-500'
          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
      } ${!isAuthenticated ? 'opacity-60 cursor-default' : 'cursor-pointer'}`}
    >
      <HiBookmark className="w-5 h-5" />
    </motion.button>
  );
}
