import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, GraduationCap, Lock, Mail, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface PortalSignInCardProps {
  portalRole: 'teacher' | 'student';
  redirectTo?: string;
}

export const PortalSignInCard: React.FC<PortalSignInCardProps> = ({ portalRole, redirectTo }) => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isStudent = portalRole === 'student';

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
      navigate(redirectTo || defaultDest);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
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

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-on-surface">Password</span>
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

        <button
          type="submit"
          disabled={loading}
          className="mt-1 inline-flex items-center justify-center gap-2 rounded bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800 disabled:opacity-60 transition-colors"
        >
          <span>{loading ? 'Signing in...' : isStudent ? 'Sign In to Student Portal' : 'Sign In to Teacher Portal'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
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
