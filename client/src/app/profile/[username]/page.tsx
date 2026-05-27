'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'motion/react';
import { HiGlobeAlt } from 'react-icons/hi';
import { FaTwitter, FaGithub, FaLinkedin } from 'react-icons/fa';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import BlogCard from '@/components/blog/BlogCard';
import Skeleton from '@/components/ui/Skeleton';
import FollowButton from '@/components/blog/FollowButton';
import { useAppSelector } from '@/store/hooks';
import * as userService from '@/services/userService';
import * as blogService from '@/services/blogService';
import { User, Blog } from '@/types';

export default function ProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const { user: currentUser } = useAppSelector((s) => s.auth);

  const [user, setUser] = useState<(User & { blogCount?: number }) | null>(null);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingBlogs, setLoadingBlogs] = useState(true);

  // Fetch user profile on mount or username change
  useEffect(() => {
    let isMounted = true;
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const response = await userService.getProfile(username);
        if (isMounted && response.data.success) {
          setUser(response.data.data.user);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchProfile();
    return () => {
      isMounted = false;
    };
  }, [username]);

  // Fetch user blogs when user profile is loaded
  useEffect(() => {
    if (!user?._id) return;
    let isMounted = true;
    const fetchUserBlogs = async () => {
      setLoadingBlogs(true);
      try {
        const response = await blogService.getUserBlogs(user._id);
        if (isMounted && response.data.success) {
          setBlogs(response.data.data.blogs || []);
        }
      } catch (error) {
        console.error('Error fetching user blogs:', error);
      } finally {
        if (isMounted) setLoadingBlogs(false);
      }
    };
    fetchUserBlogs();
    return () => {
      isMounted = false;
    };
  }, [user?._id]);

  if (loading) {
    return (
      <div className="min-h-screen py-16 bg-[var(--bg-secondary)]">
        <div className="container mx-auto px-4 max-w-4xl text-center space-y-6">
          <Skeleton variant="circle" className="mx-auto w-24 h-24" />
          <Skeleton className="w-1/3 h-8 mx-auto" />
          <Skeleton className="w-1/4 h-4 mx-auto" />
          <Skeleton className="w-1/2 h-16 mx-auto rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-4">User Not Found</h1>
          <p className="text-[var(--text-secondary)]">This user doesn&apos;t exist.</p>
        </div>
      </div>
    );
  }

  const totalViews = blogs.reduce((s, b) => s + (b.views || 0), 0);
  const totalLikes = blogs.reduce((s, b) => s + (b.likesCount || 0), 0);

  const socialIcons = { website: HiGlobeAlt, twitter: FaTwitter, github: FaGithub, linkedin: FaLinkedin } as const;

  const socialLinks = user.socialLinks || {};

  return (
    <div className="min-h-screen">
      {/* Profile Header */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 pt-16 pb-24">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <Avatar src={user.avatar} name={user.name} size="xl" className="mx-auto ring-4 ring-white/20 mb-4" />
            <h1 className="text-3xl font-bold text-white mb-1">{user.name}</h1>
            <p className="text-primary-200 mb-3">@{user.username}</p>
            {user.isVerified && <Badge variant="success" size="sm">✓ Verified</Badge>}
            <p className="mt-4 text-primary-100 max-w-lg mx-auto">{user.bio}</p>

            {/* Social Links */}
            {Object.keys(socialLinks).length > 0 && (
              <div className="flex items-center justify-center gap-3 mt-4">
                {Object.entries(socialLinks).filter(([, v]) => v).map(([key, url]) => {
                  const Icon = socialIcons[key as keyof typeof socialIcons];
                  if (!Icon) return null;
                  return (
                    <a key={key} href={url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors">
                      <Icon className="w-4 h-4" />
                    </a>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-center gap-6 mt-6">
              <FollowButton 
                userId={user._id} 
                initialFollowing={currentUser ? user.followers?.includes(currentUser._id) : false} 
                size="md"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <div className="container mx-auto px-4 -mt-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }}
          className="grid grid-cols-4 gap-4 max-w-2xl mx-auto bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 shadow-lg"
        >
          {[
            { label: 'Posts', value: blogs.length },
            { label: 'Followers', value: user.followers?.length || 0 },
            { label: 'Views', value: totalViews >= 1000 ? `${(totalViews / 1000).toFixed(1)}k` : totalViews },
            { label: 'Likes', value: totalLikes >= 1000 ? `${(totalLikes / 1000).toFixed(1)}k` : totalLikes },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-2xl font-bold text-[var(--text-primary)]">{stat.value}</p>
              <p className="text-sm text-[var(--text-secondary)]">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Posts */}
      <div className="container mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6">Posts by {user.name}</h2>
        
        {loadingBlogs ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} variant="blogCard" />
            ))}
          </div>
        ) : blogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog, i) => (
              <BlogCard key={blog._id} blog={blog} index={i} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6">
            <p className="text-[var(--text-secondary)]">No posts published yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
