import api from './api';

export const getNotifications = (params?: { page?: number }) =>
  api.get('/notifications', { params });

export const getUnreadCount = () =>
  api.get('/notifications/unread-count');

export const markAsRead = (id: string) =>
  api.put(`/notifications/${id}/read`);

export const markAllAsRead = () =>
  api.put('/notifications/read-all');
