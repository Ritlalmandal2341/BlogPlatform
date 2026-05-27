'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { HiSearch, HiSortDescending } from 'react-icons/hi';
import BlogCard from '@/components/blog/BlogCard';
import Skeleton from '@/components/ui/Skeleton';
import Pagination from '@/components/ui/Pagination';
import { useDebounce } from '@/hooks/useDebounce';
import * as blogService from '@/services/blogService';
import * as categoryService from '@/services/categoryService';
import { Blog, Category } from '@/types';

export default function BlogListingPage() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState<'latest' | 'popular' | 'trending'>('latest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingBlogs, setLoadingBlogs] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Fetch categories on mount
  useEffect(() => {
    let isMounted = true;
    const fetchCategories = async () => {
      setLoadingCategories(true);
      try {
        const response = await categoryService.getCategories();
        if (isMounted && response.data.success) {
          setCategories(response.data.data.categories || []);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        if (isMounted) setLoadingCategories(false);
      }
    };
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  // Reset page to 1 when search or category or sort changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentPage(1);
  }, [category, sort, debouncedSearch]);

  // Fetch blogs based on active filters
  useEffect(() => {
    let isMounted = true;
    const fetchBlogs = async () => {
      setLoadingBlogs(true);
      try {
        let response;
        if (debouncedSearch) {
          response = await blogService.searchBlogs(debouncedSearch);
        } else {
          response = await blogService.getBlogs({
            page: currentPage,
            category: category !== 'all' ? category : undefined,
            sort,
            limit: 9,
          });
        }

        if (isMounted && response.data.success) {
          let fetchedBlogs = response.data.data.blogs || [];
          const pag = response.data.data.pagination;

          // Search endpoint doesn't support category filtering in database directly,
          // so we filter by category client-side when both are active.
          if (debouncedSearch && category !== 'all') {
            fetchedBlogs = fetchedBlogs.filter(
              (b: Blog) => b.category?.slug === category
            );
            const filteredTotal = fetchedBlogs.length;
            const limit = 9;
            setTotalPages(Math.ceil(filteredTotal / limit) || 1);
            setTotalItems(filteredTotal);
            fetchedBlogs = fetchedBlogs.slice((currentPage - 1) * limit, currentPage * limit);
          } else if (pag) {
            setTotalPages(pag.pages || 1);
            setTotalItems(pag.total || fetchedBlogs.length);
          } else {
            setTotalPages(1);
            setTotalItems(fetchedBlogs.length);
          }

          setBlogs(fetchedBlogs);
        }
      } catch (error) {
        console.error('Error fetching blogs:', error);
      } finally {
        if (isMounted) setLoadingBlogs(false);
      }
    };

    fetchBlogs();
    return () => {
      isMounted = false;
    };
  }, [currentPage, category, sort, debouncedSearch]);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 py-16">
        <div className="container mx-auto px-4 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="text-4xl lg:text-5xl font-bold text-white mb-4"
          >
            Explore Articles
          </motion.h1>
          <p className="text-primary-200 text-lg max-w-xl mx-auto">
            Discover insightful articles from our community of expert writers
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-10">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8 p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
          <div className="relative flex-1">
            <HiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
            <input 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              placeholder="Search articles..." 
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all" 
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-1 max-w-full items-center">
            <button 
              onClick={() => setCategory('all')} 
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${category === 'all' ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/25' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)]'}`}
            >
              All
            </button>
            {loadingCategories ? (
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="w-20 h-9 animate-pulse bg-secondary-200 dark:bg-secondary-700 rounded-full" />
              ))
            ) : (
              categories.map((cat) => (
                <button 
                  key={cat.slug} 
                  onClick={() => setCategory(cat.slug)} 
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${category === cat.slug ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/25' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)]'}`}
                >
                  {cat.name}
                </button>
              ))
            )}
          </div>

          <div className="relative">
            <HiSortDescending className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
            <select 
              value={sort} 
              onChange={(e) => setSort(e.target.value as typeof sort)} 
              className="pl-10 pr-8 py-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500/50 appearance-none cursor-pointer"
            >
              <option value="latest">Latest</option>
              <option value="popular">Popular</option>
              <option value="trending">Trending</option>
            </select>
          </div>
        </div>

        {/* Results Info */}
        {!loadingBlogs && (
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            {totalItems} article{totalItems !== 1 ? 's' : ''} found
          </p>
        )}

        {loadingBlogs ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} variant="blogCard" />
            ))}
          </div>
        ) : blogs.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((blog, i) => (
                <BlogCard key={blog._id} blog={blog} index={i} />
              ))}
            </div>
            
            <div className="mt-12 flex justify-center">
              <Pagination 
                currentPage={currentPage} 
                totalPages={totalPages} 
                onPageChange={(page) => setCurrentPage(page)} 
              />
            </div>
          </>
        ) : (
          <div className="text-center py-20">
            <HiSearch className="w-16 h-16 text-[var(--text-secondary)] mx-auto mb-4 opacity-30" />
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No articles found</h3>
            <p className="text-[var(--text-secondary)]">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}
