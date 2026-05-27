const OTP_EXPIRY_MINUTES = 5;
const OTP_LENGTH = 6;
const MAX_OTP_ATTEMPTS = 5;
const ITEMS_PER_PAGE = 12;

const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
};

const BLOG_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
};

const REPORT_STATUS = {
  PENDING: 'pending',
  REVIEWED: 'reviewed',
  RESOLVED: 'resolved',
};

const LIKE_TARGET_TYPES = {
  BLOG: 'blog',
  COMMENT: 'comment',
};

module.exports = {
  OTP_EXPIRY_MINUTES,
  OTP_LENGTH,
  MAX_OTP_ATTEMPTS,
  ITEMS_PER_PAGE,
  USER_ROLES,
  BLOG_STATUS,
  REPORT_STATUS,
  LIKE_TARGET_TYPES,
};
