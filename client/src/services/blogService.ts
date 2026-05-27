import api from './api';
import { BlogFilters } from '@/types';

export const getBlogs = (filters?: BlogFilters) =>
  api.get('/blogs', { params: filters });

export const getBlogBySlug = (slug: string) =>
  api.get(`/blogs/${slug}`);

export const createBlog = (formData: FormData) =>
  api.post('/blogs', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const updateBlog = (id: string, formData: FormData) =>
  api.put(`/blogs/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deleteBlog = (id: string) =>
  api.delete(`/blogs/${id}`);

export const getTrendingBlogs = () =>
  api.get('/blogs/trending');

export const getFeaturedBlogs = () =>
  api.get('/blogs/featured');

export const searchBlogs = (query: string) =>
  api.get('/blogs/search', { params: { q: query } });

export const getUserBlogs = (userId: string) =>
  api.get(`/blogs/user/${userId}`);

export const togglePublish = (id: string) =>
  api.patch(`/blogs/${id}/toggle-publish`);
