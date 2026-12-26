import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  DownloadCloud,
  ExternalLink,
  FileText,
  Play,
  PlayCircle,
  ShoppingCart,
  Star,
} from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { EMRC_CHANNEL_URL } from '../../assets/images';
import { CourseReviewsSection } from '../../components/course/CourseReviewsSection';
import { LoadingState } from '../../components/ui/LoadingState';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';
import { services } from '../../services';
import { AccessFormat, Course } from '../../types';
import { getRelatedCourses } from '../../utils/courseRecommendations';
import { formatCurrency } from '../../utils/format';

export const CourseDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem, setIsCartOpen } = useCart();
  const { showToast } = useToast();

  const [course, setCourse] = useState<Course | null>(null);
  const [related, setRelated] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFormat, setSelectedFormat] = useState<AccessFormat>(
    (searchParams.get('format') as AccessFormat) || 'online'
  );
  const [openModuleIds, setOpenModuleIds] = useState<Record<string, boolean>>({});
  const [addedToCart, setAddedToCart] = useState(false);

  useDocumentTitle(
    course ? `${course.title} — EMRC Learning Hub` : 'Course Details — EMRC Learning Hub',
    course
      ? {
          description: course.subtitle || course.description,
          noIndex: false,
          courseSchema: {
            name: course.title,
            description: course.description,
            providerName: 'EMRC, Osmania University, Hyderabad',
            rating: course.rating,
            reviewCount: course.reviewCount,
          },
        }
      : undefined
  );

  useEffect(() => {
    setLoading(true);
    services.courses.getAll().then((all) => {
      const target = all.find((c) => c.id === id) || all[0];
      if (target) {
        setCourse(target);
        setOpenModuleIds(target.modules[0] ? { [target.modules[0].id]: true } : {});
        setRelated(getRelatedCourses(target, all, 3));
      }
      setLoading(false);
    });
  }, [id]);

  if (loading || !course) {
    return (
      <PublicLayout showSearch={false}>
        <LoadingState />
      </PublicLayout>
    );
  }

  const selectedPrice = course.pricing[selectedFormat];
  const ctaText =
    selectedFormat === 'online'
      ? `Purchase Online (${formatCurrency(selectedPrice)})`
      : selectedFormat === 'offline'
      ? `Purchase Offline (${formatCurrency(selectedPrice)})`
      : `Book Live Seat (${formatCurrency(selectedPrice)})`;

  const handleAddToCart = () => {
    addItem(course.id, selectedFormat);
    setAddedToCart(true);
    showToast(`Added "${course.title}" (${selectedFormat}) to cart.`);
    setIsCartOpen(true);
  };

  const handleOpenPlayer = () => {
    if (user?.role === 'student') {
      navigate(`/student/learn/${course.id}`);
    } else if (user?.role === 'teacher') {
      navigate(`/teacher/learn/${course.id}`);
    } else {
      navigate(`/preview/${course.id}`);
    }
  };

  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);

  return (
    <PublicLayout showSearch={false}>
      {/* Breadcrumb Bar */}
      <div className="border-b border-light-surface-container bg-light-surface-container-lowest">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <nav
            className="flex items-center gap-2 font-body text-body-sm text-light-on-surface-variant min-w-0"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="hover:text-light-primary shrink-0">
              Trainings
            </Link>
            <ChevronRight className="h-4 w-4 text-light-outline shrink-0" />
            <span className="shrink-0">{course.categoryName}</span>
            <ChevronRight className="h-4 w-4 text-light-outline shrink-0 hidden sm:inline" />
            <span className="text-light-on-surface font-medium truncate hidden sm:inline max-w-xs sm:max-w-md">
              {course.title}
            </span>
          </nav>

          <button
            type="button"
            onClick={handleOpenPlayer}
            className="inline-flex items-center gap-2 rounded bg-light-primary px-3.5 sm:px-4 py-1.5 font-label text-label-md sm:text-label-lg text-light-on-primary hover:bg-primary-800 transition-colors shrink-0"
          >
            <Play className="h-4 w-4" />
            <span>Preview Training</span>
          </button>
        </div>
      </div>

      {/* Training Hero Banner */}
      <section className="border-b border-light-surface-container bg-light-surface-container-lowest py-8 sm:py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 sm:gap-10 px-4 sm:px-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full bg-light-primary-container px-3 py-1 font-label text-label-md text-light-on-primary-container">
                Teacher Training
              </span>
              <span className="inline-flex items-center rounded-full bg-success-container px-3 py-1 font-label text-label-md text-on-success-container">
                PD Accredited · {course.pdHours} hrs
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {course.gradeLevel} · {course.language}
              </span>
            </div>

            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-balance text-light-on-surface">
              {course.title}
            </h1>

            <p className="font-body text-body-lg text-pretty max-w-prose text-light-on-surface-variant">
              {course.description}
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <div className="flex items-center gap-2">
                <span className="font-title text-title-md tabular-nums text-light-on-surface">
                  {course.rating.toFixed(1)}
                </span>
                <div className="flex items-center gap-0.5 text-warning">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <Star key={idx} className="h-4 w-4 fill-warning" />
                  ))}
                </div>
                <span className="font-body text-body-sm tabular-nums text-light-on-surface-variant">
                  ({course.enrolledCount} teachers enrolled)
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <SafeImage
                  src={course.trainerAvatar}
                  fallbackType="avatar"
                  alt={course.trainerName}
                  className="h-8 w-8 rounded-full object-cover"
                />
                <span className="font-body text-body-sm text-light-on-surface">
                  Lead Trainer: <strong className="font-semibold text-light-primary">{course.trainerName}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-light-surface-container-low text-light-on-surface-variant">
              <span className="inline-flex items-center gap-2 font-body text-body-sm tabular-nums">
                <Clock className="h-4 w-4 text-light-primary" /> {course.durationLabel} video training
              </span>
              <span className="inline-flex items-center gap-2 font-body text-body-sm tabular-nums">
                <BookOpen className="h-4 w-4 text-light-primary" /> {totalLessons} lessons ·{' '}
                {course.modules.length} modules
              </span>
              <span className="inline-flex items-center gap-2 font-body text-body-sm">
                <DownloadCloud className="h-4 w-4 text-light-primary" /> Offline download option
              </span>
              <span className="inline-flex items-center gap-2 font-body text-body-sm">
                <Award className="h-4 w-4 text-light-primary" /> PD Certificate included
              </span>
              <a
                href={course.youtubePlaylistUrl || EMRC_CHANNEL_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline"
              >
                <ExternalLink className="h-4 w-4" /> @EmrcOsmania Playlist
              </a>
            </div>
          </div>

          {/* Sticky Purchase Card with Online / Offline / Live Selector */}
          <aside className="lg:col-span-4 rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
            <div className="relative overflow-hidden rounded border border-light-surface-container mb-5">
              <SafeImage src={course.thumbnail} alt={course.title} className="h-44 w-full object-cover" />
              <button
                type="button"
                onClick={handleOpenPlayer}
                className="absolute inset-0 flex items-center justify-center bg-light-inverse-surface/40 text-light-on-primary hover:bg-light-inverse-surface/50 transition-colors"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-light-surface-container-lowest px-4 py-2 font-label text-label-lg text-light-on-surface shadow-sm">
                  <Play className="h-4 w-4 text-light-primary fill-light-primary" />
                  Preview Training
                </span>
              </button>
            </div>

            <p className="font-label text-label-md text-light-on-surface-variant mb-2">
              Choose Access Format
            </p>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {(['online', 'offline', 'live'] as AccessFormat[]).map((fmt) => {
                const active = selectedFormat === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => {
                      setSelectedFormat(fmt);
                      setAddedToCart(false);
                    }}
                    className={`rounded p-2.5 text-left transition-colors ${
                      active
                        ? 'border-2 border-light-primary bg-light-primary-container/50'
                        : 'border border-light-outline-variant bg-light-surface hover:border-light-primary'
                    }`}
                  >
                    <p
                      className={`font-label text-label-md capitalize ${
                        fmt === 'live'
                          ? 'text-light-secondary'
                          : active
                          ? 'text-light-primary'
                          : 'text-light-on-surface'
                      }`}
                    >
                      {fmt}
                    </p>
                    <p className="font-mono text-mono-md tabular-nums text-light-on-surface">
                      {formatCurrency(course.pricing[fmt])}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-baseline gap-3 mb-4">
              <span className="font-headline text-display-md tabular-nums text-light-on-surface">
                {formatCurrency(selectedPrice)}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                one-time educator fee
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                className={`w-full inline-flex items-center justify-center gap-2 rounded px-5 py-3 shadow-sm transition-colors ${
                  addedToCart
                    ? 'bg-success text-on-success'
                    : 'bg-light-primary text-light-on-primary hover:bg-primary-800'
                }`}
              >
                {addedToCart ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                <span className="font-label text-label-lg">
                  {addedToCart ? 'Added to Training Cart' : ctaText}
                </span>
              </button>

              <button
                type="button"
                onClick={handleOpenPlayer}
                className="w-full inline-flex items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest px-5 py-3 text-light-on-surface hover:bg-light-surface-container-low transition-colors"
              >
                <span className="font-label text-label-lg">Open Training Player</span>
              </button>
            </div>

            <div className="mt-5 pt-5 border-t border-light-surface-container-low flex flex-col gap-2.5 font-body text-body-sm text-light-on-surface-variant">
              <div className="flex items-center justify-between">
                <span>Online: Stream 1080p anytime</span>
                <Check className="h-4 w-4 text-success" />
              </div>
              <div className="flex items-center justify-between">
                <span>Offline: Encrypted video download</span>
                <Check className="h-4 w-4 text-success" />
              </div>
              <div className="flex items-center justify-between">
                <span>Live: Interactive workshop + Q&amp;A</span>
                <Check className="h-4 w-4 text-success" />
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-8 sm:py-10 grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 flex flex-col gap-10">
          {/* What teachers will learn */}
          <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface mb-4">
              What teachers will learn
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {course.learningObjectives.map((obj, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-light-primary shrink-0 mt-0.5" />
                  <span className="font-body text-body-md text-light-on-surface-variant">{obj}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Training Curriculum Accordion */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Training Curriculum
              </h2>
              <span className="font-body text-body-sm tabular-nums text-light-on-surface-variant">
                {course.modules.length} modules · {totalLessons} lessons · {course.durationLabel}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {course.modules.map((mod) => {
                const isOpen = Boolean(openModuleIds[mod.id]);
                return (
                  <div
                    key={mod.id}
                    className="rounded-md border border-light-surface-container bg-light-surface-container-lowest overflow-hidden shadow-sm"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenModuleIds((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                      }
                      className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-light-surface-container-low/60 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 text-light-primary" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-light-outline" />
                        )}
                        <span className="font-title text-title-md text-light-on-surface">{mod.title}</span>
                      </div>
                      <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                        {mod.lessons.length} items
                      </span>
                    </button>

                    {isOpen && (
                      <div className="border-t border-light-surface-container-low divide-y divide-light-surface-container-low">
                        {mod.lessons.map((lesson) => (
                          <div key={lesson.id} className="flex items-center justify-between px-5 py-3">
                            <div className="flex items-center gap-3">
                              {lesson.type === 'pdf' ? (
                                <FileText className="h-4 w-4 text-light-outline" />
                              ) : (
                                <PlayCircle
                                  className={`h-4 w-4 ${
                                    lesson.isFreePreview ? 'text-light-primary' : 'text-light-outline'
                                  }`}
                                />
                              )}
                              <span className="font-body text-body-md text-light-on-surface">
                                {lesson.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              {lesson.isFreePreview && (
                                <button
                                  type="button"
                                  onClick={handleOpenPlayer}
                                  className="font-label text-label-md text-light-primary hover:underline"
                                >
                                  Free Preview
                                </button>
                              )}
                              <span className="font-mono text-mono-md tabular-nums text-light-outline">
                                {lesson.duration}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Requirements & Master Trainer */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm">
              <h3 className="font-title text-title-lg text-light-on-surface mb-3">Who This Is For</h3>
              <ul className="flex flex-col gap-2.5 font-body text-body-md text-light-on-surface-variant list-disc pl-5">
                {course.targetAudience.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm">
              <h3 className="font-title text-title-lg text-light-on-surface mb-3">Master Trainer</h3>
              <div className="flex items-center gap-3.5 mb-3">
                <SafeImage
                  src={course.trainerAvatar}
                  fallbackType="avatar"
                  alt={course.trainerName}
                  className="h-12 w-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-title text-title-md text-light-on-surface">{course.trainerName}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {course.trainerTitle} · {course.trainerTrainedCount.toLocaleString()} Teachers
                  </p>
                </div>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">{course.trainerBio}</p>
            </div>

            <CourseReviewsSection
              courseId={course.id}
              baseRating={course.rating}
              baseReviewCount={course.reviewCount}
            />
          </section>
        </div>

        {/* Relevant Related Trainings */}
        <aside className="lg:col-span-4 flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {course.targetAudienceRole === 'student'
                ? 'Relevant Related Courses'
                : 'Relevant Related Trainings'}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              Matched by subject track &amp; audience
            </p>
          </div>
          {related.map((rel) => (
            <Link
              key={rel.id}
              to={`/courses/${rel.id}`}
              className="card-interactive flex gap-3.5 rounded-md border border-light-surface-container bg-light-surface-container-lowest p-3.5 shadow-sm hover:border-light-primary"
            >
              <SafeImage
                src={rel.thumbnail}
                alt={rel.title}
                className="h-20 w-28 rounded object-cover shrink-0"
              />
              <div className="flex flex-col justify-between min-w-0">
                <span className="font-label text-[11px] text-light-tertiary truncate">
                  {rel.categoryName}
                </span>
                <h3 className="font-title text-title-md text-light-on-surface line-clamp-2">
                  {rel.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {rel.trainerName} · {rel.rating} ★
                </p>
                <span className="font-label text-label-lg tabular-nums text-light-primary">
                  From {formatCurrency(rel.pricing.online)}
                </span>
              </div>
            </Link>
          ))}
        </aside>
      </div>
    </PublicLayout>
  );
};
