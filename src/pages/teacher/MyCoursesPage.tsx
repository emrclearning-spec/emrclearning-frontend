import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, DownloadCloud, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PortalLayout } from '../../layouts/PortalLayout';
import { services } from '../../services';
import { Course, Enrollment } from '../../types';
import { formatFormatLabel } from '../../utils/format';

export const MyCoursesPage: React.FC = () => {
  const { user } = useAuth();
  useDocumentTitle(
    user?.role === 'student'
      ? 'My Courses — EMRC Learning Hub Student'
      : 'My Trainings — EMRC Learning Hub Teacher'
  );
  const { showToast } = useToast();

  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'all' | 'in_progress' | 'completed' | 'offline'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [certCourse, setCertCourse] = useState<{ course: Course; enrollment: Enrollment } | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([services.courses.getAll(), services.enrollments.getByTeacher(user.id)]).then(([c, e]) => {
      setCourses(c);
      setEnrollments(e);
      setLoading(false);
    });
  }, [user]);

  const ownedList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrollments
      .map((enrollment) => {
        const course = courses.find((c) => c.id === enrollment.courseId);
        return course ? { course, enrollment } : null;
      })
      .filter((item): item is { course: Course; enrollment: Enrollment } => Boolean(item))
      .filter(({ course, enrollment }) => {
        const tabOk =
          tab === 'all' ||
          (tab === 'in_progress' && enrollment.progressPercent < 100) ||
          (tab === 'completed' && enrollment.progressPercent === 100) ||
          (tab === 'offline' && enrollment.isOfflinePackageDownloaded);
        const qOk =
          !q ||
          course.title.toLowerCase().includes(q) ||
          course.categoryName.toLowerCase().includes(q) ||
          course.trainerName.toLowerCase().includes(q);
        return tabOk && qOk;
      });
  }, [enrollments, courses, tab, searchQuery]);

  const handleToggleOffline = async (courseId: string) => {
    if (!user) return;
    const updated = await services.enrollments.togglePackageOffline(user.id, courseId);
    setEnrollments((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    showToast(
      updated.isOfflinePackageDownloaded
        ? 'Course package saved for offline playback.'
        : 'Removed offline download package.',
      'info'
    );
  };

  if (loading || !user) {
    return (
      <PortalLayout>
        <LoadingState />
      </PortalLayout>
    );
  }

  return (
    <PortalLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder={
        user.role === 'student' ? 'Filter your enrolled courses...' : 'Filter your purchased trainings...'
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            {user.role === 'student' ? 'My Courses' : 'My Trainings'}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Resume video lessons, manage offline downloads, and claim certificates.
          </p>
        </div>
        <Link
          to={user.role === 'student' ? '/student/subjects' : '/teacher/catalog'}
          className="inline-flex items-center justify-center rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 transition-colors w-fit"
        >
          {user.role === 'student' ? 'Explore More Courses' : 'Explore More Trainings'}
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-light-surface-container pb-3">
        {[
          { id: 'all', label: `All (${enrollments.length})` },
          {
            id: 'in_progress',
            label: `In Progress (${enrollments.filter((e) => e.progressPercent < 100).length})`,
          },
          {
            id: 'completed',
            label: `Completed (${enrollments.filter((e) => e.progressPercent === 100).length})`,
          },
          {
            id: 'offline',
            label: `Offline Ready (${enrollments.filter((e) => e.isOfflinePackageDownloaded).length})`,
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`rounded px-3.5 py-1.5 font-label text-label-lg transition-colors ${
              tab === item.id
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {ownedList.length === 0 ? (
        <EmptyState
          title={user.role === 'student' ? 'No courses in this view' : 'No trainings in this view'}
          description={
            user.role === 'student'
              ? 'Browse subject-wise videos to enroll in Online, Offline, or Live courses.'
              : 'Browse the catalog to purchase Online, Offline, or Live teacher trainings.'
          }
          action={
            <Link
              to={user.role === 'student' ? '/student/subjects' : '/teacher/catalog'}
              className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary"
            >
              {user.role === 'student' ? 'Browse Subjects' : 'Browse Catalog'}
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 items-stretch">
          {ownedList.map(({ course, enrollment }) => (
            <article
              key={course.id}
              className="flex flex-col justify-between rounded-md border border-light-surface-container bg-light-surface-container-lowest overflow-hidden shadow-sm h-full"
            >
              <div className="relative">
                <SafeImage src={course.thumbnail} alt={course.title} className="h-40 w-full object-cover" />
                <span className="absolute left-3 top-3 rounded-full bg-light-surface-container-lowest/95 px-2.5 py-1 font-label text-label-md text-light-primary shadow-sm">
                  {formatFormatLabel(enrollment.format)}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between text-body-sm font-body text-light-on-surface-variant">
                    <span>{course.categoryName}</span>
                    <span className="font-mono">
                      {user.role === 'student' ? course.durationLabel : `${course.pdHours} PD hrs`}
                    </span>
                  </div>
                  <h2 className="font-title text-title-md text-light-on-surface mt-1">{course.title}</h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                    {course.trainerName}
                  </p>

                  <div className="mt-4">
                    <div className="flex items-center justify-between font-body text-body-sm tabular-nums text-light-on-surface-variant mb-1.5">
                      <span>{enrollment.progressPercent}% completed</span>
                      <span>
                        {enrollment.completedLessonIds.length} /{' '}
                        {course.modules.reduce((acc, m) => acc + m.lessons.length, 0)} items
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-light-surface-container">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          enrollment.progressPercent === 100 ? 'bg-success' : 'bg-light-primary'
                        }`}
                        style={{ width: `${enrollment.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Link
                    to={user.role === 'student' ? `/student/learn/${course.id}` : `/teacher/learn/${course.id}`}
                    className="inline-flex items-center justify-center gap-2 rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800 transition-colors"
                  >
                    <Play className="h-4 w-4" />
                    <span>
                      {enrollment.progressPercent === 100
                        ? 'Review Course'
                        : user.role === 'student'
                        ? 'Continue Learning'
                        : 'Continue Training'}
                    </span>
                  </Link>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleOffline(course.id)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded border px-3 py-1.5 font-label text-label-md transition-colors ${
                        enrollment.isOfflinePackageDownloaded
                          ? 'border-success bg-success-container text-on-success-container'
                          : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary'
                      }`}
                    >
                      {enrollment.isOfflinePackageDownloaded ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <DownloadCloud className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {enrollment.isOfflinePackageDownloaded ? 'Offline Saved' : 'Save Offline'}
                      </span>
                    </button>

                    {enrollment.progressPercent === 100 && (
                      <button
                        type="button"
                        onClick={() => setCertCourse({ course, enrollment })}
                        className="inline-flex items-center gap-1.5 rounded border border-light-primary bg-light-primary-container/40 px-3 py-1.5 font-label text-label-md text-light-primary hover:bg-light-primary-container"
                      >
                        <Award className="h-3.5 w-3.5" />
                        <span>Certificate</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* PD Certificate Preview Modal */}
      <Modal
        open={Boolean(certCourse)}
        onClose={() => setCertCourse(null)}
        title="Accredited PD Certificate"
        maxWidthClass="max-w-xl"
      >
        {certCourse && (
          <div className="rounded-md border-2 border-light-primary bg-light-surface p-8 text-center flex flex-col items-center gap-4">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-light-primary text-light-on-primary">
              <Award className="h-6 w-6" />
            </span>
            <p className="font-label text-label-md uppercase tracking-wider text-light-primary">
              Certificate of Professional Development
            </p>
            <h3 className="font-headline text-headline-lg text-light-on-surface">{user.name}</h3>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              has successfully completed <strong>{certCourse.course.title}</strong> ({certCourse.course.pdHours}{' '}
              accredited PD hours) instructed by {certCourse.course.trainerName}.
            </p>
            <div className="mt-2 flex items-center gap-6 font-mono text-mono-md text-light-on-surface-variant">
              <span>Credential ID: {certCourse.enrollment.certificateCode || 'PD-2026-8841'}</span>
              <span>Completed: {certCourse.enrollment.completedAt || 'Dec 2026'}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                window.print();
                showToast('Certificate ready for PDF print.');
              }}
              className="mt-4 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
            >
              Print / Save PDF
            </button>
          </div>
        )}
      </Modal>
    </PortalLayout>
  );
};
