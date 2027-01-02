import React, { useEffect, useState } from 'react';
import { Award, Clock, DownloadCloud, Play, Video } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { WeeklyActivityChart } from '../../components/charts/WeeklyActivityChart';
import { LoadingState } from '../../components/ui/LoadingState';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { TeacherLayout } from '../../layouts/TeacherLayout';
import { services } from '../../services';
import { Course, DashboardAnalytics, Enrollment, LiveSession } from '../../types';
import { formatCurrency, formatFormatLabel } from '../../utils/format';

export const TeacherDashboardPage: React.FC = () => {
  useDocumentTitle('Teacher Dashboard — EMRC Learning Hub');
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [liveSessions, setLiveSessions] = useState<LiveSession[]>([]);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      services.courses.getAll(),
      services.enrollments.getByTeacher(user.id),
      services.liveSessions.getAll(),
      services.analytics.getDashboardAnalytics(),
    ]).then(([c, e, l, a]) => {
      setCourses(c);
      setEnrollments(e);
      setLiveSessions(l);
      setAnalytics(a);
      setLoading(false);
    });
  }, [user]);

  if (loading || !user || !analytics) {
    return (
      <TeacherLayout>
        <LoadingState />
      </TeacherLayout>
    );
  }

  const enrolledItems = enrollments
    .map((enr) => {
      const course = courses.find((c) => c.id === enr.courseId);
      return course ? { enrollment: enr, course } : null;
    })
    .filter((x): x is { enrollment: Enrollment; course: Course } => Boolean(x));

  const offlineCount = enrollments.filter((e) => e.isOfflinePackageDownloaded).length;
  const completedCount = enrollments.filter((e) => e.progressPercent === 100).length;
  const totalPdHours = enrolledItems.reduce(
    (sum, item) => sum + (item.course.pdHours * item.enrollment.progressPercent) / 100,
    0
  );
  const firstActiveCourse = enrolledItems.find((i) => i.enrollment.progressPercent < 100) || enrolledItems[0];

  const handleBookOrJoin = async (session: LiveSession) => {
    const isBooked = session.bookedTeacherIds.includes(user.id);
    if (isBooked && session.status === 'live') {
      navigate('/teacher/live-sessions?join=' + session.id);
      return;
    }
    if (!isBooked) {
      navigate('/teacher/live-sessions?book=' + session.id);
      return;
    }
    const updated = await services.liveSessions.toggleBooking(session.id, user.id);
    setLiveSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    showToast(
      updated.bookedTeacherIds.includes(user.id)
        ? `Seat booked for "${session.title}"`
        : `Seat reservation cancelled for "${session.title}"`,
      'info'
    );
  };

  return (
    <TeacherLayout>
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Welcome back, {user.name.split(' ')[0]}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            You&apos;ve logged 6.4 PD training hours this week across Online and Offline modules.
          </p>
        </div>
        <Link
          to={firstActiveCourse ? `/teacher/learn/${firstActiveCourse.course.id}` : '/teacher/catalog'}
          className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 transition-colors w-fit"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          <span>Resume Training</span>
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <header className="mb-3 flex items-center justify-between">
            <h2 className="font-label text-label-lg text-light-on-surface-variant">Purchased Trainings</h2>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded bg-light-primary-container text-light-primary">
              <Video className="h-4 w-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {enrollments.length}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            Online · Offline · Live
          </p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <header className="mb-3 flex items-center justify-between">
            <h2 className="font-label text-label-lg text-light-on-surface-variant">Offline Downloads</h2>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded bg-light-tertiary-container text-light-tertiary">
              <DownloadCloud className="h-4 w-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {offlineCount}
          </p>
          <p className="font-body text-body-sm text-success mt-1">Ready without Wi-Fi</p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <header className="mb-3 flex items-center justify-between">
            <h2 className="font-label text-label-lg text-light-on-surface-variant">Completed</h2>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded bg-success-container text-on-success-container">
              <Award className="h-4 w-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {completedCount}
          </p>
          <p className="font-body text-body-sm text-success mt-1">
            {completedCount} PD {completedCount === 1 ? 'certificate' : 'certificates'} earned
          </p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <header className="mb-3 flex items-center justify-between">
            <h2 className="font-label text-label-lg text-light-on-surface-variant">PD Training Hours</h2>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded bg-light-secondary-container text-light-secondary">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {(totalPdHours + 16.5).toFixed(1)}h
          </p>
          <p className="font-body text-body-sm text-success mt-1">+18% vs. last month</p>
        </article>
      </section>

      {/* Learning Progress Chart + Upcoming Live Workshops */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Weekly PD Training Activity
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Hours spent across Online, Offline, and Live sessions
              </p>
            </div>
            <span className="rounded-full bg-light-primary-container px-3 py-1 font-label text-label-md tabular-nums text-light-on-primary-container">
              6.4 hrs total
            </span>
          </div>
          <WeeklyActivityChart data={analytics.weeklyPdHours} />
        </div>

        <div className="lg:col-span-5 rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">Upcoming Live Trainings</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-light-secondary-container px-2.5 py-0.5 font-label text-label-md text-light-on-secondary-container">
              <span className="h-2 w-2 rounded-full bg-light-secondary" /> Seat Booked
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {liveSessions
              .filter((session) => {
                const trimmed = session.timeLabel.trim();
                if (/^(today|tomorrow)\b/i.test(trimmed)) return true;
                const match = trimmed.match(/^([A-Za-z]{3,9})\s+(\d{1,2})(?:\s*[·•-]\s*(\d{1,2}):(\d{2}))?/);
                if (!match) return true;
                const now = new Date();
                const year = now.getFullYear();
                const hh = match[3] ?? '23';
                const mm = match[4] ?? '59';
                let parsed = new Date(`${match[1]} ${match[2]}, ${year} ${hh}:${mm}:00`);
                if (Number.isNaN(parsed.getTime())) return true;
                if (parsed.getTime() - now.getTime() > 180 * 24 * 60 * 60 * 1000) {
                  parsed = new Date(`${match[1]} ${match[2]}, ${year - 1} ${hh}:${mm}:00`);
                }
                return parsed.getTime() >= now.getTime();
              })
              .slice(0, 2)
              .map((session) => {
              const booked = session.bookedTeacherIds.includes(user.id);
              return (
                <div
                  key={session.id}
                  className="rounded border border-light-surface-container bg-light-surface p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-label text-label-md ${
                        session.status === 'live'
                          ? 'text-light-secondary'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {session.timeLabel}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface-variant">
                      {session.durationMinutes} min
                    </span>
                  </div>
                  <p className="font-title text-title-md text-light-on-surface">{session.title}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {session.trainerName} · {session.bookedTeacherIds.length + 32} teachers attending
                  </p>
                  <button
                    type="button"
                    onClick={() => handleBookOrJoin(session)}
                    className={`mt-1 w-full rounded px-4 py-2 font-label text-label-lg transition-colors ${
                      booked && session.status === 'live'
                        ? 'bg-light-primary text-light-on-primary hover:bg-primary-800'
                        : booked
                        ? 'border border-light-primary bg-light-primary-container/50 text-light-primary hover:bg-light-primary-container'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    {booked && session.status === 'live'
                      ? 'Join Live Training'
                      : booked
                      ? 'Seat Confirmed (Manage)'
                      : `Book Live Seat (${formatCurrency(session.seatPrice)})`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Continue Training */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">Continue Training</h2>
          <Link to="/teacher/courses" className="font-label text-label-lg text-light-primary hover:underline">
            View all trainings
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 items-stretch">
          {enrolledItems.slice(0, 3).map(({ course, enrollment }, index) => {
            const accessBadge = enrollment.isOfflinePackageDownloaded
              ? 'Online + Offline Unlocked'
              : formatFormatLabel(enrollment.format);
            const badgeColor =
              enrollment.progressPercent >= 80
                ? 'text-success'
                : enrollment.format === 'online'
                ? 'text-light-secondary'
                : 'text-light-primary';

            return (
              <article
                key={course.id}
                className="flex flex-col justify-between rounded-md border border-light-surface-container bg-light-surface-container-lowest overflow-hidden shadow-sm h-full"
              >
                <SafeImage src={course.thumbnail} alt={course.title} className="h-36 w-full object-cover" />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <span className={`font-label text-label-md ${badgeColor}`}>{accessBadge}</span>
                    <h3 className="font-title text-title-md text-light-on-surface mt-1">{course.title}</h3>
                    <div className="mt-3">
                      <div className="flex items-center justify-between font-body text-body-sm tabular-nums text-light-on-surface-variant mb-1.5">
                        <span>{enrollment.progressPercent}% completed</span>
                        <span>{course.durationLabel}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-light-surface-container">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            enrollment.progressPercent >= 80 ? 'bg-success' : 'bg-light-primary'
                          }`}
                          style={{ width: `${enrollment.progressPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/teacher/learn/${course.id}`}
                    className={`inline-flex items-center justify-center gap-2 rounded px-4 py-2 font-label text-label-lg transition-colors ${
                      index === 0
                        ? 'bg-light-primary text-light-on-primary hover:bg-primary-800'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Continue Training</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </TeacherLayout>
  );
};
