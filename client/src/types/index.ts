// ─── User ────────────────────────────────────────────────────────────────────
export interface User {
  _id: string;
  name: string;
  email: string;
  username: string;
  avatar: string;
  bio: string;
  role: 'user' | 'admin';
  isVerified: boolean;
  socialLinks: {
    website?: string;
    twitter?: string;
    github?: string;
    linkedin?: string;
  };
  followers: string[];
  following: string[];
  followersCount?: number;
  followingCount?: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Blog ────────────────────────────────────────────────────────────────────
export interface Blog {
  _id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  thumbnail: string;
  author: User;
  category: Category;
  tags: string[];
  status: 'draft' | 'published';
  readTime: number;
  views: number;
  likesCount: number;
  commentsCount: number;
  isFeatured: boolean;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Comment ─────────────────────────────────────────────────────────────────
export interface Comment {
  _id: string;
  content: string;
  author: User;
  blog: string;
  parentComment: string | null;
  likesCount: number;
  isEdited: boolean;
  replies?: Comment[];
  createdAt: string;
  updatedAt: string;
}

// ─── Category ────────────────────────────────────────────────────────────────
export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  blogCount: number;
}

// ─── Notification ────────────────────────────────────────────────────────────
export interface Notification {
  _id: string;
  recipient: string;
  sender: User;
  type: 'like' | 'comment' | 'follow' | 'mention' | 'system';
  targetId: string;
  targetType: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// ─── API ─────────────────────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// ─── Auth State ──────────────────────────────────────────────────────────────
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
}

// ─── Blog Filters ────────────────────────────────────────────────────────────
export interface BlogFilters {
  page?: number;
  limit?: number;
  category?: string;
  tag?: string;
  search?: string;
  sort?: 'latest' | 'popular' | 'trending';
  status?: string;
  author?: string;
}
