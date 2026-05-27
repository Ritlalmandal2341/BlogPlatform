import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';

export const formatDate = (date: string): string => {
  const parsed = parseISO(date);
  if (!isValid(parsed)) return 'Invalid date';
  return format(parsed, 'MMM dd, yyyy');
};

export const formatRelative = (date: string): string => {
  const parsed = parseISO(date);
  if (!isValid(parsed)) return 'Invalid date';
  return format(parsed, 'MMMM dd, yyyy \'at\' h:mm a');
};

export const timeAgo = (date: string): string => {
  const parsed = parseISO(date);
  if (!isValid(parsed)) return 'Invalid date';
  return formatDistanceToNow(parsed, { addSuffix: true });
};
