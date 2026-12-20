import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Play, ShoppingCart } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { getYoutubeThumbnail } from '../../assets/images';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { STUDENT_UPCOMING_SUBJECTS } from '../../data/mockData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StudentLayout } from '../../layouts/StudentLayout';
import { services } from '../../services';
import { Category, Course, Enrollment } from '../../types';
import { formatCurrency } from '../../utils/format';

export const StudentSubjectsPage: React.FC = () => {
  useDocumentTitle('Subject-Wise Videos — EMRC Learning Hub Student');
  const { user } = useAuth();
  const { addItem, setIsCartOpen } = useCart();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState(searchParams.get('subject') || 'all');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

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

  const studentCategories = useMemo(() => {
    const ids = new Set(courses.map((c) => c.categoryId));
    return categories.filter((cat) => ids.has(cat.id));
  }, [courses, categories]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      const catOk = selectedSubject === 'all' || c.categoryId === selectedSubject;
      const qOk =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.categoryName.toLowerCase().includes(q) ||
        c.modules.some((m) => m.lessons.some((l) => l.title.toLowerCase().includes(q)));
      return catOk && qOk;
    });
  }, [courses, selectedSubject, searchQuery]);

  if (loading) {
    return (
      <StudentLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
        <LoadingState label="Loading subject-wise videos..." />
      </StudentLayout>
    );
  }

  return (
    <StudentLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Subject-Wise Videos
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Watch university lectures organized by subject. Sanskrit tracks are live now, with
            additional degree subjects launching soon.
          </p>
        </div>
      </div>

      {/* Subject Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedSubject('all')}
          className={`rounded-full px-4 py-2 font-label text-label-md transition-colors ${
            selectedSubject === 'all'
              ? 'bg-light-primary text-light-on-primary'
              : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary'
          }`}
        >
          All Subjects ({courses.length})
        </button>
        {studentCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedSubject(cat.id)}
            className={`rounded-full px-4 py-2 font-label text-label-md transition-colors ${
              selectedSubject === cat.id
                ? 'bg-light-primary text-light-on-primary'
                : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {filteredCourses.length === 0 ? (
        <EmptyState
          title="No matching subject videos"
          description="Try selecting All Subjects or clearing your search query."
          action={
            <button
              type="button"
              onClick={() => {
                setSelectedSubject('all');
                setSearchQuery('');
              }}
              className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          {filteredCourses.map((course) => {
            const isEnrolled = enrollments.some((e) => e.courseId === course.id);
            const allLessons = course.modules.flatMap((m) => m.lessons);
            const videoLessons = allLessons.filter((l) => l.type === 'video');

            return (
              <section
                key={course.id}
                className="animate-fade-in-up rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 sm:p-6 shadow-sm flex flex-col gap-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-light-surface-container-low pb-4">
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-light-tertiary-container px-2.5 py-0.5 font-label text-label-sm text-light-on-tertiary-container">
                        <BookOpen className="h-3.5 w-3.5" />
                        {course.categoryName}
                      </span>
                      <span className="font-body text-body-sm text-light-outline">
                        {course.subcategory} · {videoLessons.length} videos · {course.durationLabel}
                      </span>
                    </div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      {course.title}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {course.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {course.youtubePlaylistUrl && (
                      <a
                        href={course.youtubePlaylistUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant px-3.5 py-2 font-label text-label-md text-light-on-surface hover:border-light-primary"
                      >
                        <ExternalLink className="h-4 w-4" />
                        <span>Playlist</span>
                      </a>
                    )}
                    {isEnrolled ? (
                      <Link
                        to={`/student/learn/${course.id}`}
                        className="inline-flex items-center gap-2 rounded bg-light-primary px-4 py-2 font-label text-label-md text-light-on-primary hover:bg-primary-800"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span>Open Course Player</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          addItem(course.id, 'online');
                          setIsCartOpen(true);
                          showToast(`Added "${course.title}" to cart.`);
                        }}
                        className="inline-flex items-center gap-2 rounded bg-light-secondary px-4 py-2 font-label text-label-md text-light-on-secondary hover:bg-secondary-700"
                      >
                        <ShoppingCart className="h-4 w-4" />
                        <span>Enroll ({formatCurrency(course.pricing.online)})</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Subject-Wise Video Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {videoLessons.map((lesson) => {
                    const thumb = lesson.youtubeVideoId
                      ? getYoutubeThumbnail(lesson.youtubeVideoId)
                      : course.thumbnail;

                    return (
                      <Link
                        key={lesson.id}
                        to={
                          isEnrolled || lesson.isFreePreview
                            ? `/student/learn/${course.id}?lesson=${lesson.id}`
                            : `/courses/${course.id}`
                        }
                        className="card-interactive group rounded border border-light-surface-container bg-light-surface overflow-hidden hover:border-light-primary flex flex-col"
                      >
                        <div className="relative h-36 w-full overflow-hidden">
                          <SafeImage
                            src={thumb}
                            alt={lesson.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <span className="absolute inset-0 flex items-center justify-center bg-light-inverse-surface/30 text-light-on-primary">
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-light-primary/90 shadow">
                              <Play className="h-4 w-4 fill-current ml-0.5" />
                            </span>
                          </span>
                          <span className="absolute bottom-2 right-2 rounded bg-dark-surface-container-lowest/90 px-2 py-0.5 font-mono text-[11px] text-dark-on-surface">
                            {lesson.duration}
                          </span>
                        </div>
                        <div className="p-3.5 flex flex-col gap-1 flex-1 justify-between">
                          <h3 className="font-title text-title-sm text-light-on-surface line-clamp-2">
                            {lesson.title}
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                            {lesson.summary || course.trainerName}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Upcoming Subjects Roadmap */}
      <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-4">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Upcoming Student Subjects
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
            Sanskrit is currently live. Additional degree subjects below will unlock here as courses are published by Admin.
          </p>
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
              className="text-left rounded border border-dashed border-light-outline-variant bg-light-surface p-3.5 hover:border-light-primary hover:bg-light-surface-container-lowest transition-colors flex flex-col gap-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-title-sm text-light-on-surface">{sub.name}</span>
                <span className="rounded-full bg-light-surface-container px-2 py-0.5 font-label text-[11px] text-light-on-surface-variant shrink-0">
                  {sub.status}
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">{sub.description}</p>
            </button>
          ))}
        </div>
      </section>
    </StudentLayout>
  );
};
