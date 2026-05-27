'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  HiX,
  HiHome,
  HiFire,
  HiViewGrid,
  HiPencilAlt,
  HiLogin,
  HiUserAdd,
  HiSearch,
  HiBell,
  HiBookmark,
  HiCog,
} from 'react-icons/hi';
import { useAuth } from '@/hooks/useAuth';
import Avatar from '@/components/ui/Avatar';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuLinks = [
  { label: 'Home', href: '/', icon: HiHome },
  { label: 'Trending', href: '/trending', icon: HiFire },
  { label: 'Categories', href: '/categories', icon: HiViewGrid },
  { label: 'Search', href: '/search', icon: HiSearch },
];

export default function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const dynamicLinks = [
    { label: 'Home', href: '/', icon: HiHome },
    { label: 'Trending', href: '/trending', icon: HiFire },
    { label: 'Categories', href: '/categories', icon: HiViewGrid },
    { label: 'Search', href: '/search', icon: HiSearch },
    ...(isAuthenticated
      ? [
          { label: 'Dashboard', href: '/dashboard', icon: HiViewGrid },
          { label: 'Notifications', href: '/notifications', icon: HiBell },
          { label: 'Saved Bookmarks', href: '/dashboard/saved', icon: HiBookmark },
          { label: 'Settings', href: '/dashboard/settings', icon: HiCog },
        ]
      : []),
  ];

  const handleNavigate = (href: string) => {
    router.push(href);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-80 max-w-[85vw] bg-[var(--bg-primary)] border-l border-[var(--border)] shadow-2xl lg:hidden overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
              <span className="text-lg font-bold text-gradient">BlogPlatform</span>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
              >
                <HiX className="w-5 h-5" />
              </button>
            </div>

            {/* User Section */}
            {isAuthenticated && user && (
              <div className="p-4 border-b border-[var(--border)]">
                <div className="flex items-center gap-3">
                  <Avatar src={user.avatar} name={user.name} size="lg" />
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{user.name}</p>
                    <p className="text-sm text-[var(--text-secondary)]">@{user.username}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Links */}
            <div className="p-3">
              <p className="px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                Navigation
              </p>
              {dynamicLinks.map((link, index) => {
                const isActive = pathname === link.href;
                return (
                  <motion.button
                    key={link.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleNavigate(link.href)}
                    className={`
                      w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-colors
                      ${
                        isActive
                          ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/20 font-semibold'
                          : 'text-[var(--text-primary)] hover:bg-secondary-100 dark:hover:bg-secondary-800'
                      }
                    `}
                  >
                    <link.icon className={`w-5 h-5 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-[var(--text-secondary)]'}`} />
                    <span>{link.label}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* Auth Actions */}
            <div className="p-3 border-t border-[var(--border)]">
              {isAuthenticated ? (
                <>
                  <button
                    onClick={() => handleNavigate('/create')}
                    className="w-full flex items-center gap-3 px-3 py-3 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-xl transition-colors"
                  >
                    <HiPencilAlt className="w-5 h-5" />
                    <span className="font-medium">Write a Post</span>
                  </button>
                  <button
                    onClick={() => {
                      logout();
                      onClose();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-3 mt-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                  >
                    <span className="font-medium">Sign Out</span>
                  </button>
                </>
              ) : (
                <div className="space-y-2">
                  <Link
                    href="/login"
                    onClick={onClose}
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-[var(--border)] rounded-xl font-medium text-[var(--text-primary)] hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
                  >
                    <HiLogin className="w-5 h-5" />
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={onClose}
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 transition-all"
                  >
                    <HiUserAdd className="w-5 h-5" />
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
