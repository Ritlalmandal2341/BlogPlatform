'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import {
  HiMenu,
  HiPencilAlt,
  HiBell,
  HiBookmark,
  HiCog,
  HiLogout,
  HiViewGrid,
  HiShieldCheck,
  HiDocumentText,
} from 'react-icons/hi';
import SearchBar from '@/components/ui/SearchBar';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Avatar from '@/components/ui/Avatar';
import Dropdown from '@/components/ui/Dropdown';
import Button from '@/components/ui/Button';
import MobileMenu from './MobileMenu';
import { useAuth } from '@/hooks/useAuth';
import * as notificationService from '@/services/notificationService';
import { NAV_LINKS } from '@/utils/constants';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      notificationService.getNotifications()
        .then((response) => {
          if (response.data.success) {
            const notifications = response.data.data.notifications || response.data.data || [];
            const unread = notifications.filter((n: any) => !n.isRead).length;
            setUnreadCount(unread);
          }
        })
        .catch((err) => console.error('Error fetching notifications count:', err));
    } else {
      setUnreadCount(0);
    }
  }, [isAuthenticated, pathname]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = useCallback(
    (query: string) => {
      if (query.trim()) {
        router.push(`/search?q=${encodeURIComponent(query)}`);
      }
    },
    [router]
  );

  const userDropdownItems = user
    ? [
        {
          label: 'Dashboard',
          icon: <HiViewGrid className="w-4 h-4" />,
          onClick: () => router.push('/dashboard'),
        },
        {
          label: 'My Blogs',
          icon: <HiDocumentText className="w-4 h-4" />,
          onClick: () => router.push('/dashboard'),
        },
        {
          label: 'Saved',
          icon: <HiBookmark className="w-4 h-4" />,
          onClick: () => router.push('/dashboard/saved'),
        },
        {
          label: 'Settings',
          icon: <HiCog className="w-4 h-4" />,
          onClick: () => router.push('/dashboard/settings'),
        },
        ...(user.role === 'admin'
          ? [
              { label: '', icon: undefined, onClick: () => {}, divider: true },
              {
                label: 'Admin Panel',
                icon: <HiShieldCheck className="w-4 h-4" />,
                onClick: () => router.push('/admin'),
              },
            ]
          : []),
        { label: '', icon: undefined, onClick: () => {}, divider: true },
        {
          label: 'Logout',
          icon: <HiLogout className="w-4 h-4" />,
          onClick: logout,
          danger: true,
        },
      ]
    : [];

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={`
          fixed top-0 left-0 right-0 z-50
          transition-all duration-300
          ${
            scrolled
              ? 'bg-white/80 dark:bg-secondary-900/80 backdrop-blur-xl shadow-lg shadow-black/5 dark:shadow-black/20 border-b border-[var(--border)]'
              : 'bg-transparent'
          }
        `}
      >
        <div className="container mx-auto">
          <div className="flex items-center justify-between h-16 lg:h-18">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="relative p-2 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-500/25 group-hover:shadow-primary-500/40 transition-shadow">
                <HiPencilAlt className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gradient hidden sm:block">BlogPlatform</span>
            </Link>

            {/* Center - Nav Links (Desktop) */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`
                      px-4 py-2 text-sm font-medium rounded-xl transition-all duration-200
                      ${
                        isActive
                          ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/20 font-semibold'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-secondary-100 dark:hover:bg-secondary-800'
                      }
                    `}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Side */}
            <div className="flex items-center gap-2">
              {/* Search (Desktop) */}
              <div className="hidden md:block">
                <SearchBar onSearch={handleSearch} />
              </div>

              {/* Theme Toggle */}
              <ThemeToggle />

              {isAuthenticated && user ? (
                <>
                  {/* Create Post */}
                  <Link href="/create" className="hidden sm:block">
                    <Button variant="primary" size="sm" icon={<HiPencilAlt className="w-4 h-4" />}>
                      Write
                    </Button>
                  </Link>

                  {/* Notifications */}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => router.push('/notifications')}
                    className="relative p-2.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
                  >
                    <HiBell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    )}
                  </motion.button>

                  {/* User Menu */}
                  <Dropdown
                    trigger={
                      <Avatar
                        src={user.avatar}
                        name={user.name}
                        size="sm"
                        className="cursor-pointer hover:ring-2 hover:ring-primary-500/50 rounded-full transition-all"
                      />
                    }
                    items={userDropdownItems}
                  />
                </>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link href="/login">
                    <Button variant="ghost" size="sm">
                      Login
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button variant="primary" size="sm">
                      Get Started
                    </Button>
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
              >
                <HiMenu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Spacer */}
      <div className="h-16 lg:h-18" />
    </>
  );
}
