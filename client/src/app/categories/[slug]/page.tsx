'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'motion/react';
import { HiArrowLeft } from 'react-icons/hi';
import BlogCard from '@/components/blog/BlogCard';
import Skeleton from '@/components/ui/Skeleton';
import * as categoryService from '@/services/categoryService';
import { Category, Blog } from '@/types';

export default function CategoryDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [category, setCategory] = useState<Category | null>(null);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchCategoryDetails = async () => {
      setLoading(true);
      try {
        const response = await categoryService.getCategoryBySlug(slug);
        if (isMounted && response.data.success) {
          setCategory(response.data.data.category);
          setBlogs(response.data.data.blogs || []);
        }
      } catch (error) {
        console.error('Error fetching category details:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchCategoryDetails();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <section className="bg-gradient-to-r from-primary-600 to-primary-800 py-16 animate-pulse">
          <div className="container mx-auto px-4 space-y-4">
            <Skeleton className="w-24 h-4 bg-primary-400 rounded" />
            <Skeleton className="w-1/3 h-8 bg-primary-400 rounded" />
            <Skeleton className="w-1/2 h-5 bg-primary-400 rounded" />
          </div>
        </section>
        <div className="container mx-auto px-4 py-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} variant="blogCard" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-4">Category Not Found</h1>
          <Link href="/categories" className="text-primary-600 hover:underline">Browse categories</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 py-16">
        <div className="container mx-auto px-4">
          <Link href="/categories" className="inline-flex items-center gap-1 text-primary-200 hover:text-white mb-4 transition-colors">
            <HiArrowLeft className="w-4 h-4" /> All Categories
          </Link>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-bold text-white mb-2">{category.name}</motion.h1>
          <p className="text-primary-200 text-lg">{category.description}</p>
          <p className="mt-2 text-primary-300 text-sm">{blogs.length} article{blogs.length !== 1 ? 's' : ''}</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-10">
        {blogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog, i) => (
              <BlogCard key={blog._id} blog={blog} index={i} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 max-w-2xl mx-auto">
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No articles yet</h3>
            <p className="text-[var(--text-secondary)]">Be the first to write about {category.name}!</p>
          </div>
        )}
      </div>
    </div>
  );
}
