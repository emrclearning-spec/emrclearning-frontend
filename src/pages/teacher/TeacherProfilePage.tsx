import React, { useEffect, useState } from 'react';
import { Award, Building2, CheckCircle2, Mail, Save } from 'lucide-react';
import { LoadingState } from '../../components/ui/LoadingState';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PortalLayout } from '../../layouts/PortalLayout';
import { services } from '../../services';
import { Course, Enrollment } from '../../types';

export const TeacherProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  useDocumentTitle(
    user?.role === 'student'
      ? 'Student Profile & Certificates — EMRC Learning Hub'
      : 'Teacher Profile & Certificates — EMRC Learning Hub'
  );
  const { showToast } = useToast();

  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState(user?.name || '');
  const [school, setSchool] = useState(user?.school || '');
  const [subject, setSubject] = useState(user?.subject || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [pdHoursTarget, setPdHoursTarget] = useState(user?.pdHoursTarget || 40);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setSchool(user.school);
    setSubject(user.subject);
    setBio(user.bio);
    setPdHoursTarget(user.pdHoursTarget);

    Promise.all([services.courses.getAll(), services.enrollments.getByTeacher(user.id)]).then(([c, e]) => {
      setCourses(c);
      setEnrollments(e);
      setLoading(false);
    });
  }, [user]);

  if (loading || !user) {
    return (
      <PortalLayout>
        <LoadingState />
      </PortalLayout>
    );
  }

  const completedEnrollments = enrollments
    .filter((e) => e.progressPercent === 100)
    .map((e) => ({
      enrollment: e,
      course: courses.find((c) => c.id === e.courseId),
    }))
    .filter((x): x is { enrollment: Enrollment; course: Course } => Boolean(x.course));

  const earnedPdHours = enrollments.reduce((sum, enr) => {
    const c = courses.find((item) => item.id === enr.courseId);
    return sum + ((c?.pdHours || 0) * enr.progressPercent) / 100;
  }, 16.5);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await updateProfile({ name, school, subject, bio, pdHoursTarget });
      showToast(user.role === 'student' ? 'Student profile updated.' : 'Educator profile updated.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalLayout>
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          {user.role === 'student'
            ? 'Student Profile & Learning Transcript'
            : 'Educator Profile & PD Transcript'}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-1">
          {user.role === 'student'
            ? 'Manage your college details, study hour goal, and earned certificates.'
            : 'Manage your school details, annual PD hour goal, and earned certificates.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Profile Form */}
        <section className="lg:col-span-7 rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm">
          <div className="flex items-center gap-4 pb-6 border-b border-light-surface-container-low mb-6">
            {user.avatar ? (
              <SafeImage
                src={user.avatar}
                fallbackType="avatar"
                alt={user.name}
                className="h-16 w-16 rounded-full object-cover"
              />
            ) : (
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-light-primary-container font-headline text-headline-md text-light-on-primary-container">
                {user.initials}
              </span>
            )}
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">{user.name}</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant flex items-center gap-1.5 mt-0.5">
                <Mail className="h-3.5 w-3.5" /> {user.email}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant flex items-center gap-1.5 mt-0.5">
                <Building2 className="h-3.5 w-3.5" /> {user.school} · {user.subject}
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="font-label text-label-lg text-light-on-surface">Full Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">School / Institution</span>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">Role / Subject</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="font-label text-label-lg text-light-on-surface">
                {user.role === 'student' ? 'Study Hours Goal' : 'Annual PD Hours Goal'}
              </span>
              <input
                type="number"
                min={5}
                max={200}
                value={pdHoursTarget}
                onChange={(e) => setPdHoursTarget(Number(e.target.value))}
                className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none w-40"
              />
            </label>

            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="font-label text-label-lg text-light-on-surface">Teaching Bio</span>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        </section>

        {/* PD Progress & Certificates */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          <div className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm">
            <h2 className="font-title text-title-lg text-light-on-surface mb-3">
              {user.role === 'student' ? '2026 Learning Hours Progress' : '2026 PD Credit Progress'}
            </h2>
            <div className="flex items-baseline justify-between mb-2">
              <span className="font-headline text-display-md tabular-nums text-light-primary">
                {earnedPdHours.toFixed(1)}h
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                of {pdHoursTarget}h target
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-light-surface-container">
              <div
                className="h-2.5 rounded-full bg-light-primary transition-all"
                style={{ width: `${Math.min(100, Math.round((earnedPdHours / pdHoursTarget) * 100))}%` }}
              />
            </div>
          </div>

          <div className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-title text-title-lg text-light-on-surface">
              {user.role === 'student'
                ? `Earned Course Certificates (${completedEnrollments.length})`
                : `Earned PD Certificates (${completedEnrollments.length})`}
            </h2>

            {completedEnrollments.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {user.role === 'student'
                  ? 'Complete 100% of lessons in any course to unlock your completion certificate.'
                  : 'Complete 100% of lessons in any training course to unlock your accredited PD certificate.'}
              </p>
            ) : (
              completedEnrollments.map(({ course, enrollment }) => (
                <div
                  key={course.id}
                  className="rounded border border-light-surface-container bg-light-surface p-4 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded bg-success-container text-on-success-container shrink-0">
                      <Award className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-label text-label-lg text-light-on-surface">{course.title}</p>
                      <p className="font-mono text-mono-md text-light-on-surface-variant mt-0.5">
                        {enrollment.certificateCode || 'CERT-2026-8841'} ·{' '}
                        {user.role === 'student' ? course.durationLabel : `${course.pdHours} PD hrs`}
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </PortalLayout>
  );
};
