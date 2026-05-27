import api from './api';

export const getProfile = (username: string) =>
  api.get(`/users/${username}`);

export const updateProfile = (formData: FormData) =>
  api.put('/users/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const followUser = (id: string) =>
  api.post(`/users/${id}/follow`);

export const getFollowers = (id: string) =>
  api.get(`/users/${id}/followers`);

export const getFollowing = (id: string) =>
  api.get(`/users/${id}/following`);

export const getBookmarks = (params?: { page?: number }) =>
  api.get('/bookmarks', { params });

export const toggleBookmark = (blogId: string) =>
  api.post('/bookmarks/toggle', { blogId });

export const checkBookmark = (blogId: string) =>
  api.get(`/bookmarks/check/${blogId}`);

export const toggleLike = (targetId: string, targetType: 'blog' | 'comment') =>
  api.post('/likes/toggle', { targetId, targetType });

export const checkLike = (targetId: string, targetType: 'blog' | 'comment') =>
  api.get('/likes/check', { params: { targetId, targetType } });
