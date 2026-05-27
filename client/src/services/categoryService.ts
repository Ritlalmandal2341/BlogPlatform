import api from './api';

export const getCategories = () =>
  api.get('/categories');

export const getCategoryBySlug = (slug: string) =>
  api.get(`/categories/${slug}`);
