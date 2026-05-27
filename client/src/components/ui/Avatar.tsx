'use client';

import React from 'react';
import Image from 'next/image';

interface AvatarProps {
  src?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  online?: boolean;
  className?: string;
}

const sizeMap = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
};

const imageSizeMap = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 56,
  xl: 80,
};

const onlineSizeMap = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-4 h-4',
};

function getInitials(name?: string): string {
  if (!name || !name.trim()) return '??';
  return name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function Avatar({ src, name, size = 'md', online, className = '' }: AvatarProps) {
  return (
    <div className={`relative inline-flex flex-shrink-0 ${className}`}>
      {src ? (
        <Image
          src={src}
          alt={name || 'Avatar'}
          width={imageSizeMap[size]}
          height={imageSizeMap[size]}
          unoptimized={src.includes('api.dicebear.com') || src.includes('.svg') || src.startsWith('data:')}
          className={`${sizeMap[size]} rounded-full object-cover ring-2 ring-white dark:ring-secondary-800`}
        />
      ) : (
        <div
          className={`
            ${sizeMap[size]} rounded-full
            flex items-center justify-center
            bg-gradient-to-br from-primary-500 to-primary-600
            text-white font-semibold
            ring-2 ring-white dark:ring-secondary-800
          `}
        >
          {getInitials(name)}
        </div>
      )}
      {online !== undefined && (
        <span
          className={`
            absolute bottom-0 right-0
            ${onlineSizeMap[size]}
            rounded-full border-2 border-white dark:border-secondary-800
            ${online ? 'bg-emerald-500' : 'bg-secondary-400'}
          `}
        />
      )}
    </div>
  );
}
