'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { HiDocumentText, HiEye, HiHeart, HiUsers, HiPencilAlt, HiExternalLink } from 'react-icons/hi';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Skeleton from '@/components/ui/Skeleton';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useAppSelector } from '@/store/hooks';
import { formatDate } from '@/utils/formatDate';
import * as blogService from '@/services/blogService';
import { Blog } from '@/types';

export default function DashboardPage() {
  useAuthGuard();
  const { user } = useAppSelector((s) => s.auth);

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?._id) return;
    let isMounted = true;
    const fetchUserBlogs = async () => {
      setLoading(true);
      try {
        const response = await blogService.getUserBlogs(user._id);
        if (isMounted && response.data.success) {
          setBlogs(response.data.data.blogs || []);
        }
      } catch (error) {
        console.error('Error fetching user blogs:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchUserBlogs();
    return () => {
      isMounted = false;
    };
  }, [user?._id]);

  if (!user) return null;

  const totalViews = blogs.reduce((s, b) => s + (b.views || 0), 0);
  const totalLikes = blogs.reduce((s, b) => s + (b.likesCount || 0), 0);

  const formatStatValue = (val: number) => {
    if (val < 1000) return val.toString();
    return `${(val / 1000).toFixed(1)}k`;
  };

  const stats = [
    { 
      icon: HiDocumentText, 
      label: 'Total Posts', 
      value: blogs.length, 
      color: 'from-primary-500 to-primary-600', 
      shadow: 'shadow-primary-500/25' 
    },
    { 
      icon: HiEye, 
      label: 'Total Views', 
      value: formatStatValue(totalViews), 
      color: 'from-emerald-500 to-emerald-600', 
      shadow: 'shadow-emerald-500/25' 
    },
    { 
      icon: HiHeart, 
      label: 'Total Likes', 
      value: formatStatValue(totalLikes), 
      color: 'from-red-500 to-red-600', 
      shadow: 'shadow-red-500/25' 
    },
    { 
      icon: HiUsers, 
      label: 'Followers', 
      value: user.followers?.length || 0, 
      color: 'from-accent-500 to-accent-600', 
      shadow: 'shadow-accent-500/25' 
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      <div className="container mx-auto px-4 py-10">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Avatar src={user.avatar} name={user.name} size="lg" />
              <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Welcome back, {(user.name || user.username || '').split(' ')[0]}! 👋</h1>
                <p className="text-[var(--text-secondary)]">Here&apos;s what&apos;s happening with your blog</p>
              </div>
            </div>
            <Link href="/create">
              <Button variant="primary" icon={<HiPencilAlt className="w-4 h-4" />}>Write New Post</Button>
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {stats.map((stat, i) => (
            <motion.div 
              key={stat.label} 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: i * 0.1 }}
              className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg ${stat.shadow}`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-2xl font-bold text-[var(--text-primary)]">{stat.value}</p>
              <p className="text-sm text-[var(--text-secondary)]">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Recent Posts */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Recent Posts</h2>
          </div>
          
          {loading ? (
            <div className="p-5 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4 items-center">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="w-2/3 h-4" />
                    <Skeleton className="w-1/4 h-3" />
                  </div>
                  <Skeleton className="w-12 h-6" />
                </div>
              ))}
            </div>
          ) : blogs.length > 0 ? (
            <div className="divide-y divide-[var(--border)]">
              {blogs.map((blog) => (
                <div key={blog._id} className="flex items-center gap-4 p-5 hover:bg-[var(--bg-secondary)] transition-colors">
                  <div className="flex-1 min-w-0">
                    <Link href={`/blog/${blog.slug}`} className="font-medium text-[var(--text-primary)] hover:text-primary-600 transition-colors line-clamp-1">
                      {blog.title}
                    </Link>
                    <p className="text-sm text-[var(--text-secondary)] mt-0.5">{formatDate(blog.publishedAt || blog.createdAt)}</p>
                  </div>
                  <Badge variant={blog.status === 'published' ? 'success' : 'warning'} size="sm">
                    {blog.status}
                  </Badge>
                  <div className="hidden sm:flex items-center gap-4 text-sm text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1">
                      <HiEye className="w-4 h-4" />
                      {(blog.views || 0).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <HiHeart className="w-4 h-4" />
                      {blog.likesCount || 0}
                    </span>
                  </div>
                  <Link href={`/blog/${blog.slug}`} className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all">
                    <HiExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 p-5">
              <HiDocumentText className="w-16 h-16 text-[var(--text-secondary)] mx-auto mb-4 opacity-30" />
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No posts yet</h3>
              <p className="text-[var(--text-secondary)] mb-6">Create your first article and share it with the world!</p>
              <Link href="/create">
                <Button variant="primary">Write Your First Post</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
