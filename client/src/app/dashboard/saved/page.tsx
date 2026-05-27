'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { HiBookmark, HiArrowLeft } from 'react-icons/hi';
import Button from '@/components/ui/Button';
import BlogCard from '@/components/blog/BlogCard';
import Skeleton from '@/components/ui/Skeleton';
import Pagination from '@/components/ui/Pagination';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import * as userService from '@/services/userService';
import { Blog } from '@/types';

export default function BookmarksPage() {
  useAuthGuard();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let isMounted = true;
    const fetchBookmarks = async () => {
      setLoading(true);
      try {
        const response = await userService.getBookmarks({ page: currentPage });
        if (isMounted && response.data.success) {
          setBlogs(response.data.data.blogs || []);
          const pag = response.data.data.pagination;
          if (pag) {
            setTotalPages(pag.pages || 1);
          }
        }
      } catch (error) {
        console.error('Error fetching bookmarks:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchBookmarks();
    return () => {
      isMounted = false;
    };
  }, [currentPage]);

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      <div className="container mx-auto px-4 py-10 max-w-6xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" icon={<HiArrowLeft className="w-4 h-4" />}>
              Dashboard
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Saved Articles</h1>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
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
          <div className="text-center py-20 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6">
            <HiBookmark className="w-16 h-16 text-[var(--text-secondary)] mx-auto mb-4 opacity-30" />
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No saved articles</h3>
            <p className="text-[var(--text-secondary)] mb-6">Articles you bookmark will appear here for quick access.</p>
            <Link href="/blog">
              <Button variant="primary">Explore Articles</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
