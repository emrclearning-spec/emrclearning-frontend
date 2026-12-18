import React, { useState } from 'react';
import { ArrowRight, Building2, GraduationCap, Lock, Mail, User as UserIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export const RegisterPage: React.FC = () => {
  useDocumentTitle('Create Teacher Account — OU Learning Hub');
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [school, setSchool] = useState('');
  const [subject, setSubject] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Full name, email, and password are required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const created = await register({
        name,
        email,
        password,
        school: school || 'Lincoln District School',
        subject: subject || 'Classroom Teacher',
      });
      showToast(`Welcome to OU Learning Hub, ${created.name}!`);
      navigate('/teacher/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-surface flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="mx-auto w-full max-w-md flex flex-col gap-6">
        <div className="text-center flex flex-col items-center gap-3">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-light-primary text-light-on-primary shadow-sm">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-headline-md text-light-on-surface">OU Learning Hub</span>
          </Link>
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">Create Teacher Account</h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Access Online, Offline & Live educator professional development
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-light-surface-container bg-light-surface-container-lowest p-6 sm:p-8 shadow-sm flex flex-col gap-5">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="rounded border border-light-error bg-light-error-container px-4 py-3 font-body text-body-sm text-light-on-error-container">
                {error}
              </div>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">Full Name</span>
              <div className="relative flex items-center">
                <UserIcon className="h-4 w-4 text-light-outline absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Taylor"
                  className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">Educator Email</span>
              <div className="relative flex items-center">
                <Mail className="h-4 w-4 text-light-outline absolute left-3.5 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan.taylor@school.edu"
                  className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">School / District</span>
                <div className="relative flex items-center">
                  <Building2 className="h-4 w-4 text-light-outline absolute left-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="Oakridge High"
                    className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:bg-light-surface-container-lowest focus:outline-none"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">Grade / Subject</span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="STEM · Grades 6-8"
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:bg-light-surface-container-lowest focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">Password</span>
              <div className="relative flex items-center">
                <Lock className="h-4 w-4 text-light-outline absolute left-3.5 pointer-events-none" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 disabled:opacity-60 transition-colors"
            >
              <span>{loading ? 'Creating Account...' : 'Register as Teacher'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="text-center font-body text-body-sm text-light-on-surface-variant">
            Already registered?{' '}
            <Link to="/login" className="font-label text-label-lg text-light-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
