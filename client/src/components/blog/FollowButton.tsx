'use client';

import React, { useState } from 'react';
import Button from '@/components/ui/Button';
import * as userService from '@/services/userService';
import { useAppSelector } from '@/store/hooks';
import { showToast } from '@/components/ui/Toast';

interface FollowButtonProps {
  userId: string;
  initialFollowing?: boolean;
  size?: 'sm' | 'md';
}

export default function FollowButton({ userId, initialFollowing = false, size = 'sm' }: FollowButtonProps) {
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  // Don't show follow button for own profile
  if (user?._id === userId) return null;

  const handleToggle = async () => {
    if (!isAuthenticated || loading) return;
    setLoading(true);
    setFollowing(!following);
    try {
      await userService.followUser(userId);
      showToast('success', following ? 'Unfollowed' : 'Following');
    } catch {
      setFollowing(following);
      showToast('error', 'Failed to update follow status');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return <Button variant="primary" size={size} disabled>Follow</Button>;
  }

  return (
    <Button
      variant={following ? 'ghost' : 'primary'}
      size={size}
      onClick={handleToggle}
      loading={loading}
    >
      {following ? 'Following' : 'Follow'}
    </Button>
  );
}
