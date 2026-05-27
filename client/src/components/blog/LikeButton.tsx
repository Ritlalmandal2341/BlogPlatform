'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { HiHeart } from 'react-icons/hi';
import * as userService from '@/services/userService';
import { useAppSelector } from '@/store/hooks';

interface LikeButtonProps {
  targetId: string;
  targetType: 'blog' | 'comment';
  initialCount: number;
  size?: 'sm' | 'md';
}

export default function LikeButton({ targetId, targetType, initialCount, size = 'md' }: LikeButtonProps) {
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    userService.checkLike(targetId, targetType)
      .then((res) => setLiked(res.data.data?.liked || false))
      .catch(() => {});
  }, [targetId, targetType, isAuthenticated]);

  const handleToggle = async () => {
    if (!isAuthenticated || loading) return;
    setLoading(true);
    // Optimistic update
    setLiked(!liked);
    setCount((c) => (liked ? c - 1 : c + 1));
    try {
      await userService.toggleLike(targetId, targetType);
    } catch {
      // Revert on error
      setLiked(liked);
      setCount(initialCount);
    } finally {
      setLoading(false);
    }
  };

  const sizeClasses = size === 'sm'
    ? 'gap-1 text-xs px-2 py-1'
    : 'gap-2 px-4 py-2';

  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={handleToggle}
      disabled={!isAuthenticated}
      className={`flex items-center rounded-xl transition-all ${sizeClasses} ${
        liked
          ? 'bg-red-50 dark:bg-red-900/20 text-red-500'
          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
      } ${!isAuthenticated ? 'opacity-60 cursor-default' : 'cursor-pointer'}`}
    >
      <HiHeart className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5'} ${liked ? 'fill-current' : ''}`} />
      <span className={`font-medium ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>{count}</span>
    </motion.button>
  );
}
