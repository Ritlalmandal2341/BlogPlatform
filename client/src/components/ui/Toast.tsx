'use client';

import toast from 'react-hot-toast';

type ToastType = 'success' | 'error' | 'info' | 'warning';

export const showToast = (type: ToastType, message: string) => {
  switch (type) {
    case 'success':
      toast.success(message);
      break;
    case 'error':
      toast.error(message);
      break;
    case 'warning':
      toast(message, {
        icon: '⚠️',
        style: {
          borderLeft: '4px solid #F59E0B',
        },
      });
      break;
    case 'info':
    default:
      toast(message, {
        icon: 'ℹ️',
        style: {
          borderLeft: '4px solid #3B82F6',
        },
      });
      break;
  }
};
