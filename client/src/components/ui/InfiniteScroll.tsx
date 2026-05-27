'use client';

import React from 'react';
import { ImSpinner8 } from 'react-icons/im';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';

interface InfiniteScrollProps {
  children: React.ReactNode;
  loading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  className?: string;
}

export default function InfiniteScroll({
  children,
  loading,
  hasMore,
  onLoadMore,
  className = '',
}: InfiniteScrollProps) {
  const { lastElementRef } = useInfiniteScroll({ loading, hasMore, onLoadMore });

  return (
    <div className={className}>
      {children}
      <div ref={lastElementRef} className="flex justify-center py-8">
        {loading && (
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <ImSpinner8 className="w-5 h-5 animate-spin text-primary-500" />
            <span className="text-sm">Loading more...</span>
          </div>
        )}
      </div>
    </div>
  );
}
