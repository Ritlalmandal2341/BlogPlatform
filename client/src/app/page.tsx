'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { HiArrowRight, HiPencilAlt, HiFire, HiTrendingUp, HiBookOpen, HiMail } from 'react-icons/hi';
import BlogCard from '@/components/blog/BlogCard';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Skeleton from '@/components/ui/Skeleton';
import * as blogService from '@/services/blogService';
import * as categoryService from '@/services/categoryService';
import { Blog, Category } from '@/types';

export default function Home() {
  const [featured, setFeatured] = useState<Blog[]>([]);
  const [recent, setRecent] = useState<Blog[]>([]);
  const [trending, setTrending] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchHomeData = async () => {
      setLoading(true);
      try {
        const [featuredRes, recentRes, trendingRes, categoriesRes] = await Promise.all([
          blogService.getFeaturedBlogs(),
          blogService.getBlogs({ limit: 6 }),
          blogService.getTrendingBlogs(),
          categoryService.getCategories(),
        ]);

        if (isMounted) {
          if (featuredRes.data.success) setFeatured(featuredRes.data.data.blogs || []);
          if (recentRes.data.success) setRecent(recentRes.data.data.blogs || []);
          if (trendingRes.data.success) setTrending(trendingRes.data.data.blogs || []);
          if (categoriesRes.data.success) setCategories(categoriesRes.data.data.categories || []);
        }
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchHomeData();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen">
      {/* ── Hero Section ────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        {/* Animated background orbs */}
        <div className="absolute inset-0 gradient-mesh pointer-events-none" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-40 right-1/3 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }} />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-center max-w-4xl mx-auto"
          >
            <Badge variant="accent" size="md">🔥 Discover expert knowledge and stories</Badge>
            <h1 className="mt-6 text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight">
              <span className="text-gradient">Discover</span> Amazing
              <br />
              Stories & Ideas
            </h1>
            <p className="mt-6 text-xl text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
              A modern blogging platform where ideas come to life. Read insightful articles,
              share your knowledge, and connect with a community of passionate creators.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/blog">
                <Button variant="primary" size="lg" icon={<HiBookOpen className="w-5 h-5" />}>
                  Start Reading
                </Button>
              </Link>
              <Link href="/create">
                <Button variant="secondary" size="lg" icon={<HiPencilAlt className="w-5 h-5" />}>
                  Write a Post
                </Button>
              </Link>
            </div>
            {/* Floating stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mt-14 grid grid-cols-3 gap-6 max-w-lg mx-auto"
            >
              {[
                { label: 'Articles', value: '10K+' },
                { label: 'Writers', value: '2.5K+' },
                { label: 'Readers', value: '50K+' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl font-bold text-gradient">{stat.value}</p>
                  <p className="text-sm text-[var(--text-secondary)]">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Featured Posts ───────────────────────────────────────────────── */}
      <section className="py-16 bg-[var(--bg-secondary)]">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-[var(--text-primary)] flex items-center gap-2">
                <HiFire className="w-8 h-8 text-accent-500" /> Featured Posts
              </h2>
              <p className="mt-1 text-[var(--text-secondary)]">Hand-picked articles by our editors</p>
            </div>
            <Link href="/blog" className="hidden sm:flex items-center gap-1 text-primary-600 dark:text-primary-400 font-medium hover:gap-2 transition-all">
              View all <HiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              [1, 2, 3].map((i) => <Skeleton key={i} variant="blogCard" />)
            ) : featured.length > 0 ? (
              featured.slice(0, 3).map((blog, i) => (
                <BlogCard key={blog._id} blog={blog} variant="featured" index={i} />
              ))
            ) : (
              <div className="col-span-3 text-center py-10 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl">
                <p className="text-[var(--text-secondary)]">No featured articles available</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Latest + Trending ────────────────────────────────────────────── */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Latest Posts */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-[var(--text-primary)]">Latest Articles</h2>
                <Link href="/blog" className="text-primary-600 dark:text-primary-400 font-medium flex items-center gap-1 hover:gap-2 transition-all">
                  See all <HiArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {loading ? (
                  [1, 2, 3, 4].map((i) => <Skeleton key={i} variant="blogCard" />)
                ) : recent.length > 0 ? (
                  recent.map((blog, i) => (
                    <BlogCard key={blog._id} blog={blog} index={i} />
                  ))
                ) : (
                  <div className="col-span-2 text-center py-10 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl">
                    <p className="text-[var(--text-secondary)]">No articles published yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              {/* Trending */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
                <h3 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2 mb-4">
                  <HiTrendingUp className="w-5 h-5 text-primary-500" /> Trending Now
                </h3>
                <div className="space-y-4">
                  {loading ? (
                    [1, 2, 3, 4].map((i) => (
                      <div key={i} className="flex gap-3 items-center">
                        <div className="w-8 h-8 rounded bg-[var(--bg-secondary)] animate-pulse" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="w-full h-4" />
                          <Skeleton className="w-1/2 h-3" />
                        </div>
                      </div>
                    ))
                  ) : trending.length > 0 ? (
                    trending.slice(0, 5).map((blog, i) => (
                      <div key={blog._id} className="flex items-start gap-3 group">
                        <span className="text-2xl font-black text-primary-500/20 group-hover:text-primary-500/40 transition-colors w-8 flex-shrink-0">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <BlogCard blog={blog} variant="compact" index={i} />
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-[var(--text-secondary)] text-center py-4">No trending articles found</p>
                  )}
                </div>
              </div>

              {/* Categories */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
                <h3 className="text-lg font-bold text-[var(--text-primary)] mb-4">Categories</h3>
                <div className="flex flex-wrap gap-2">
                  {loading ? (
                    [1, 2, 3, 4, 5, 6].map((i) => (
                      <div key={i} className="w-20 h-8 bg-[var(--bg-secondary)] animate-pulse rounded-full" />
                    ))
                  ) : categories.length > 0 ? (
                    categories.slice(0, 8).map((cat) => (
                      <Link key={cat.slug} href={`/categories/${cat.slug}`}>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/20 dark:hover:text-primary-400 border border-[var(--border)] transition-all cursor-pointer">
                          {cat.name}
                          <span className="text-xs opacity-60">({cat.blogCount})</span>
                        </span>
                      </Link>
                    ))
                  ) : (
                    <p className="text-sm text-[var(--text-secondary)]">No categories found</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Newsletter CTA ──────────────────────────────────────────────── */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 p-10 lg:p-16 text-center"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
            <div className="relative z-10 max-w-xl mx-auto">
              <HiMail className="w-12 h-12 text-white/80 mx-auto mb-4" />
              <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                Stay in the Loop
              </h2>
              <p className="text-primary-100 mb-8">
                Get the best articles delivered straight to your inbox. No spam, just quality content.
              </p>
              <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-5 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 backdrop-blur-sm"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-colors shadow-lg"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
