'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { HiUser, HiMail, HiLockClosed, HiAtSymbol, HiArrowRight } from 'react-icons/hi';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import * as authService from '@/services/authService';
import { showToast } from '@/components/ui/Toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', username: '', password: '' });
  const [usernameManual, setUsernameManual] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [agreed, setAgreed] = useState(false);
  const router = useRouter();

  const handleNameChange = (val: string) => {
    const nextUsername = usernameManual 
      ? form.username 
      : val.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 30);
    setForm({ ...form, name: val, username: nextUsername });
  };

  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { width: '0%', color: 'bg-secondary-300', label: '' };
    if (pwd.length < 6) return { width: '25%', color: 'bg-red-500', label: 'Weak' };
    if (pwd.length < 8) return { width: '50%', color: 'bg-accent-500', label: 'Fair' };
    if (/(?=.*[A-Z])(?=.*\d)/.test(pwd)) return { width: '100%', color: 'bg-green-500', label: 'Strong' };
    return { width: '75%', color: 'bg-primary-500', label: 'Good' };
  };

  const strength = getPasswordStrength(form.password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.name || !form.email || !form.username || !form.password) {
      setError('Please fill in all fields');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (!agreed) {
      setError('Please agree to the Terms of Service');
      return;
    }

    setLoading(true);
    try {
      await authService.register(form);
      showToast('success', 'Account created! Please verify your email.');
      router.push(`/verify-otp?email=${encodeURIComponent(form.email)}&type=registration`);
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } } };
      setError(errObj.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex">
      {/* Left - Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Create Account</h1>
          <p className="text-[var(--text-secondary)] mb-8">
            Already have an account?{' '}
            <Link href="/login" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">Sign in</Link>
          </p>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Full Name" placeholder="John Doe" icon={<HiUser className="w-5 h-5" />} value={form.name} onChange={(e) => handleNameChange(e.target.value)} />
            <Input label="Email" type="email" placeholder="you@example.com" icon={<HiMail className="w-5 h-5" />} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Username" placeholder="johndoe" icon={<HiAtSymbol className="w-5 h-5" />} value={form.username} onChange={(e) => { setUsernameManual(true); setForm({ ...form, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') }); }} />
            <div>
              <Input label="Password" type="password" placeholder="Create a strong password" icon={<HiLockClosed className="w-5 h-5" />} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              {form.password && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex-1 h-1.5 bg-secondary-200 dark:bg-secondary-700 rounded-full overflow-hidden mr-3">
                      <motion.div initial={{ width: 0 }} animate={{ width: strength.width }} className={`h-full rounded-full ${strength.color}`} transition={{ duration: 0.3 }} />
                    </div>
                    <span className={`text-xs font-medium ${strength.color.replace('bg-', 'text-')}`}>{strength.label}</span>
                  </div>
                </div>
              )}
            </div>

            <label className="flex items-start gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-[var(--border)] text-primary-600 focus:ring-primary-500"
              />
              <span>I agree to the Terms of Service and Privacy Policy</span>
            </label>

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading} icon={<HiArrowRight className="w-4 h-4" />} iconPosition="right">
              Create Account
            </Button>
          </form>
        </motion.div>
      </div>

      {/* Right - Decorative */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-bl from-accent-500 via-primary-600 to-primary-800 items-center justify-center p-12">
        <div className="absolute top-20 left-20 w-72 h-72 bg-white/5 rounded-full" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-white/5 rounded-full" />
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }} className="relative z-10 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Join Our Community</h2>
          <p className="text-primary-200 text-lg max-w-sm">Start sharing your ideas with thousands of readers worldwide. Your voice matters.</p>
        </motion.div>
      </div>
    </div>
  );
}
