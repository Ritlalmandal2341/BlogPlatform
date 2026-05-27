import type { Metadata } from 'next';

interface SeoOptions {
  title: string;
  description: string;
  image?: string;
  url?: string;
  type?: string;
}

const SITE_NAME = 'BlogPlatform';
const DEFAULT_DESCRIPTION = 'Discover, read, and share insightful articles on technology, design, and more.';
const DEFAULT_IMAGE = '/og-image.png';

export const generateSeoMetadata = ({
  title,
  description,
  image = DEFAULT_IMAGE,
  url = '',
  type = 'website',
}: SeoOptions): Metadata => {
  const fullTitle = `${title} | ${SITE_NAME}`;

  return {
    title: fullTitle,
    description,
    openGraph: {
      title: fullTitle,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      url,
      siteName: SITE_NAME,
      type: type as 'website' | 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
    alternates: {
      canonical: url,
    },
  };
};

export const defaultMetadata: Metadata = {
  title: `${SITE_NAME} | Modern Blogging`,
  description: DEFAULT_DESCRIPTION,
  keywords: ['blog', 'articles', 'technology', 'design', 'programming', 'writing'],
  authors: [{ name: SITE_NAME }],
  openGraph: {
    title: `${SITE_NAME} | Modern Blogging`,
    description: DEFAULT_DESCRIPTION,
    images: [{ url: DEFAULT_IMAGE, width: 1200, height: 630 }],
    siteName: SITE_NAME,
    type: 'website',
  },
};
