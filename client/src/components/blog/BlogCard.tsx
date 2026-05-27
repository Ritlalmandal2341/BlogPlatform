'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'motion/react';
import { HiHeart, HiChat, HiEye, HiClock } from 'react-icons/hi';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import { Blog } from '@/types';
import { formatDate } from '@/utils/formatDate';

interface BlogCardProps {
  blog: Blog;
  variant?: 'default' | 'featured' | 'compact';
  index?: number;
}

export default function BlogCard({ blog, variant = 'default', index = 0 }: BlogCardProps) {
  if (variant === 'featured') {
    return (
      <motion.article
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        className="group relative rounded-2xl overflow-hidden bg-[var(--bg-card)] border border-[var(--border)] shadow-sm hover:shadow-xl transition-all duration-300"
      >
        <Link href={`/blog/${blog.slug}`} className="block">
          <div className="relative h-64 overflow-hidden">
            <Image
              src={blog.thumbnail || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643'}
              alt={blog.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute top-4 left-4">
              <Badge variant="primary" size="sm">{blog.category.name}</Badge>
            </div>
            <div className="absolute bottom-4 left-4 right-4">
              <h2 className="text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-primary-300 transition-colors">
                {blog.title}
              </h2>
              <div className="flex items-center gap-3 text-white/80 text-sm">
                <div className="flex items-center gap-1.5">
                  <Avatar src={blog.author.avatar} name={blog.author.name} size="xs" />
                  <span>{blog.author.name}</span>
                </div>
                <span>·</span>
                <span className="flex items-center gap-1"><HiClock className="w-3.5 h-3.5" />{blog.readTime} min</span>
              </div>
            </div>
          </div>
        </Link>
      </motion.article>
    );
  }

  if (variant === 'compact') {
    return (
      <motion.article
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: index * 0.08 }}
        className="group flex gap-4 p-3 rounded-xl hover:bg-[var(--bg-secondary)] transition-colors"
      >
        <Link href={`/blog/${blog.slug}`} className="relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden">
          <Image src={blog.thumbnail || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643'} alt={blog.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
        </Link>
        <div className="flex-1 min-w-0">
          <Link href={`/blog/${blog.slug}`}>
            <h3 className="font-semibold text-sm text-[var(--text-primary)] line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
              {blog.title}
            </h3>
          </Link>
          <div className="flex items-center gap-2 mt-1.5 text-xs text-[var(--text-secondary)]">
            <span>{blog.author.name}</span>
            <span>·</span>
            <span>{formatDate(blog.publishedAt)}</span>
          </div>
        </div>
      </motion.article>
    );
  }

  // Default variant
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group rounded-2xl overflow-hidden bg-[var(--bg-card)] border border-[var(--border)] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      <Link href={`/blog/${blog.slug}`} className="block relative h-52 overflow-hidden">
        <Image
          src={blog.thumbnail || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643'}
          alt={blog.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant="primary" size="sm">{blog.category.name}</Badge>
          {blog.isFeatured && <Badge variant="accent" size="sm">⭐ Featured</Badge>}
        </div>
      </Link>

      <div className="p-5">
        <Link href={`/blog/${blog.slug}`}>
          <h2 className="text-lg font-bold text-[var(--text-primary)] line-clamp-2 mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            {blog.title}
          </h2>
        </Link>
        <p className="text-sm text-[var(--text-secondary)] line-clamp-2 mb-4">
          {blog.description}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
          <Link href={`/profile/${blog.author.username}`} className="flex items-center gap-2 group/author">
            <Avatar src={blog.author.avatar} name={blog.author.name} size="xs" />
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)] group-hover/author:text-primary-600 transition-colors">{blog.author.name}</p>
              <p className="text-xs text-[var(--text-secondary)]">{formatDate(blog.publishedAt)}</p>
            </div>
          </Link>
          <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
            <span className="flex items-center gap-1"><HiHeart className="w-3.5 h-3.5" />{blog.likesCount}</span>
            <span className="flex items-center gap-1"><HiChat className="w-3.5 h-3.5" />{blog.commentsCount}</span>
            <span className="flex items-center gap-1"><HiEye className="w-3.5 h-3.5" />{blog.views >= 1000 ? `${(blog.views / 1000).toFixed(1)}k` : blog.views}</span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
