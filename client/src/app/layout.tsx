import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import StoreProvider from '@/store/Provider';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

import Script from 'next/script';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'BlogPlatform | Modern Blogging',
  description:
    'Discover, read, and share insightful articles on technology, design, and more. A modern blogging platform built for creators.',
  keywords: ['blog', 'articles', 'technology', 'design', 'programming', 'writing', 'community'],
  authors: [{ name: 'BlogPlatform' }],
  openGraph: {
    title: 'BlogPlatform | Modern Blogging',
    description: 'Discover, read, and share insightful articles on technology, design, and more.',
    siteName: 'BlogPlatform',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className={`${inter.variable} font-sans min-h-screen flex flex-col`}>
        <Script
          id="theme-toggle"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
        <StoreProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
