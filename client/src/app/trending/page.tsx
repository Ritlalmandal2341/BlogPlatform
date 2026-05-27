'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { HiFire, HiEye, HiClock } from 'react-icons/hi';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import Skeleton from '@/components/ui/Skeleton';
import * as blogService from '@/services/blogService';
import { formatDate } from '@/utils/formatDate';
import { Blog } from '@/types';

export default function TrendingPage() {
  const [trending, setTrending] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchTrending = async () => {
      setLoading(true);
      try {
        const response = await blogService.getTrendingBlogs();
        if (isMounted && response.data.success) {
          setTrending(response.data.data.blogs || []);
        }
      } catch (error) {
        console.error('Error fetching trending blogs:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchTrending();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 py-16">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <HiFire className="w-12 h-12 text-white mx-auto mb-4" />
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">Trending Now</h1>
            <p className="text-white/80 text-lg">The most popular articles our community is reading right now</p>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-10 max-w-4xl">
        <div className="space-y-6">
          {loading ? (
            [1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] animate-pulse">
                <Skeleton className="w-14 h-14 rounded-2xl flex-shrink-0" />
                <Skeleton className="w-40 h-32 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="flex gap-2">
                    <Skeleton className="w-16 h-5 rounded-full" />
                    <Skeleton className="w-20 h-5 rounded-full" />
                  </div>
                  <Skeleton className="w-3/4 h-6" />
                  <Skeleton className="w-full h-4" />
                </div>
              </div>
            ))
          ) : trending.length > 0 ? (
            trending.map((blog, i) => (
              <motion.article
                key={blog._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="group flex flex-col sm:flex-row gap-6 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
              >
                {/* Rank */}
                <div className="flex-shrink-0 flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 text-white font-black text-xl shadow-lg shadow-primary-500/25">
                  {String(i + 1).padStart(2, '0')}
                </div>

                {/* Thumbnail */}
                <a href={`/blog/${blog.slug}`} className="relative w-full sm:w-40 h-32 rounded-xl overflow-hidden flex-shrink-0">
                  <Image src={blog.thumbnail || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643'} alt={blog.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                </a>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="primary" size="sm">{blog.category?.name || 'General'}</Badge>
                    <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
                      <HiClock className="w-3.5 h-3.5" />{blog.readTime || 5} min
                    </span>
                  </div>
                  <a href={`/blog/${blog.slug}`}>
                    <h2 className="text-lg font-bold text-[var(--text-primary)] line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors mb-2">
                      {blog.title}
                    </h2>
                  </a>
                  <p className="text-sm text-[var(--text-secondary)] line-clamp-1 mb-3">{blog.description}</p>
                  <div className="flex items-center justify-between">
                    <a href={`/profile/${blog.author.username}`} className="flex items-center gap-2">
                      <Avatar src={blog.author.avatar} name={blog.author.name} size="xs" />
                      <span className="text-sm text-[var(--text-secondary)]">{blog.author.name}</span>
                      <span className="text-xs text-[var(--text-secondary)]">· {formatDate(blog.publishedAt || blog.createdAt)}</span>
                    </a>
                    <span className="flex items-center gap-1 text-sm font-semibold text-primary-600 dark:text-primary-400">
                      <HiEye className="w-4 h-4" />{blog.views >= 1000 ? `${(blog.views / 1000).toFixed(1)}k` : blog.views}
                    </span>
                  </div>
                </div>
              </motion.article>
            ))
          ) : (
            <div className="text-center py-16 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl">
              <HiFire className="w-12 h-12 text-[var(--text-secondary)] mx-auto mb-3 opacity-30" />
              <p className="text-[var(--text-secondary)]">No trending articles found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
