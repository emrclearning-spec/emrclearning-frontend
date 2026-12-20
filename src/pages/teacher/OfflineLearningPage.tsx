import React, { useEffect, useState } from 'react';
import { CheckCircle2, DownloadCloud, HardDrive, Play, RefreshCw, Trash2, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PortalLayout } from '../../layouts/PortalLayout';
import { services } from '../../services';
import { Course, Enrollment } from '../../types';

export const OfflineLearningPage: React.FC = () => {
  useDocumentTitle('Offline Videos — EMRC Learning Hub Teacher');
  const { user } = useAuth();
  const { showToast } = useToast();

  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (!user) return;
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

  const enrolledItems = enrollments
    .map((enr) => {
      const course = courses.find((c) => c.id === enr.courseId);
      return course ? { course, enrollment: enr } : null;
    })
    .filter((x): x is { course: Course; enrollment: Enrollment } => Boolean(x));

  const downloadedItems = enrolledItems.filter((i) => i.enrollment.isOfflinePackageDownloaded);
  const totalSavedLessons = downloadedItems.reduce(
    (sum, i) => sum + i.enrollment.offlineDownloadedLessonIds.length,
    0
  );
  const estimatedStorageMb = totalSavedLessons * 145;

  const handleToggleOffline = async (courseId: string) => {
    const updated = await services.enrollments.togglePackageOffline(user.id, courseId);
    setEnrollments((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    showToast(
      updated.isOfflinePackageDownloaded
        ? 'Offline training pack downloaded and encrypted.'
        : 'Offline files removed from device cache.',
      'info'
    );
  };

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      showToast('Offline watch progress synced with your PD transcript.');
    }, 650);
  };

  return (
    <PortalLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Offline Learning Library</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Download encrypted training modules to watch without Wi-Fi in classrooms or commutes.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 disabled:opacity-60 transition-colors w-fit"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? 'Syncing PD Hours...' : 'Sync Offline Progress'}</span>
        </button>
      </div>

      {/* Offline Storage KPIs */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label text-label-lg text-light-on-surface-variant">Downloaded Courses</span>
            <DownloadCloud className="h-4 w-4 text-light-tertiary" />
          </div>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {downloadedItems.length}
          </p>
          <p className="font-body text-body-sm text-success mt-1">Encrypted local playback</p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label text-label-lg text-light-on-surface-variant">Saved Video Lessons</span>
            <WifiOff className="h-4 w-4 text-light-primary" />
          </div>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {totalSavedLessons}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">Available airplane-mode</p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label text-label-lg text-light-on-surface-variant">Storage Used</span>
            <HardDrive className="h-4 w-4 text-light-secondary" />
          </div>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {(estimatedStorageMb / 1024).toFixed(2)} GB
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">of 10.0 GB educator cache</p>
        </article>
      </section>

      {/* Downloaded Courses */}
      <section className="flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-light-on-surface">Ready Offline</h2>

        {downloadedItems.length === 0 ? (
          <EmptyState
            title="No offline training packages saved"
            description="Download any of your enrolled courses below to study without an internet connection."
          />
        ) : (
          <div className="flex flex-col gap-4">
            {downloadedItems.map(({ course, enrollment }) => (
              <article
                key={course.id}
                className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                  <SafeImage
                    src={course.thumbnail}
                    alt={course.title}
                    className="h-40 w-full sm:h-20 sm:w-32 rounded object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-0.5 font-label text-label-md text-on-success-container">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Offline Ready
                      </span>
                      <span className="font-mono text-mono-md text-light-outline">
                        {enrollment.offlineDownloadedLessonIds.length} lessons ·{' '}
                        {enrollment.offlineDownloadedLessonIds.length * 145} MB
                      </span>
                    </div>
                    <h3 className="font-title text-title-lg text-light-on-surface truncate">
                      {course.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {course.trainerName} · {enrollment.progressPercent}% completed
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <Link
                    to={user?.role === 'student' ? `/student/learn/${course.id}` : `/teacher/learn/${course.id}`}
                    className="inline-flex items-center gap-2 rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
                  >
                    <Play className="h-4 w-4" />
                    <span>Play Offline</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleOffline(course.id)}
                    aria-label={`Remove offline package for ${course.title}`}
                    className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant px-3.5 py-2 font-label text-label-lg text-light-on-surface-variant hover:text-light-error hover:border-light-error"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Remove</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Available to Download */}
      {enrolledItems.some((i) => !i.enrollment.isOfflinePackageDownloaded) && (
        <section className="flex flex-col gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Available for Offline Download
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enrolledItems
              .filter((i) => !i.enrollment.isOfflinePackageDownloaded)
              .map(({ course }) => (
                <div
                  key={course.id}
                  className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SafeImage
                      src={course.thumbnail}
                      alt={course.title}
                      className="h-14 w-20 rounded object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-light-on-surface truncate">
                        {course.title}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {course.durationLabel} · Est. 480 MB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleOffline(course.id)}
                    className="inline-flex items-center gap-1.5 rounded border border-light-primary bg-light-primary-container/40 px-3.5 py-2 font-label text-label-md text-light-primary hover:bg-light-primary-container shrink-0"
                  >
                    <DownloadCloud className="h-4 w-4" />
                    <span>Download</span>
                  </button>
                </div>
              ))}
          </div>
        </section>
      )}
    </PortalLayout>
  );
};
