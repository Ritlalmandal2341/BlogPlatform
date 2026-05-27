'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { HiUser, HiGlobeAlt, HiArrowLeft, HiAtSymbol } from 'react-icons/hi';
import { FaTwitter, FaGithub, FaLinkedin } from 'react-icons/fa';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import FileUpload from '@/components/ui/FileUpload';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setUser } from '@/store/slices/authSlice';
import { showToast } from '@/components/ui/Toast';
import * as userService from '@/services/userService';

export default function SettingsPage() {
  useAuthGuard();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [website, setWebsite] = useState('');
  const [twitter, setTwitter] = useState('');
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [initialAvatar, setInitialAvatar] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      Promise.resolve().then(() => {
        setName(user.name || '');
        setUsername(user.username || '');
        setBio(user.bio || '');
        setWebsite(user.socialLinks?.website || '');
        setTwitter(user.socialLinks?.twitter || '');
        setGithub(user.socialLinks?.github || '');
        setLinkedin(user.socialLinks?.linkedin || '');
        setInitialAvatar(user.avatar);
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('error', 'Name is required');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('username', username);
      formData.append('bio', bio);
      formData.append('website', website);
      formData.append('twitter', twitter);
      formData.append('github', github);
      formData.append('linkedin', linkedin);
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }

      const response = await userService.updateProfile(formData);
      if (response.data.success) {
        showToast('success', 'Profile updated successfully!');
        dispatch(setUser(response.data.data.user));
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      const err = error as { response?: { data?: { message?: string } } };
      showToast('error', err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      <div className="container mx-auto px-4 py-10 max-w-3xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" icon={<HiArrowLeft className="w-4 h-4" />}>
              Dashboard
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Profile Settings</h1>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 lg:p-8"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Avatar upload */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Avatar Image
              </label>
              <div className="max-w-xs">
                <FileUpload 
                  onFileSelect={(file) => setAvatarFile(file)} 
                  accept="image/*" 
                  maxSize={2} 
                  preview={initialAvatar}
                />
              </div>
            </div>

            {/* Profile Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input 
                label="Full Name" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                icon={<HiUser className="w-5 h-5 text-[var(--text-secondary)]" />}
                placeholder="Enter your name"
                required
              />
              <Input 
                label="Username" 
                value={username} 
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))} 
                icon={<HiAtSymbol className="w-5 h-5 text-[var(--text-secondary)]" />}
                placeholder="Enter username"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Bio</label>
              <textarea 
                value={bio} 
                onChange={(e) => setBio(e.target.value)} 
                placeholder="Write a short bio about yourself..." 
                rows={4}
                className="w-full p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-primary-500/50 resize-none text-sm" 
              />
            </div>

            {/* Social Links */}
            <div className="border-t border-[var(--border)] pt-6">
              <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">Social Profiles</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input 
                  label="Website" 
                  value={website} 
                  onChange={(e) => setWebsite(e.target.value)} 
                  icon={<HiGlobeAlt className="w-5 h-5 text-[var(--text-secondary)]" />}
                  placeholder="https://yourwebsite.com"
                />
                <Input 
                  label="Twitter / X" 
                  value={twitter} 
                  onChange={(e) => setTwitter(e.target.value)} 
                  icon={<FaTwitter className="w-5 h-5 text-[var(--text-secondary)]" />}
                  placeholder="https://twitter.com/username"
                />
                <Input 
                  label="GitHub" 
                  value={github} 
                  onChange={(e) => setGithub(e.target.value)} 
                  icon={<FaGithub className="w-5 h-5 text-[var(--text-secondary)]" />}
                  placeholder="https://github.com/username"
                />
                <Input 
                  label="LinkedIn" 
                  value={linkedin} 
                  onChange={(e) => setLinkedin(e.target.value)} 
                  icon={<FaLinkedin className="w-5 h-5 text-[var(--text-secondary)]" />}
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end pt-4 border-t border-[var(--border)]">
              <Button type="submit" variant="primary" loading={submitting}>
                Save Changes
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
