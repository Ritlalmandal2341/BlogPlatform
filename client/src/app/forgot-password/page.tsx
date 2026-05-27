'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { HiMail, HiArrowLeft, HiCheckCircle, HiLockClosed } from 'react-icons/hi';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import OtpInput from '@/components/ui/OtpInput';
import * as authService from '@/services/authService';
import { showToast } from '@/components/ui/Toast';

type Step = 'email' | 'otp' | 'reset' | 'success';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { setError('Please enter your email'); return; }
    setLoading(true);
    setError('');
    try {
      await authService.forgotPassword({ email });
      showToast('success', 'OTP sent to your email!');
      setStep('otp');
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } } };
      setError(errObj.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (otpValue: string) => {
    setOtp(otpValue);
    setLoading(true);
    setError('');
    try {
      await authService.verifyForgotOtp({ email, otp: otpValue });
      showToast('success', 'OTP verified!');
      setStep('reset');
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } } };
      setError(errObj.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (newPassword !== confirmPassword) { setError('Passwords do not match'); return; }
    setLoading(true);
    setError('');
    try {
      await authService.resetPassword({ email, otp, newPassword });
      showToast('success', 'Password reset successfully!');
      setStep('success');
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } } };
      setError(errObj.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <AnimatePresence mode="wait">
          {/* Step 1: Email */}
          {step === 'email' && (
            <motion.div key="email" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }}
              className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-8 shadow-lg"
            >
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center">
                  <HiMail className="w-8 h-8 text-primary-500" />
                </div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Forgot Password?</h1>
                <p className="mt-2 text-[var(--text-secondary)]">No worries, we&apos;ll send you a reset code.</p>
              </div>
              {error && <p className="mb-4 text-sm text-red-500 text-center">{error}</p>}
              <form onSubmit={handleSendOtp} className="space-y-5">
                <Input label="Email Address" type="email" placeholder="you@example.com" icon={<HiMail className="w-5 h-5" />} value={email} onChange={(e) => setEmail(e.target.value)} />
                <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>Send Reset Code</Button>
              </form>
              <Link href="/login" className="flex items-center justify-center gap-2 mt-6 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                <HiArrowLeft className="w-4 h-4" /> Back to login
              </Link>
            </motion.div>
          )}

          {/* Step 2: OTP */}
          {step === 'otp' && (
            <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-8 shadow-lg"
            >
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-accent-50 dark:bg-accent-900/20 flex items-center justify-center">
                  <HiMail className="w-8 h-8 text-accent-500" />
                </div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Enter Reset Code</h1>
                <p className="mt-2 text-[var(--text-secondary)]">
                  We sent a code to <strong className="text-[var(--text-primary)]">{email}</strong>
                </p>
              </div>
              <OtpInput onComplete={handleVerifyOtp} error={error} />
              {loading && (
                <div className="flex justify-center mt-4">
                  <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              <button onClick={() => { setStep('email'); setError(''); }} className="flex items-center justify-center gap-2 mt-6 mx-auto text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                <HiArrowLeft className="w-4 h-4" /> Change email
              </button>
            </motion.div>
          )}

          {/* Step 3: Reset Password */}
          {step === 'reset' && (
            <motion.div key="reset" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-8 shadow-lg"
            >
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center">
                  <HiLockClosed className="w-8 h-8 text-green-500" />
                </div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Set New Password</h1>
                <p className="mt-2 text-[var(--text-secondary)]">Choose a strong password for your account.</p>
              </div>
              {error && <p className="mb-4 text-sm text-red-500 text-center">{error}</p>}
              <form onSubmit={handleResetPassword} className="space-y-5">
                <Input label="New Password" type="password" placeholder="Enter new password" icon={<HiLockClosed className="w-5 h-5" />} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                <Input label="Confirm Password" type="password" placeholder="Confirm new password" icon={<HiLockClosed className="w-5 h-5" />} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>Reset Password</Button>
              </form>
            </motion.div>
          )}

          {/* Step 4: Success */}
          {step === 'success' && (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-8 shadow-lg text-center"
            >
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.2 }}>
                <HiCheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
              </motion.div>
              <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Password Reset!</h2>
              <p className="text-[var(--text-secondary)] mb-6">You can now login with your new password.</p>
              <Button variant="primary" size="lg" onClick={() => router.push('/login')}>Go to Login</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
