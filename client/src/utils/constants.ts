export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const CATEGORIES = [
  { name: 'Technology', slug: 'technology', icon: '💻' },
  { name: 'Design', slug: 'design', icon: '🎨' },
  { name: 'Programming', slug: 'programming', icon: '⚡' },
  { name: 'AI & ML', slug: 'ai-ml', icon: '🤖' },
  { name: 'Web Dev', slug: 'web-dev', icon: '🌐' },
  { name: 'Mobile', slug: 'mobile', icon: '📱' },
  { name: 'DevOps', slug: 'devops', icon: '🔧' },
  { name: 'Data Science', slug: 'data-science', icon: '📊' },
  { name: 'Cybersecurity', slug: 'cybersecurity', icon: '🔒' },
  { name: 'Startup', slug: 'startup', icon: '🚀' },
  { name: 'Career', slug: 'career', icon: '💼' },
  { name: 'Lifestyle', slug: 'lifestyle', icon: '✨' },
] as const;

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Trending', href: '/trending' },
  { label: 'Categories', href: '/categories' },
] as const;

export const SOCIAL_LINKS = [
  { name: 'Twitter', href: 'https://twitter.com', icon: 'twitter' },
  { name: 'GitHub', href: 'https://github.com', icon: 'github' },
  { name: 'LinkedIn', href: 'https://linkedin.com', icon: 'linkedin' },
  { name: 'Discord', href: 'https://discord.com', icon: 'discord' },
] as const;

export const SORT_OPTIONS = [
  { label: 'Latest', value: 'latest' },
  { label: 'Popular', value: 'popular' },
  { label: 'Trending', value: 'trending' },
] as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 50,
} as const;
