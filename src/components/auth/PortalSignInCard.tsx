import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, GraduationCap, Lock, Mail, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiAuthService } from '../../services/api/authService';

interface PortalSignInCardProps {
  portalRole: 'teacher' | 'student';
  redirectTo?: string;
}

export const PortalSignInCard: React.FC<PortalSignInCardProps> = ({ portalRole, redirectTo }) => {
  const { login, loginWithOtp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [authMode, setAuthMode] = useState<'password' | 'otp' | 'forgot'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const isStudent = portalRole === 'student';

  const navigateLogged = (logged: { name: string; role: string }) => {
    showToast(`Signed in as ${logged.name}`);
    const defaultDest =
      logged.role === 'admin'
        ? '/admin/dashboard'
        : logged.role === 'teacher_admin'
        ? '/teacher-admin/qa'
        : logged.role === 'student'
        ? '/student/dashboard'
        : '/teacher/dashboard';
    navigate(redirectTo || defaultDest);
  };

  const switchMode = (nextMode: 'password' | 'otp' | 'forgot') => {
    setAuthMode(nextMode);
    setError('');
    setSuccessMsg('');
    setOtpSent(false);
    setOtpCode('');
    setNewPassword('');
    setDevOtpHint('');
  };

  const handleSendOtp = async () => {
    setError('');
    setSuccessMsg('');
    if (!email.trim()) {
      setError('Please enter your email address first.');
      return;
    }
    setLoading(true);
    try {
      const res =
        authMode === 'forgot'
          ? await apiAuthService.sendForgotPasswordOtp(email)
          : await apiAuthService.sendLoginOtp(email);
      setOtpSent(true);
      setDevOtpHint(res.devPreviewOtp || '');
      setSuccessMsg(`OTP sent to ${email.trim().toLowerCase()}.`);
      showToast('OTP sent to your email.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (authMode === 'password') {
      if (!email.trim() || !password.trim()) {
        setError('Please enter both your email and password.');
        return;
      }
      setLoading(true);
      try {
        const logged = await login(email, password);
        navigateLogged(logged);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to sign in.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (authMode === 'otp') {
      if (!otpSent) {
        await handleSendOtp();
        return;
      }
      if (!otpCode.trim() || otpCode.trim().length < 6) {
        setError('Please enter the 6-digit OTP.');
        return;
      }
      setLoading(true);
      try {
        const logged = await loginWithOtp(email, otpCode);
        navigateLogged(logged);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Invalid or expired OTP.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!otpSent) {
      await handleSendOtp();
      return;
    }
    if (!otpCode.trim() || otpCode.trim().length < 6) {
      setError('Please enter the 6-digit OTP.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      await apiAuthService.resetPasswordWithOtp(email, otpCode, newPassword);
      showToast('Password updated! Please sign in.');
      switchMode('password');
      setSuccessMsg('Password changed successfully. Sign in now.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest p-6 shadow-md">
      <div className="flex items-center gap-3 mb-4">
        <span
          className={`inline-flex h-10 w-10 items-center justify-center rounded-lg text-white ${
            isStudent ? 'bg-light-tertiary' : 'bg-light-primary'
          }`}
        >
          {isStudent ? <Sparkles className="h-5 w-5" /> : <GraduationCap className="h-5 w-5" />}
        </span>
        <div>
          <h3 className="font-headline text-title-lg text-light-on-surface">
            {isStudent ? 'Student Portal Sign In' : 'Teacher Portal Sign In'}
          </h3>
          <p className="font-body text-body-xs text-light-on-surface-variant">
            {isStudent
              ? 'Access OU Sanskrit courses, video lessons & live sessions'
              : 'Access faculty training modules, certificates & live workshops'}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-3 rounded border border-error/40 bg-error-container/40 px-3 py-2 font-body text-body-sm text-error">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="mb-3 rounded border border-emerald-300 bg-emerald-50 px-3 py-2 font-body text-body-sm text-emerald-900">
          {successMsg}
          {devOtpHint && (
            <span className="block mt-1 font-mono font-semibold">Dev OTP: {devOtpHint}</span>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 rounded-lg border border-light-surface-container bg-light-surface p-0.5 mb-3 text-xs">
        <button
          type="button"
          onClick={() => switchMode('password')}
          className={`rounded-md py-1.5 font-label transition-colors ${
            authMode === 'password'
              ? 'bg-white text-light-primary shadow-sm font-semibold'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          Password
        </button>
        <button
          type="button"
          onClick={() => switchMode('otp')}
          className={`rounded-md py-1.5 font-label transition-colors ${
            authMode === 'otp'
              ? 'bg-white text-light-primary shadow-sm font-semibold'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          Login with OTP
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-on-surface">Email Address</span>
          <div className="relative flex items-center">
            <Mail className="pointer-events-none absolute left-3 h-4 w-4 text-light-on-surface-variant" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isStudent ? 'student@osmania.ac.in' : 'faculty@osmania.ac.in'}
              className="w-full rounded border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </div>
        </label>

        {authMode === 'password' && (
          <label className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface">Password</span>
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="font-label text-label-xs text-light-primary hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative flex items-center">
              <Lock className="pointer-events-none absolute left-3 h-4 w-4 text-light-on-surface-variant" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded border border-light-outline-variant bg-light-surface pl-9 pr-9 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 text-light-on-surface-variant hover:text-light-on-surface"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>
        )}

        {(authMode === 'otp' || authMode === 'forgot') && otpSent && (
          <>
            <label className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface">6-Digit OTP</span>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={loading}
                  className="font-label text-label-xs text-light-primary hover:underline"
                >
                  Resend OTP
                </button>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="Enter 6-digit code"
                className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-body-sm tracking-widest text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>

            {authMode === 'forgot' && (
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">New Password</span>
                <div className="relative flex items-center">
                  <Lock className="pointer-events-none absolute left-3 h-4 w-4 text-light-on-surface-variant" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full rounded border border-light-outline-variant bg-light-surface pl-9 pr-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </div>
              </label>
            )}
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-1 inline-flex items-center justify-center gap-2 rounded bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800 disabled:opacity-60 transition-colors"
        >
          <span>
            {loading
              ? 'Please wait...'
              : authMode === 'password'
              ? isStudent
                ? 'Sign In to Student Portal'
                : 'Sign In to Teacher Portal'
              : !otpSent
              ? 'Send OTP to Email'
              : authMode === 'otp'
              ? 'Verify OTP & Sign In'
              : 'Verify OTP & Change Password'}
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>

        {authMode === 'forgot' && (
          <button
            type="button"
            onClick={() => switchMode('password')}
            className="font-label text-label-xs text-light-on-surface-variant hover:text-light-primary text-center"
          >
            Back to Password Sign In
          </button>
        )}
      </form>

      <div className="mt-4 pt-3 border-t border-light-surface-container flex items-center justify-between text-body-xs text-light-on-surface-variant">
        <span>New {isStudent ? 'student' : 'educator'}?</span>
        <Link
          to={`/register?role=${portalRole}`}
          className="font-label text-label-md text-light-primary hover:underline"
        >
          Create {isStudent ? 'Student' : 'Teacher'} Account →
        </Link>
      </div>
    </div>
  );
};
