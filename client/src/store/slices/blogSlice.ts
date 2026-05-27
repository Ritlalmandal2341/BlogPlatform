import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Blog, BlogFilters } from '@/types';

interface BlogState {
  blogs: Blog[];
  currentBlog: Blog | null;
  trending: Blog[];
  featured: Blog[];
  loading: boolean;
  filters: BlogFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

const initialState: BlogState = {
  blogs: [],
  currentBlog: null,
  trending: [],
  featured: [],
  loading: false,
  filters: {
    page: 1,
    limit: 10,
    sort: 'latest',
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  },
};

const blogSlice = createSlice({
  name: 'blog',
  initialState,
  reducers: {
    setBlogs: (state, action: PayloadAction<Blog[]>) => {
      state.blogs = action.payload;
    },
    setCurrentBlog: (state, action: PayloadAction<Blog | null>) => {
      state.currentBlog = action.payload;
    },
    setTrending: (state, action: PayloadAction<Blog[]>) => {
      state.trending = action.payload;
    },
    setFeatured: (state, action: PayloadAction<Blog[]>) => {
      state.featured = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<BlogFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setPagination: (
      state,
      action: PayloadAction<{ page: number; limit: number; total: number; pages: number }>
    ) => {
      state.pagination = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    appendBlogs: (state, action: PayloadAction<Blog[]>) => {
      state.blogs = [...state.blogs, ...action.payload];
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
  },
});

export const {
  setBlogs,
  setCurrentBlog,
  setTrending,
  setFeatured,
  setFilters,
  setPagination,
  setLoading,
  appendBlogs,
  resetFilters,
} = blogSlice.actions;

export default blogSlice.reducer;
