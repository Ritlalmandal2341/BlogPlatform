'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { HiX, HiTag } from 'react-icons/hi';
import Button from '@/components/ui/Button';
import FileUpload from '@/components/ui/FileUpload';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { showToast } from '@/components/ui/Toast';
import * as blogService from '@/services/blogService';
import * as categoryService from '@/services/categoryService';
import { Category } from '@/types';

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

export default function CreatePostPage() {
  useAuthGuard();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch categories on mount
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

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim() && !tags.includes(tagInput.trim())) {
      e.preventDefault();
      setTags([...tags, tagInput.trim().toLowerCase()]);
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));

  const handleSubmit = async (status: 'draft' | 'published') => {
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

    // Auto-generate description from content if left empty
    let finalDescription = description.trim();
    if (!finalDescription) {
      const strippedContent = content.replace(/<[^>]*>/g, '').trim();
      finalDescription = strippedContent.substring(0, 160) + (strippedContent.length > 160 ? '...' : '');
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', finalDescription);
      formData.append('content', content);
      formData.append('category', category); // category _id
      formData.append('tags', JSON.stringify(tags));
      formData.append('status', status);
      if (thumbnailFile) {
        formData.append('thumbnail', thumbnailFile);
      }

      const response = await blogService.createBlog(formData);
      if (response.data.success) {
        showToast('success', status === 'published' ? 'Blog published successfully!' : 'Draft saved!');
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Error creating blog:', error);
      const err = error as { response?: { data?: { message?: string } } };
      showToast('error', err.response?.data?.message || 'Failed to create blog');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      <div className="container mx-auto max-w-4xl px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Create New Post</h1>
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
              <FileUpload onFileSelect={(file) => setThumbnailFile(file)} accept="image/*" maxSize={5} />
            </div>

            {/* Title */}
            <input 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="Your story title..."
              className="w-full text-3xl lg:text-4xl font-bold text-[var(--text-primary)] placeholder:text-secondary-300 dark:placeholder:text-secondary-600 bg-transparent border-none focus:outline-none" 
            />

            {/* Description */}
            <textarea 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              placeholder="Write a short description..." 
              rows={2}
              className="w-full text-lg text-[var(--text-secondary)] placeholder:text-secondary-300 dark:placeholder:text-secondary-600 bg-transparent border-none focus:outline-none resize-none" 
            />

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
