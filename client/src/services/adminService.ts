import api from './api';

export const getDashboard = () =>
  api.get('/admin/dashboard');

export const getUsers = (params?: { page?: number; limit?: number; search?: string; role?: string }) =>
  api.get('/admin/users', { params });

export const toggleBan = (userId: string) =>
  api.put(`/admin/users/${userId}/ban`);

export const changeRole = (userId: string, role: string) =>
  api.put(`/admin/users/${userId}/role`, { role });

export const getReports = (params?: { page?: number; limit?: number; status?: string }) =>
  api.get('/admin/reports', { params });

export const updateReport = (reportId: string, data: { status: string; adminNote?: string }) =>
  api.put(`/admin/reports/${reportId}`, data);

export const adminDeleteBlog = (blogId: string) =>
  api.delete(`/admin/blogs/${blogId}`);
