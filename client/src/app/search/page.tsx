'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { HiSearch } from 'react-icons/hi';
import BlogCard from '@/components/blog/BlogCard';
import Skeleton from '@/components/ui/Skeleton';
import * as blogService from '@/services/blogService';
import { Blog } from '@/types';

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';

  const [results, setResults] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([]);
      return;
    }
    let isMounted = true;
    const fetchSearch = async () => {
      setLoading(true);
      try {
        const response = await blogService.searchBlogs(query);
        if (isMounted && response.data.success) {
          setResults(response.data.data.blogs || []);
        }
      } catch (error) {
        console.error('Error searching blogs:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchSearch();
    return () => {
      isMounted = false;
    };
  }, [query]);

  return (
    <>
      <section className="bg-[var(--bg-secondary)] py-12 border-b border-[var(--border)]">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-6">Search Articles</h1>
          <form className="relative" action="/search">
            <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-[var(--text-secondary)]" />
            <input name="q" defaultValue={query} placeholder="Search for articles, topics, tags..."
              className="w-full pl-12 pr-6 py-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-lg text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 shadow-sm" />
          </form>
        </div>
      </section>

      <div className="container mx-auto px-4 py-10">
        {!loading && query && (
          <p className="text-[var(--text-secondary)] mb-6">
            {results.length} result{results.length !== 1 ? 's' : ''} for &ldquo;<strong className="text-[var(--text-primary)]">{query}</strong>&rdquo;
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} variant="blogCard" />
            ))}
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((blog, i) => (
              <BlogCard key={blog._id} blog={blog} index={i} />
            ))}
          </div>
        ) : query ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
            <HiSearch className="w-16 h-16 text-[var(--text-secondary)] mx-auto mb-4 opacity-30" />
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No results found</h3>
            <p className="text-[var(--text-secondary)]">Try different keywords or check your spelling</p>
          </motion.div>
        ) : (
          <div className="text-center py-20">
            <HiSearch className="w-16 h-16 text-[var(--text-secondary)] mx-auto mb-4 opacity-20" />
            <p className="text-[var(--text-secondary)]">Type something to search articles</p>
          </div>
        )}
      </div>
    </>
  );
}

export default function SearchPage() {
  return (
    <div className="min-h-screen">
      <Suspense fallback={
        <div className="text-center py-20">
          <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      }>
        <SearchContent />
      </Suspense>
    </div>
  );
}
