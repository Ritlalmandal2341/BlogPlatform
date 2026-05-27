/* eslint-disable react-hooks/refs */
'use client';

if (typeof window !== 'undefined') {
  const ReactDOM = require('react-dom');
  ReactDOM.findDOMNode = ReactDOM.findDOMNode || function (inst: unknown) {
    return inst;
  };
}

import { useRef, useEffect } from 'react';
import { Provider } from 'react-redux';
import { makeStore, AppStore } from './store';
import { getMe, clearUser } from './slices/authSlice';
import { Toaster } from 'react-hot-toast';

export default function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const storeRef = useRef<AppStore>(undefined);
  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  // Restore auth session on initial load
  useEffect(() => {
    storeRef.current?.dispatch(getMe());

    const handleUnauthorized = () => {
      localStorage.removeItem('token');
      storeRef.current?.dispatch(clearUser());
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  return (
    <Provider store={storeRef.current}>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '14px 20px',
            fontSize: '14px',
            fontFamily: 'Inter, system-ui, sans-serif',
            boxShadow: 'var(--shadow-lg)',
          },
          success: {
            iconTheme: {
              primary: '#10B981',
              secondary: '#FFFFFF',
            },
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: '#FFFFFF',
            },
          },
        }}
      />
    </Provider>
  );
}
