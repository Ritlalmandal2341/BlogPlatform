import api from './api';

export const register = (data: { name: string; email: string; username: string; password: string }) =>
  api.post('/auth/register', data);

export const login = (data: { email: string; password: string }) =>
  api.post('/auth/login', data);

export const logout = () =>
  api.post('/auth/logout');

export const sendOtp = (data: { email: string }) =>
  api.post('/auth/send-otp', data);

export const verifyOtp = (data: { email: string; otp: string }) =>
  api.post('/auth/verify-otp', data);

export const forgotPassword = (data: { email: string }) =>
  api.post('/auth/forgot-password', data);

export const verifyForgotOtp = (data: { email: string; otp: string }) =>
  api.post('/auth/verify-forgot-otp', data);

export const resetPassword = (data: { email: string; otp: string; newPassword: string }) =>
  api.post('/auth/reset-password', data);

export const getMe = () =>
  api.get('/auth/me');
