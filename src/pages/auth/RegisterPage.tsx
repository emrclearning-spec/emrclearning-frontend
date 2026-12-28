import React, { useState } from 'react';
import { ArrowRight, Building2, GraduationCap, KeyRound, Lock, Mail, ShieldCheck, User as UserIcon } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';
import { apiAuthService } from '../../services/api/authService';

export const RegisterPage: React.FC = () => {
  useDocumentTitle('Create Account — EMRC Learning Hub');
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState<'teacher' | 'student'>(
    searchParams.get('role') === 'student' ? 'student' : 'teacher'
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [school, setSchool] = useState('');
  const [subject, setSubject] = useState('');
  const [password, setPassword] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Full name, email, and password are required.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters for strong encryption.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiAuthService.sendRegistrationOtp(email, name);
      setOtpSent(true);
      setDevOtpHint(res.devPreviewOtp || '');
      setSuccess(`Verification OTP generated for ${email.trim().toLowerCase()}.`);
      showToast('Verification OTP sent to your email.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!otpCode.trim() || otpCode.trim().length < 6) {
      setError('Please enter the 6-digit verification OTP sent to your email.');
      return;
    }

    setLoading(true);
    try {
      await apiAuthService.verifyRegistrationOtp(email, otpCode);
      await apiAuthService.register({
        name,
        email,
        password,
        school: school || 'Osmania University, Hyderabad',
        subject: subject || (role === 'student' ? 'B.A. Sanskrit' : 'Classroom Teacher'),
        role,
        otpCode: otpCode.trim(),
      });
      setSuccess('Email verified & account created securely.');
      showToast('Account verified & created successfully!');
      navigate(`/login?role=${role}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify OTP or register.');
    } finally {
      setLoading(false);
    }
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
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {role === 'student' ? 'Create Student Account' : 'Create Teacher Account'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              {role === 'student'
                ? 'Access Sanskrit Academy OU & subject-wise degree videos'
                : 'Access Online, Offline & Live educator professional development'}
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-light-surface-container bg-light-surface-container-lowest p-6 sm:p-8 shadow-sm flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-2 rounded-md bg-light-surface p-1 border border-light-surface-container">
            <button
              type="button"
              onClick={() => setRole('teacher')}
              className={`rounded py-2 font-label text-label-md transition-colors ${
                role === 'teacher'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Teacher / Faculty
            </button>
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`rounded py-2 font-label text-label-md transition-colors ${
                role === 'student'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Student (Sanskrit)
            </button>
          </div>
          <form onSubmit={otpSent ? handleVerifyAndRegister : handleSendOtp} className="flex flex-col gap-4">
            {error && (
              <div className="rounded border border-light-error bg-light-error-container px-4 py-3 font-body text-body-sm text-light-on-error-container">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded border border-emerald-300 bg-emerald-50 px-4 py-3 font-body text-body-sm text-emerald-800">
                {success}{' '}
                <Link to="/login" className="font-label text-label-lg underline hover:text-emerald-900">
                  Sign in to the portal
                </Link>
                .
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

            <div className={role === 'student' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'grid grid-cols-1 gap-3'}>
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

              {role === 'student' && (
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
              )}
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

            {otpSent && (
              <div className="rounded-md border border-light-primary/40 bg-primary-50/50 p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary">
                    <ShieldCheck className="h-4 w-4" /> Enter 6-Digit Verification OTP
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtpCode('');
                      setDevOtpHint('');
                    }}
                    className="font-label text-label-sm text-light-outline hover:text-light-primary"
                  >
                    Edit Details
                  </button>
                </div>
                <div className="relative flex items-center">
                  <KeyRound className="h-4 w-4 text-light-outline absolute left-3.5 pointer-events-none" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-2.5 font-mono text-mono-md tracking-widest text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </div>
                {devOtpHint && (
                  <div className="flex items-center justify-between gap-2 rounded bg-white px-3 py-2 border border-light-primary/30">
                    <p className="font-mono text-[12px] text-light-primary">
                      Instant Verification Code: <strong>{devOtpHint}</strong>
                    </p>
                    <button
                      type="button"
                      onClick={() => setOtpCode(devOtpHint)}
                      className="rounded bg-light-primary-container px-2.5 py-1 font-label text-label-sm text-light-on-primary-container hover:bg-primary-200"
                    >
                      Auto-fill
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSendOtp()}
                  className="self-end font-label text-label-sm text-light-primary hover:underline"
                >
                  Resend OTP
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 disabled:opacity-60 transition-colors"
            >
              <span>
                {loading
                  ? otpSent
                    ? 'Verifying & Creating Account...'
                    : 'Sending Verification OTP...'
                  : otpSent
                    ? 'Verify OTP & Create Account'
                    : 'Send Verification OTP'}
              </span>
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
    </PublicLayout>
  );
};
