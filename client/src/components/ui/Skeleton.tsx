'use client';

import React from 'react';

interface SkeletonProps {
  variant?: 'text' | 'circle' | 'card' | 'image' | 'blogCard';
  width?: string;
  height?: string;
  className?: string;
}

function SkeletonBase({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`animate-pulse bg-secondary-200 dark:bg-secondary-700 rounded-xl ${className}`}
      style={style}
    />
  );
}

export default function Skeleton({ variant = 'text', width, height, className = '' }: SkeletonProps) {
  const style = { width, height };

  switch (variant) {
    case 'circle':
      return <SkeletonBase className={`rounded-full w-12 h-12 ${className}`} />;

    case 'image':
      return <SkeletonBase className={`w-full h-48 ${className}`} />;

    case 'card':
      return (
        <div className={`p-6 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] ${className}`}>
          <SkeletonBase className="w-full h-48 mb-4" />
          <SkeletonBase className="w-3/4 h-5 mb-3" />
          <SkeletonBase className="w-full h-3 mb-2" />
          <SkeletonBase className="w-5/6 h-3 mb-4" />
          <div className="flex items-center gap-3">
            <SkeletonBase className="w-8 h-8 rounded-full" />
            <SkeletonBase className="w-24 h-3" />
          </div>
        </div>
      );

    case 'blogCard':
      return (
        <div className={`rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden ${className}`}>
          <SkeletonBase className="w-full h-52 rounded-none" />
          <div className="p-5">
            <div className="flex gap-2 mb-3">
              <SkeletonBase className="w-16 h-5 rounded-full" />
              <SkeletonBase className="w-20 h-5 rounded-full" />
            </div>
            <SkeletonBase className="w-4/5 h-6 mb-2" />
            <SkeletonBase className="w-full h-3 mb-1.5" />
            <SkeletonBase className="w-3/4 h-3 mb-4" />
            <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
              <div className="flex items-center gap-2">
                <SkeletonBase className="w-8 h-8 rounded-full" />
                <SkeletonBase className="w-20 h-3" />
              </div>
              <SkeletonBase className="w-16 h-3" />
            </div>
          </div>
        </div>
      );

    default:
      return <SkeletonBase className={`h-4 ${className}`} style={style} />;
  }
}
