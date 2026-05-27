import api from './api';

export const getComments = (blogId: string, page: number = 1) =>
  api.get(`/comments/blog/${blogId}`, { params: { page } });

export const addComment = (data: { blog: string; content: string; parentComment?: string }) =>
  api.post('/comments', {
    ...data,
    blogId: data.blog,
  });

export const updateComment = (id: string, content: string) =>
  api.put(`/comments/${id}`, { content });

export const deleteComment = (id: string) =>
  api.delete(`/comments/${id}`);

export const replyToComment = (id: string, content: string) =>
  api.post(`/comments/${id}/reply`, { content });
