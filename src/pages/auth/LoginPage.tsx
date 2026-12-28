import React, { useState } from 'react';
import { ArrowRight, GraduationCap, Lock, Mail, RotateCcw, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';
import { UserRole } from '../../types';
import { resetAllDemoStorage } from '../../utils/storage';

export const LoginPage: React.FC<{ defaultRole?: UserRole }> = ({ defaultRole }) => {
  useDocumentTitle('Sign In — EMRC Learning Hub');
  const { login, loginWithDemoRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRoleParam = (searchParams.get('role') as UserRole) || defaultRole || 'teacher';
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRoleParam);
  const initialRole = selectedRole;
  const redirectTarget = searchParams.get('redirect');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter both your email and password.');
      return;
    }
    setLoading(true);
    try {
      const logged = await login(email, password);
      showToast(`Signed in as ${logged.name}`);
      const defaultDest =
        logged.role === 'admin'
          ? '/admin/dashboard'
          : logged.role === 'teacher_admin'
          ? '/teacher-admin/qa'
          : logged.role === 'student'
          ? '/student/dashboard'
          : '/teacher/dashboard';
      const safeRedirect =
        redirectTarget && redirectTarget.startsWith(`/${logged.role}`) ? redirectTarget : defaultDest;
      navigate(safeRedirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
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
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="rounded border border-light-error bg-light-error-container px-4 py-3 font-body text-body-sm text-light-on-error-container">
                {error}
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

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">Password</span>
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

            <button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 disabled:opacity-60 transition-colors"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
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
