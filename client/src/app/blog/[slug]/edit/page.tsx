'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion } from 'motion/react';
import { HiX, HiTag, HiArrowLeft } from 'react-icons/hi';
import Button from '@/components/ui/Button';
import FileUpload from '@/components/ui/FileUpload';
import Skeleton from '@/components/ui/Skeleton';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useAppSelector } from '@/store/hooks';
import { showToast } from '@/components/ui/Toast';
import * as blogService from '@/services/blogService';
import * as categoryService from '@/services/categoryService';
import { Category, Blog } from '@/types';

import dynamic from 'next/dynamic';
import 'react-quill/dist/quill.snow.css';

const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
  loading: () => (
    <div className="h-40 bg-[var(--bg-secondary)] rounded-xl animate-pulse flex items-center justify-center text-[var(--text-secondary)]">
      Loading editor...
    </div>
  ),
});

export default function EditPostPage() {
  useAuthGuard();
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  const { user } = useAppSelector((s) => s.auth);

  const [blog, setBlog] = useState<Blog | null>(null);
  const [loadingBlog, setLoadingBlog] = useState(true);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [initialThumbnail, setInitialThumbnail] = useState<string | undefined>(undefined);

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch categories
  useEffect(() => {
    let isMounted = true;
    const fetchCategories = async () => {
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

  // Fetch blog detail
  useEffect(() => {
    let isMounted = true;
    const fetchBlogDetail = async () => {
      setLoadingBlog(true);
      try {
        const response = await blogService.getBlogBySlug(slug);
        if (isMounted && response.data.success) {
          const fetchedBlog: Blog = response.data.data.blog;
          setBlog(fetchedBlog);
          setTitle(fetchedBlog.title);
          setDescription(fetchedBlog.description);
          setContent(fetchedBlog.content);
          setCategory(fetchedBlog.category?._id || '');
          setTags(fetchedBlog.tags || []);
          setInitialThumbnail(fetchedBlog.thumbnail);
        }
      } catch (error) {
        console.error('Error fetching blog detail:', error);
        showToast('error', 'Failed to load blog detail');
      } finally {
        if (isMounted) setLoadingBlog(false);
      }
    };
    fetchBlogDetail();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  // Auth guard: Check if user is author or admin
  useEffect(() => {
    if (!loadingBlog && blog && user) {
      if (blog.author._id !== user._id && user.role !== 'admin') {
        showToast('error', 'Unauthorized to edit this post');
        router.push(`/blog/${slug}`);
      }
    }
  }, [blog, loadingBlog, user, slug, router]);

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim() && !tags.includes(tagInput.trim())) {
      e.preventDefault();
      setTags([...tags, tagInput.trim().toLowerCase()]);
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));

  const handleSubmit = async (status: 'draft' | 'published') => {
    if (!blog) return;
    if (!title.trim()) {
      showToast('error', 'Title is required');
      return;
    }
    if (!category) {
      showToast('error', 'Please select a category');
      return;
    }
    if (!content.trim()) {
      showToast('error', 'Content is required');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('content', content);
      formData.append('category', category); // category _id
      formData.append('tags', JSON.stringify(tags));
      formData.append('status', status);
      if (thumbnailFile) {
        formData.append('thumbnail', thumbnailFile);
      }

      const response = await blogService.updateBlog(blog._id, formData);
      if (response.data.success) {
        showToast('success', status === 'published' ? 'Blog published successfully!' : 'Draft saved!');
        router.push(`/blog/${response.data.data.blog.slug}`);
      }
    } catch (error) {
      console.error('Error updating blog:', error);
      const err = error as { response?: { data?: { message?: string } } };
      showToast('error', err.response?.data?.message || 'Failed to update blog');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingBlog) {
    return (
      <div className="min-h-screen py-12 bg-[var(--bg-secondary)]">
        <div className="container mx-auto max-w-4xl px-4">
          <Skeleton className="w-1/3 h-8 mb-8" />
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 lg:p-8 space-y-6">
            <Skeleton className="w-full h-48 rounded-xl" />
            <Skeleton className="w-3/4 h-8" />
            <Skeleton className="w-full h-12" />
            <Skeleton className="w-full h-40" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      <div className="container mx-auto max-w-4xl px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="sm" 
                icon={<HiArrowLeft className="w-4 h-4" />}
                onClick={() => router.back()}
              >
                Back
              </Button>
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">Edit Post</h1>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="sm" 
                loading={submitting} 
                onClick={() => handleSubmit('draft')}
              >
                Save Draft
              </Button>
              <Button 
                variant="primary" 
                size="sm" 
                loading={submitting} 
                onClick={() => handleSubmit('published')}
              >
                Publish
              </Button>
            </div>
          </div>

          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 lg:p-8 space-y-6">
            {/* Thumbnail Upload */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Cover Image
              </label>
              <FileUpload 
                onFileSelect={(file) => setThumbnailFile(file)} 
                accept="image/*" 
                maxSize={5} 
                preview={initialThumbnail}
              />
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Title</label>
              <input 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="Your story title..."
                className="w-full text-2xl lg:text-3xl font-bold text-[var(--text-primary)] bg-[var(--bg-secondary)] p-4 rounded-xl border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-primary-500/50" 
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Description</label>
              <textarea 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="Write a short description..." 
                rows={2}
                className="w-full text-base text-[var(--text-secondary)] bg-[var(--bg-secondary)] p-4 rounded-xl border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-primary-500/50 resize-none" 
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Category</label>
              <div className="flex flex-wrap gap-2">
                {loadingCategories ? (
                  [1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-24 h-10 animate-pulse bg-secondary-200 dark:bg-secondary-700 rounded-full" />
                  ))
                ) : (
                  categories.map((cat) => (
                    <button 
                      key={cat._id} 
                      type="button"
                      onClick={() => setCategory(cat._id)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${category === cat._id ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/25' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)]'}`}
                    >
                      {cat.name}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Tags</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {tags.map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-800">
                    #{tag}
                    <button onClick={() => removeTag(tag)} className="ml-1 hover:text-red-500 transition-colors">
                      <HiX className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="relative">
                <HiTag className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
                <input 
                  value={tagInput} 
                  onChange={(e) => setTagInput(e.target.value)} 
                  onKeyDown={addTag} 
                  placeholder="Type a tag and press Enter..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-primary-500/50" 
                />
              </div>
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Content</label>
              <ReactQuill
                value={content}
                onChange={setContent}
                theme="snow"
                placeholder="Write your article content here..."
                className="quill-editor bg-[var(--bg-secondary)] rounded-xl text-[var(--text-primary)] min-h-[350px] border border-[var(--border)] overflow-hidden"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
