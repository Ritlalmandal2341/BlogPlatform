export const truncate = (text: string, length: number = 150): string => {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.slice(0, length).trim() + '...';
};
