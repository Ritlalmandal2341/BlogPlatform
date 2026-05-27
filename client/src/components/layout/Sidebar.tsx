'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  HiPencilAlt,
  HiViewGrid,
  HiDocumentText,
  HiBookmark,
  HiCog,
  HiChartBar,
  HiUsers,
  HiFlag,
  HiChevronLeft,
  HiX,
} from 'react-icons/hi';

interface SidebarProps {
  variant: 'user' | 'admin';
  isOpen: boolean;
  onClose: () => void;
}

const userLinks = [
  { label: 'Dashboard', href: '/dashboard', icon: HiViewGrid },
  { label: 'My Blogs', href: '/dashboard', icon: HiDocumentText },
  { label: 'Create Post', href: '/create', icon: HiPencilAlt },
  { label: 'Saved', href: '/dashboard/saved', icon: HiBookmark },
  { label: 'Settings', href: '/dashboard/settings', icon: HiCog },
];

const adminLinks = [
  { label: 'Dashboard', href: '/admin', icon: HiChartBar },
  { label: 'Users', href: '/admin/users', icon: HiUsers },
  { label: 'Content', href: '/admin/content', icon: HiDocumentText },
  { label: 'Reports', href: '/admin/reports', icon: HiFlag },
  { label: 'Settings', href: '/admin/settings', icon: HiCog },
];

export default function Sidebar({ variant, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const links = variant === 'admin' ? adminLinks : userLinks;

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          x: isOpen ? 0 : -280,
        }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className={`
          fixed top-0 left-0 bottom-0 z-50 w-[260px]
          bg-[var(--bg-card)] border-r border-[var(--border)]
          flex flex-col
          lg:relative lg:translate-x-0 lg:z-auto
          ${!isOpen ? 'lg:flex hidden' : 'flex'}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
          <Link href="/" className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600">
              <HiPencilAlt className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-gradient">
              {variant === 'admin' ? 'Admin' : 'Dashboard'}
            </span>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
          >
            <HiX className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className={`
                    relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                    transition-all duration-200
                    ${
                      isActive
                        ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-secondary-100 dark:hover:bg-secondary-800'
                    }
                  `}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary-500 rounded-r-full"
                      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                    />
                  )}
                  <link.icon className={`w-5 h-5 ${isActive ? 'text-primary-500' : ''}`} />
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Back to site */}
        <div className="p-3 border-t border-[var(--border)]">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-xl transition-colors"
          >
            <HiChevronLeft className="w-4 h-4" />
            Back to site
          </Link>
        </div>
      </motion.aside>
    </>
  );
}
