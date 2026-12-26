import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ExternalLink,
  Play,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SANSKRIT_ACADEMY_URL } from '../../assets/images';
import { LoadingState } from '../../components/ui/LoadingState';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { STUDENT_UPCOMING_SUBJECTS } from '../../data/mockData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StudentLayout } from '../../layouts/StudentLayout';
import { services } from '../../services';
import { Category, Course, Enrollment } from '../../types';

export const StudentDashboardPage: React.FC = () => {
  useDocumentTitle('Student Dashboard — EMRC Learning Hub');
  const { user } = useAuth();
  const { showToast } = useToast();

  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      services.courses.getPublished('student'),
      services.categories.getAll(),
      services.enrollments.getByTeacher(user.id),
    ]).then(([c, cats, enr]) => {
      setCourses(c);
      setCategories(cats);
      setEnrollments(enr);
      setLoading(false);
    });
  }, [user]);

  if (loading || !user) {
    return (
      <StudentLayout>
        <LoadingState label="Loading your student workspace..." />
      </StudentLayout>
    );
  }

  const enrolledItems = enrollments
    .map((e) => ({ enrollment: e, course: courses.find((c) => c.id === e.courseId) }))
    .filter((item): item is { enrollment: Enrollment; course: Course } => Boolean(item.course));

  const studentCategoryIds = new Set(courses.map((c) => c.categoryId));
  const studentSubjects = categories.filter((cat) => studentCategoryIds.has(cat.id));
  const totalLessonsCompleted = enrollments.reduce((s, e) => s + e.completedLessonIds.length, 0);
  const resumeEntry = enrolledItems[0];

  return (
    <StudentLayout>
      {/* Student Welcome Banner */}
      <section className="animate-fade-in-up rounded-lg border border-light-surface-container bg-gradient-to-r from-light-surface-container-lowest via-light-surface-container-lowest to-[#F0FDFA] p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-3 max-w-2xl">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-light-tertiary-container px-3 py-1 font-label text-label-md text-light-on-tertiary-container">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>EMRC Learning Hub · Osmania University Student Portal</span>
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Namaste, {user.name}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Explore subject-wise university video lectures. <strong>Sanskrit</strong> (OU Degree
            Semester I &amp; II, Sandhulu, Shabdas, Prathama Deeksha &amp; Bhagavad Gita) is live
            now, with Mathematics, Physics, Computer Science, Commerce &amp; English coming soon.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/student/subjects"
              className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800 transition-colors"
            >
              <PlayCircle className="h-4 w-4" />
              <span>Browse Subject-Wise Videos</span>
            </Link>
            <a
              href={SANSKRIT_ACADEMY_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant px-4 py-2.5 font-label text-label-lg text-light-on-surface hover:border-light-primary transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
              <span>sanskritacademy.net</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
          <div className="rounded-md border border-light-surface-container bg-light-surface p-4 text-center">
            <p className="font-headline text-headline-md tabular-nums text-light-primary">
              {enrolledItems.length}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Enrolled</p>
          </div>
          <div className="rounded-md border border-light-surface-container bg-light-surface p-4 text-center">
            <p className="font-headline text-headline-md tabular-nums text-light-tertiary">
              {totalLessonsCompleted}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Videos Done</p>
          </div>
          <div className="rounded-md border border-light-surface-container bg-light-surface p-4 text-center">
            <p className="font-headline text-headline-md tabular-nums text-light-secondary">
              {courses.length}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Available Courses</p>
          </div>
        </div>
      </section>

      {/* Subject-Wise Quick Access */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Explore by Subject
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Active tracks are ready to watch; additional degree subjects will appear here as they launch.
            </p>
          </div>
          <Link
            to="/student/subjects"
            className="inline-flex items-center gap-1 font-label text-label-lg text-light-primary hover:underline shrink-0"
          >
            <span>All Subject Videos</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {studentSubjects.map((sub) => (
            <Link
              key={sub.id}
              to={`/student/subjects?subject=${encodeURIComponent(sub.id)}`}
              className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm hover:border-light-primary flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded bg-light-tertiary-container text-light-tertiary">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-sm text-light-on-primary-container">
                      Live Now
                    </span>
                    <span className="font-mono text-mono-md text-light-outline">{sub.videoCount} videos</span>
                  </div>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface mt-3">{sub.name}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  {sub.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 font-label text-label-md text-light-primary">
                <span>View Subject Videos</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {STUDENT_UPCOMING_SUBJECTS.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() =>
                showToast(
                  `${sub.name} lectures are coming soon! Sanskrit subject tracks are live now.`,
                  'info'
                )
              }
              className="text-left rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-low/50 p-4 hover:border-light-primary hover:bg-light-surface-container-lowest transition-colors flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-title text-title-sm text-light-on-surface">{sub.name}</h3>
                <span className="rounded-full bg-light-surface-container px-2 py-0.5 font-label text-[11px] text-light-on-surface-variant shrink-0">
                  {sub.status}
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {sub.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Continue Watching & My Enrolled Sanskrit Courses */}
      <section className="flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Continue Learning
        </h2>

        {resumeEntry && (
          <div className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 min-w-0">
              <SafeImage
                src={resumeEntry.course.thumbnail}
                alt={resumeEntry.course.title}
                className="h-28 w-full sm:w-44 rounded object-cover shrink-0"
              />
              <div className="min-w-0">
                <span className="rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-sm text-light-on-primary-container">
                  {resumeEntry.course.categoryName}
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface mt-2">
                  {resumeEntry.course.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  {resumeEntry.enrollment.progressPercent}% complete · {resumeEntry.course.trainerName}
                </p>
              </div>
            </div>
            <Link
              to={`/student/learn/${resumeEntry.course.id}`}
              className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800 shrink-0"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Resume Lesson</span>
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => {
            const enr = enrollments.find((e) => e.courseId === course.id);
            return (
              <article
                key={course.id}
                className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <SafeImage
                    src={course.thumbnail}
                    alt={course.title}
                    className="h-40 w-full object-cover"
                  />
                  <div className="p-5 flex flex-col gap-2">
                    <span className="font-label text-label-sm text-light-primary">
                      {course.categoryName} · {course.subcategory}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">{course.title}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {course.trainerName}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 flex items-center justify-between gap-3">
                  {enr ? (
                    <Link
                      to={`/student/learn/${course.id}`}
                      className="w-full text-center rounded bg-light-primary px-4 py-2 font-label text-label-md text-light-on-primary hover:bg-primary-800"
                    >
                      Open Course ({enr.progressPercent}%)
                    </Link>
                  ) : (
                    <Link
                      to={`/courses/${course.id}`}
                      className="w-full text-center rounded border border-light-primary px-4 py-2 font-label text-label-md text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors"
                    >
                      View Course Details
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="rounded-md border border-light-surface-container bg-light-surface-container-low/60 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Award className="h-5 w-5 text-light-primary shrink-0" />
          <span className="font-body text-body-sm text-light-on-surface">
            Complete all subject videos and checkpoint quizzes to earn your Sanskrit Academy / OU Certificate.
          </span>
        </div>
        <Link to="/student/profile" className="font-label text-label-md text-light-primary hover:underline">
          View Certificates →
        </Link>
      </div>
    </StudentLayout>
  );
};
