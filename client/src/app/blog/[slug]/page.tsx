'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'motion/react';
import { HiEye, HiClock, HiChat, HiArrowLeft, HiShare } from 'react-icons/hi';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import BlogCard from '@/components/blog/BlogCard';
import Skeleton from '@/components/ui/Skeleton';
import CommentSection from '@/components/blog/CommentSection';
import LikeButton from '@/components/blog/LikeButton';
import BookmarkButton from '@/components/blog/BookmarkButton';
import FollowButton from '@/components/blog/FollowButton';
import { useAppSelector } from '@/store/hooks';
import { formatDate } from '@/utils/formatDate';
import { showToast } from '@/components/ui/Toast';
import * as blogService from '@/services/blogService';
import { Blog } from '@/types';

export default function BlogPostPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const { user } = useAppSelector((s) => s.auth);

  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [relatedBlogs, setRelatedBlogs] = useState<Blog[]>([]);
  const [loadingRelated, setLoadingRelated] = useState(true);

  // Fetch blog detail on mount or slug change
  useEffect(() => {
    let isMounted = true;
    const fetchBlogDetail = async () => {
      setLoading(true);
      try {
        const response = await blogService.getBlogBySlug(slug);
        if (isMounted && response.data.success) {
          setBlog(response.data.data.blog);
        }
      } catch (error) {
        console.error('Error fetching blog detail:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchBlogDetail();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  // Fetch related blogs from the same category once the blog is loaded
  useEffect(() => {
    if (!blog) return;
    let isMounted = true;
    const fetchRelated = async () => {
      setLoadingRelated(true);
      try {
        const response = await blogService.getBlogs({
          category: blog.category.slug,
          limit: 4, // Fetch one extra in case the current blog is in it
        });
        if (isMounted && response.data.success) {
          const fetched = response.data.data.blogs || [];
          // Filter out current blog and take top 3
          const filtered = fetched.filter((b: Blog) => b._id !== blog._id).slice(0, 3);
          setRelatedBlogs(filtered);
        }
      } catch (error) {
        console.error('Error fetching related blogs:', error);
      } finally {
        if (isMounted) setLoadingRelated(false);
      }
    };
    fetchRelated();
    return () => {
      isMounted = false;
    };
  }, [blog]);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      showToast('success', 'Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen py-12">
        <div className="container mx-auto max-w-4xl px-4">
          <Skeleton variant="image" className="h-[40vh] rounded-2xl mb-8 animate-pulse" />
          <div className="flex gap-3 mb-4">
            <Skeleton className="w-20 h-6 rounded-full" />
            <Skeleton className="w-28 h-6 rounded-full" />
          </div>
          <Skeleton className="w-3/4 h-10 mb-6" />
          <div className="flex items-center gap-3 py-6 border-b border-[var(--border)] mb-8">
            <Skeleton variant="circle" />
            <div className="space-y-2">
              <Skeleton className="w-32 h-4" />
              <Skeleton className="w-24 h-3" />
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="w-full h-4" />
            <Skeleton className="w-5/6 h-4" />
            <Skeleton className="w-full h-4" />
            <Skeleton className="w-4/5 h-4" />
          </div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-4">Post Not Found</h1>
          <p className="text-[var(--text-secondary)] mb-6">The article you&apos;re looking for doesn&apos;t exist.</p>
          <Link href="/blog">
            <Button variant="primary">Browse Articles</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Back Button Overlay */}
      <div className="absolute top-20 left-4 z-10 md:left-8">
        <Button 
          variant="ghost" 
          size="sm" 
          icon={<HiArrowLeft className="w-4 h-4" />}
          onClick={() => router.back()}
        >
          Back
        </Button>
      </div>

      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] overflow-hidden">
        <Image 
          src={blog.thumbnail || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643'} 
          alt={blog.title} 
          fill 
          className="object-cover" 
          priority 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
        <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-12">
          <div className="container mx-auto max-w-4xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-3 mb-4">
                <Badge variant="primary" size="md">{blog.category?.name || 'General'}</Badge>
                <span className="text-white/70 text-sm flex items-center gap-1">
                  <HiClock className="w-4 h-4" />
                  {blog.readTime || 5} min read
                </span>
              </div>
              <h1 className="text-3xl lg:text-5xl font-bold text-white leading-tight">{blog.title}</h1>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="container mx-auto max-w-4xl px-4 py-10">
        {/* Author bar */}
        <div className="flex items-center justify-between py-6 border-b border-[var(--border)]">
          <Link href={`/profile/${blog.author.username}`} className="flex items-center gap-3 group">
            <Avatar src={blog.author.avatar} name={blog.author.name} size="md" />
            <div>
              <p className="font-semibold text-[var(--text-primary)] group-hover:text-primary-600 transition-colors">
                {blog.author.name}
              </p>
              <p className="text-sm text-[var(--text-secondary)]">{formatDate(blog.publishedAt || blog.createdAt)}</p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            {(user?._id === blog.author._id || user?.role === 'admin') && (
              <Link href={`/blog/${blog.slug}/edit`}>
                <Button variant="ghost" size="sm">
                  Edit Post
                </Button>
              </Link>
            )}
            <FollowButton userId={blog.author._id} />
          </div>
        </div>

        {/* Article Content */}
        <motion.article 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 0.2 }}
          className="py-10 prose prose-lg dark:prose-invert max-w-none
            prose-headings:text-[var(--text-primary)] prose-p:text-[var(--text-secondary)] prose-a:text-primary-600
            prose-strong:text-[var(--text-primary)] prose-code:text-primary-600 prose-blockquote:border-primary-500
            prose-pre:bg-secondary-900 prose-pre:text-secondary-100"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />

        {/* Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 py-6 border-t border-[var(--border)]">
            {blog.tags.map((tag) => (
              <Link key={tag} href={`/blog?tag=${tag}`}>
                <span className="px-3 py-1.5 rounded-full text-sm bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/20 dark:hover:text-primary-400 border border-[var(--border)] transition-all">
                  #{tag}
                </span>
              </Link>
            ))}
          </div>
        )}

        {/* Action bar */}
        <div className="flex items-center justify-between py-6 border-t border-b border-[var(--border)]">
          <div className="flex items-center gap-4">
            <LikeButton targetId={blog._id} targetType="blog" initialCount={blog.likesCount || 0} />
            
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-[var(--text-secondary)]">
              <HiChat className="w-5 h-5" />
              <span className="text-sm font-medium">{blog.commentsCount || 0} comments</span>
            </div>
            
            <span className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <HiEye className="w-5 h-5" />
              {(blog.views || 0).toLocaleString()} views
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <BookmarkButton blogId={blog._id} />
            <button 
              onClick={handleShare} 
              className="p-2.5 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-all"
              title="Share Article"
            >
              <HiShare className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Comments Section */}
        <CommentSection blogId={blog._id} />

        {/* Related Posts */}
        {!loadingRelated && relatedBlogs.length > 0 && (
          <section className="py-10 border-t border-[var(--border)]">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedBlogs.map((b, i) => (
                <BlogCard key={b._id} blog={b} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
