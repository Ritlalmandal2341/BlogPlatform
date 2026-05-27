'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { HiMail, HiArrowLeft, HiCheckCircle } from 'react-icons/hi';
import OtpInput from '@/components/ui/OtpInput';
import Button from '@/components/ui/Button';
import * as authService from '@/services/authService';
import { showToast } from '@/components/ui/Toast';
import { useAppDispatch } from '@/store/hooks';
import { setUser } from '@/store/slices/authSlice';

function VerifyOtpContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const type = searchParams.get('type') || 'registration';
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);

  const handleOtpComplete = async (otp: string) => {
    setLoading(true);
    setError('');
    try {
      if (type === 'registration') {
        const response = await authService.verifyOtp({ email, otp });
        if (response.data.success && response.data.data.user) {
          dispatch(setUser(response.data.data.user));
        }
        setVerified(true);
        showToast('success', 'Email verified successfully!');
        setTimeout(() => router.push('/dashboard'), 2000);
      }
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } } };
      setError(errObj.response?.data?.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    try {
      await authService.sendOtp({ email });
      showToast('success', 'New OTP sent to your email!');
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } } };
      showToast('error', errObj.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  if (!email) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-4">Invalid Request</h1>
          <p className="text-[var(--text-secondary)] mb-6">No email address provided.</p>
          <Link href="/register"><Button variant="primary">Go to Register</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        {!verified ? (
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-8 shadow-lg">
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center">
                <HiMail className="w-8 h-8 text-primary-500" />
              </div>
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">Verify Your Email</h1>
              <p className="mt-2 text-[var(--text-secondary)]">
                We&apos;ve sent a 6-digit code to{' '}
                <strong className="text-[var(--text-primary)]">{email}</strong>
              </p>
            </div>

            <OtpInput onComplete={handleOtpComplete} error={error} />

            {loading && (
              <div className="flex justify-center mt-6">
                <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            <div className="text-center mt-6">
              <p className="text-sm text-[var(--text-secondary)] mb-2">Didn&apos;t receive the code?</p>
              <Button variant="ghost" size="sm" loading={resending} onClick={handleResend}>
                Resend OTP
              </Button>
            </div>

            <Link href="/register" className="flex items-center justify-center gap-2 mt-6 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
              <HiArrowLeft className="w-4 h-4" /> Back to register
            </Link>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-8 shadow-lg text-center"
          >
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.2 }}>
              <HiCheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
            </motion.div>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Email Verified!</h2>
            <p className="text-[var(--text-secondary)]">Redirecting to your dashboard...</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <VerifyOtpContent />
    </Suspense>
  );
}
