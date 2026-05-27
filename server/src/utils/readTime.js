/**
 * Calculate estimated reading time from content.
 * Strips HTML tags, counts words, and divides by 200 WPM.
 * @param {string} content - Blog content (may contain HTML)
 * @returns {number} Estimated read time in minutes (minimum 1)
 */
const calculateReadTime = (content) => {
  if (!content) return 1;

  // Strip HTML tags
  const plainText = content.replace(/<[^>]*>/g, '');

  // Count words (split by whitespace, filter empty strings)
  const wordCount = plainText
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;

  // Average reading speed: 200 words per minute
  const readTime = Math.ceil(wordCount / 200);

  return Math.max(readTime, 1);
};

module.exports = { calculateReadTime };
