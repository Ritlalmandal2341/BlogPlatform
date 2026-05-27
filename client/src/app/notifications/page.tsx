'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { HiBell, HiHeart, HiChat, HiUserAdd, HiCheck } from 'react-icons/hi';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Skeleton from '@/components/ui/Skeleton';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { timeAgo } from '@/utils/formatDate';
import * as notificationService from '@/services/notificationService';
import { showToast } from '@/components/ui/Toast';
import { Notification } from '@/types';

const typeIcons = {
  like: { icon: HiHeart, color: 'text-red-500 bg-red-50 dark:bg-red-900/20' },
  comment: { icon: HiChat, color: 'text-primary-500 bg-primary-50 dark:bg-primary-900/20' },
  follow: { icon: HiUserAdd, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' },
  mention: { icon: HiChat, color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20' },
  system: { icon: HiBell, color: 'text-accent-500 bg-accent-50 dark:bg-accent-900/20' },
};

export default function NotificationsPage() {
  useAuthGuard();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const response = await notificationService.getNotifications();
      if (response.data.success) {
        setNotifications(response.data.data.notifications || response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = async () => {
    try {
      // Optimistic update
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
      await notificationService.markAllAsRead();
      showToast('success', 'All marked as read');
    } catch (error) {
      console.error('Error marking all as read:', error);
      showToast('error', 'Failed to mark notifications as read');
      // Revert if error
      fetchNotifications();
    }
  };

  const handleMarkOneRead = async (id: string, isRead: boolean) => {
    if (isRead) return;
    try {
      setNotifications(notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      await notificationService.markAsRead(id);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      <div className="container mx-auto px-4 py-10 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Notifications</h1>
            {unreadCount > 0 && <Badge variant="primary" size="sm">{unreadCount} new</Badge>}
          </div>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" icon={<HiCheck className="w-4 h-4" />} onClick={handleMarkAllRead}>
              Mark all read
            </Button>
          )}
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl overflow-hidden divide-y divide-[var(--border)]">
          {loading ? (
            <div className="p-5 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4 items-center">
                  <Skeleton variant="circle" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="w-1/2 h-4" />
                    <Skeleton className="w-1/4 h-3" />
                  </div>
                </div>
              ))}
            </div>
          ) : notifications.length > 0 ? (
            notifications.map((notif, i) => {
              const typeInfo = typeIcons[notif.type] || typeIcons.system;
              const Icon = typeInfo.icon;
              return (
                <motion.div
                  key={notif._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => handleMarkOneRead(notif._id, notif.isRead)}
                  className={`flex items-start gap-4 p-5 transition-colors hover:bg-[var(--bg-secondary)] cursor-pointer ${!notif.isRead ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''}`}
                >
                  <div className="relative">
                    <Avatar src={notif.sender?.avatar} name={notif.sender?.name} size="sm" />
                    <div className={`absolute -bottom-1 -right-1 p-1 rounded-full ${typeInfo.color}`}>
                      <Icon className="w-3 h-3" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[var(--text-primary)]">
                      <strong>{notif.sender?.name || 'System'}</strong>{' '}
                      <span className="text-[var(--text-secondary)]">
                        {notif.sender?.name 
                          ? notif.message.replace(notif.sender.name + ' ', '') 
                          : notif.message}
                      </span>
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">{timeAgo(notif.createdAt)}</p>
                  </div>
                  {!notif.isRead && <div className="w-2.5 h-2.5 bg-primary-500 rounded-full mt-2 flex-shrink-0" />}
                </motion.div>
              );
            })
          ) : (
            <div className="text-center py-16">
              <HiBell className="w-12 h-12 text-[var(--text-secondary)] mx-auto mb-3 opacity-30" />
              <p className="text-[var(--text-secondary)]">No notifications yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
