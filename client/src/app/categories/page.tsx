'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import Skeleton from '@/components/ui/Skeleton';
import * as categoryService from '@/services/categoryService';
import { Category } from '@/types';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchCategories = async () => {
      setLoading(true);
      try {
        const response = await categoryService.getCategories();
        if (isMounted && response.data.success) {
          setCategories(response.data.data.categories || []);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 py-16">
        <div className="container mx-auto px-4 text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl lg:text-5xl font-bold text-white mb-4">
            Explore Categories
          </motion.h1>
          <p className="text-primary-200 text-lg">Find articles on topics that interest you</p>
        </div>
      </section>

      {/* Grid */}
      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} variant="image" className="h-56 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, i) => (
              <motion.div key={cat._id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <a href={`/categories/${cat.slug}`} className="group block relative h-56 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
                  <Image src={cat.image || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643'} alt={cat.name} fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10 group-hover:from-black/90 transition-all" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-xl font-bold text-white mb-1">{cat.name}</h3>
                    <p className="text-white/70 text-sm line-clamp-2 mb-2">{cat.description}</p>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/20 text-white backdrop-blur-sm">
                      {cat.blogCount} articles
                    </span>
                  </div>
                </a>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6">
            <p className="text-[var(--text-secondary)]">No categories found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
