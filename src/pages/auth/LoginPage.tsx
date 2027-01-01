import React, { useState } from 'react';
import { ArrowRight, GraduationCap, Lock, Mail, RotateCcw, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';
import { apiAuthService } from '../../services/api/authService';
import { UserRole } from '../../types';
import { resetAllDemoStorage } from '../../utils/storage';

export const LoginPage: React.FC<{ defaultRole?: UserRole }> = ({ defaultRole }) => {
  useDocumentTitle('Sign In — EMRC Learning Hub');
  const { login, loginWithOtp, loginWithDemoRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRoleParam = (searchParams.get('role') as UserRole) || defaultRole || 'teacher';
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRoleParam);
  const initialRole = selectedRole;
  const redirectTarget = searchParams.get('redirect');

  const [authMode, setAuthMode] = useState<'password' | 'otp' | 'forgot'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const navigateAfterLogin = (loggedRole: UserRole) => {
    const defaultDest =
      loggedRole === 'admin'
        ? '/admin/dashboard'
        : loggedRole === 'teacher_admin'
        ? '/teacher-admin/qa'
        : loggedRole === 'student'
        ? '/student/dashboard'
        : '/teacher/dashboard';
    const safeRedirect =
      redirectTarget && redirectTarget.startsWith(`/${loggedRole}`) ? redirectTarget : defaultDest;
    navigate(safeRedirect);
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
      setSuccessMsg(`Verification OTP sent to ${email.trim().toLowerCase()}.`);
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
        showToast(`Signed in as ${logged.name}`);
        navigateAfterLogin(logged.role);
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
        setError('Please enter the 6-digit OTP sent to your email.');
        return;
      }
      setLoading(true);
      try {
        const logged = await loginWithOtp(email, otpCode);
        showToast(`Signed in as ${logged.name}`);
        navigateAfterLogin(logged.role);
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
      setError('Please enter the 6-digit OTP sent to your email.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      await apiAuthService.resetPasswordWithOtp(email, otpCode, newPassword);
      showToast('Password updated! Please sign in with your new password.');
      switchMode('password');
      setSuccessMsg('Password changed successfully. You can now sign in.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    setLoading(true);
    try {
      const logged = await loginWithDemoRole(role);
      showToast(
        `Signed in as ${logged.name} (${role === 'admin' ? 'Admin' : role === 'teacher_admin' ? 'Teacher Admin' : role === 'student' ? 'Student' : 'Teacher'})`
      );
      const defaultDest =
        role === 'admin'
          ? '/admin/dashboard'
          : role === 'teacher_admin'
          ? '/teacher-admin/qa'
          : role === 'student'
          ? '/student/dashboard'
          : '/teacher/dashboard';
      const safeRedirect =
        redirectTarget && redirectTarget.startsWith(`/${role}`) ? redirectTarget : defaultDest;
      navigate(safeRedirect);
    } finally {
      setLoading(false);
    }
  };

  const handleResetDemo = () => {
    resetAllDemoStorage();
    showToast('Demo localStorage reset to initial dataset.', 'info');
  };

  return (
    <PublicLayout showSearch={false}>
      <div className="flex-1 bg-gradient-to-br from-primary-50/70 via-light-surface to-light-tertiary-container/30 flex flex-col justify-center py-12 px-4 sm:px-6">
        <div className="animate-fade-in-up mx-auto w-full max-w-md flex flex-col gap-6">
        <div className="text-center flex flex-col items-center gap-3">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-light-primary text-light-on-primary shadow-sm">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-headline-md text-light-on-surface">EMRC Learning Hub</span>
          </Link>
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">Sign in to EMRC Learning Hub</h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              {initialRole === 'admin'
                ? 'Admin Portal'
                : initialRole === 'student'
                  ? 'Student Learning Portal'
                  : 'Teacher Training Management Platform'}
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-light-surface-container bg-light-surface-container-lowest p-6 sm:p-8 shadow-sm flex flex-col gap-6">
          {initialRole !== 'admin' && (
            <div className="grid grid-cols-2 rounded-lg border border-light-surface-container bg-light-surface p-1">
              <button
                type="button"
                onClick={() => setSelectedRole('teacher')}
                className={`rounded-md py-2 font-label text-label-md transition-colors ${
                  selectedRole === 'teacher'
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Teacher Login
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('student')}
                className={`rounded-md py-2 font-label text-label-md transition-colors ${
                  selectedRole === 'student'
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Student Login
              </button>
            </div>
          )}
          <div className="grid grid-cols-2 rounded-lg border border-light-surface-container bg-light-surface p-1 text-xs">
            <button
              type="button"
              onClick={() => switchMode('password')}
              className={`rounded-md py-1.5 font-label transition-colors ${
                authMode === 'password'
                  ? 'bg-white text-light-primary shadow-sm font-semibold'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Password Sign In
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

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="rounded border border-light-error bg-light-error-container px-4 py-3 font-body text-body-sm text-light-on-error-container">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="rounded border border-emerald-300 bg-emerald-50 px-4 py-3 font-body text-body-sm text-emerald-900">
                {successMsg}
                {devOtpHint && (
                  <span className="block mt-1 font-mono font-semibold">
                    Dev OTP Preview: {devOtpHint}
                  </span>
                )}
              </div>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">
                {initialRole === 'admin'
                  ? 'Admin Email'
                  : initialRole === 'student'
                    ? 'Student Email'
                    : 'Work Email'}
              </span>
              <div className="relative flex items-center">
                <Mail className="h-4 w-4 text-light-outline absolute left-3.5 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@school.edu"
                  className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>
            </label>

            {authMode === 'password' && (
              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-light-on-surface">Password</span>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock className="h-4 w-4 text-light-outline absolute left-3.5 pointer-events-none" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-100"
                  />
                </div>
              </label>
            )}

            {(authMode === 'otp' || authMode === 'forgot') && otpSent && (
              <>
                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-lg text-light-on-surface">6-Digit OTP</span>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={loading}
                      className="font-label text-label-sm text-light-primary hover:underline"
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
                    className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-body-md tracking-widest text-light-on-surface focus:border-light-primary focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-100"
                  />
                </label>

                {authMode === 'forgot' && (
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">
                      New Password (min 8 characters)
                    </span>
                    <div className="relative flex items-center">
                      <Lock className="h-4 w-4 text-light-outline absolute left-3.5 pointer-events-none" />
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-100"
                      />
                    </div>
                  </label>
                )}
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 disabled:opacity-60 transition-colors"
            >
              <span>
                {loading
                  ? 'Please wait...'
                  : authMode === 'password'
                  ? 'Sign In'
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
                className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary text-center"
              >
                Back to Password Sign In
              </button>
            )}
          </form>

          {/* One-click Demo Accounts */}
          <div className="border-t border-light-surface-container-low pt-5 flex flex-col gap-3">
            <p className="font-label text-label-md text-light-on-surface-variant text-center">
              Quick Demo Access (Phase 1)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleDemoLogin('teacher')}
                className="flex flex-col items-start gap-1 rounded-md border border-light-outline-variant bg-light-surface p-3 text-left hover:border-light-primary hover:bg-light-primary-container/30 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary">
                  <GraduationCap className="h-4 w-4" /> Teacher Demo
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Dr. Kavitha Rao
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('student')}
                className="flex flex-col items-start gap-1 rounded-md border border-light-outline-variant bg-light-surface p-3 text-left hover:border-light-tertiary hover:bg-light-tertiary-container/30 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-tertiary">
                  <GraduationCap className="h-4 w-4" /> Student Demo
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Arjun · Sanskrit
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('admin')}
                className="flex flex-col items-start gap-1 rounded-md border border-light-outline-variant bg-light-surface p-3 text-left hover:border-light-secondary hover:bg-light-secondary-container/30 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary">
                  <ShieldCheck className="h-4 w-4" /> Admin Demo
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Dr. J. Upendar
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('teacher_admin')}
                className="flex flex-col items-start gap-1 rounded-md border border-light-outline-variant bg-light-surface p-3 text-left hover:border-light-primary hover:bg-light-primary-container/30 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary">
                  <ShieldCheck className="h-4 w-4" /> Teacher Admin (Q&A)
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Prof. Patrick Anthony
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-body-sm font-body text-light-on-surface-variant pt-1">
            {initialRole !== 'admin' && (
              <span>
                {initialRole === 'student' ? 'New student?' : 'New educator?'}{' '}
                <Link
                  to={initialRole === 'student' ? '/register?role=student' : '/register?role=teacher'}
                  className="font-label text-label-lg text-light-primary hover:underline"
                >
                  {initialRole === 'student' ? 'Register as Student' : 'Register as Teacher'}
                </Link>
              </span>
            )}
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1 font-label text-label-md text-light-outline hover:text-light-primary"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Data</span>
            </button>
          </div>
        </div>

        <p className="text-center font-body text-body-sm text-light-outline">
          <Link to="/" className="hover:text-light-primary">
            ← Return to Public Training Storefront
          </Link>
        </p>
      </div>
    </div>
    </PublicLayout>
  );
};
