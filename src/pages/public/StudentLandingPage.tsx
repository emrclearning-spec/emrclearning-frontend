import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  GraduationCap,
  PlayCircle,
  Sparkles,
  Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SANSKRIT_ACADEMY_URL, STITCH_IMAGES } from '../../assets/images';
import { PortalSignInCard } from '../../components/auth/PortalSignInCard';
import { PortalCouponBanner } from '../../components/common/PortalCouponBanner';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { STUDENT_UPCOMING_SUBJECTS } from '../../data/mockData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';
import { services } from '../../services';
import { Course } from '../../types';
import { formatCurrency } from '../../utils/format';

const SANSKRIT_ACADEMY_PROGRAMS = [
  {
    title: 'OU Degree Sem-I & II Sanskrit',
    desc: 'B.A., B.Sc., B.Com. & BBA syllabus, Sandhulu, Shabdas, Samasa & model question patterns.',
    to: '/courses/crs-skt-sem1',
  },
  {
    title: 'Spoken Sanskrit (Prathama Deeksha)',
    desc: 'Levels I–IV functional & conversational Sanskrit batches from Sanskrit Academy OU.',
    to: '/courses/crs-skt-deeksha',
  },
  {
    title: 'Diploma in Bhagavadgeeta & Vyakarana',
    desc: 'Structured scriptural study, Panini grammar, and classical commentaries.',
    to: '/courses/crs-skt-sem2',
  },
  {
    title: 'M.A. Indian Knowledge Systems (IKS)',
    desc: 'Vedic Science, Darshana, Sahitya, Ayurveda, Jyotisha & Computational Linguistics.',
    to: '/courses/crs-skt-deeksha',
  },
];

export const StudentLandingPage: React.FC = () => {
  useDocumentTitle('Student Portal — Subject-Wise Learning | EMRC Learning Hub', {
    description:
      'Subject-wise university video lectures on EMRC Learning Hub. Explore OU Degree Semester-I & II Sanskrit, Sandhulu, Shabdas, Prathama Deeksha, Bhagavad Gita & upcoming subjects.',
    noIndex: false,
  });
  const { user } = useAuth();
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    services.courses.getPublished('student').then(setCourses);
  }, []);

  const filtered = courses.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.subtitle.toLowerCase().includes(q) ||
      c.categoryName.toLowerCase().includes(q)
    );
  });

  return (
    <PublicLayout searchQuery={searchQuery} onSearchChange={setSearchQuery} portalMode="student">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
        <PortalCouponBanner audience="student" />
      </div>
      {/* Student Hero */}
      <section className="border-b border-light-surface-container bg-gradient-to-br from-[#F8FAFF] via-[#F1F5FF] to-[#EEF2FF] text-light-on-surface py-10 sm:py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7 flex flex-col gap-5 animate-fade-in-up">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white border border-light-outline-variant/60 px-3.5 py-1.5 font-label text-label-md text-light-on-surface-variant shadow-sm">
              <Sparkles className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
              <span>Student Portal · EMRC &amp; Osmania University</span>
            </span>

            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-balance text-slate-900">
              Subject-Wise Video Learning{' '}
              <span className="bg-gradient-to-r from-[#4F46E5] to-[#6366F1] bg-clip-text text-transparent block">
                for University Students.
              </span>
            </h1>

            <p className="font-body text-body-lg text-pretty max-w-prose text-slate-600">
              Organized by degree subject for clear, distraction-free study.{' '}
              <strong className="text-slate-900">Sanskrit</strong> is now live in partnership with{' '}
              <a
                href={SANSKRIT_ACADEMY_URL}
                target="_blank"
                rel="noreferrer"
                className="text-[#4F46E5] underline hover:text-indigo-700"
              >
                Sanskrit Academy OU
              </a>{' '}
              (OU Degree Sem-I &amp; II, Sandhulu, Shabdas, Prathama Deeksha &amp; Bhagavad Gita),
              with Mathematics, Sciences, Commerce &amp; Computer Science tracks rolling out next.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={
                  user?.role === 'student'
                    ? '/student/subjects'
                    : '/login?role=student'
                }
                className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-3 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 transition-colors"
              >
                <GraduationCap className="h-5 w-5" />
                <span>
                  {user?.role === 'student'
                    ? 'Open Subject-Wise Videos'
                    : 'Enter Student Portal'}
                </span>
              </Link>
              <Link
                to="/register?role=student"
                className="inline-flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-5 py-3 font-label text-label-lg text-light-on-surface hover:border-light-primary transition-colors"
              >
                <span>Register as Student</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 animate-fade-in-up animate-delay-100">
            <div className="animate-float-slow overflow-hidden rounded-lg border border-white/20 bg-white/10 backdrop-blur-sm shadow-xl">
              <SafeImage
                src={STITCH_IMAGES.sanskritSem1}
                alt="OU Degree 1st Year Sanskrit Semester-I Lecture"
                className="h-64 w-full object-cover"
              />
              <div className="bg-light-surface-container-lowest p-5 flex items-center justify-between gap-4 border-t border-light-surface-container">
                <div>
                  <p className="font-title text-title-md text-light-on-surface">
                    OU Degree Sem-I &amp; II Sanskrit
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Sandhulu · Shabdas · Question Paper Pattern
                  </p>
                </div>
                <Link
                  to="/preview/crs-skt-sem1"
                  className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline shrink-0"
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>Preview</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {!user && (
        <section className="py-8 border-b border-light-surface-container bg-light-surface-container-low/60">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col gap-3">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-light-tertiary-container px-3 py-1 font-label text-label-sm text-light-on-tertiary-container">
                Student Portal Access
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Sign in to your Student Learning Portal
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-xl">
                Continue your OU Degree Semester I &amp; II Sanskrit lectures, Spoken Sanskrit (Prathama Deeksha), quizzes, and live doubt-clearing sessions.
              </p>
            </div>
            <div className="lg:col-span-5">
              <PortalSignInCard portalRole="student" />
            </div>
          </div>
        </section>
      )}
      {/* Subject Directory: Sanskrit Live + Upcoming Subjects */}
      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Student Subjects &amp; Curriculum Tracks
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Sanskrit tracks are live now; additional university subjects are scheduled for upcoming releases.
              </p>
            </div>
            <a
              href={SANSKRIT_ACADEMY_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline"
            >
              <span>Visit sanskritacademy.net</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SANSKRIT_ACADEMY_PROGRAMS.map((item) => (
              <Link
                key={item.title}
                to={user?.role === 'student' ? '/student/subjects' : item.to}
                className="card-interactive group rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm hover:border-light-primary hover:shadow-md flex flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded bg-light-tertiary-container text-light-tertiary">
                      <BookOpen className="h-4 w-4" />
                    </span>
                    <span className="rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-sm text-light-on-primary-container">
                      Live Now
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-light-on-surface group-hover:text-light-primary transition-colors mt-1">
                    {item.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{item.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1 font-label text-label-md text-light-primary pt-1">
                  <span>Explore Track</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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
                className="text-left rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-low/50 p-4 hover:border-light-primary hover:bg-light-surface-container-lowest transition-colors flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-title text-title-sm text-light-on-surface">{sub.name}</h3>
                    <span className="rounded-full bg-light-surface-container px-2 py-0.5 font-label text-[11px] text-light-on-surface-variant shrink-0">
                      {sub.status}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    {sub.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>


      {/* Student Courses */}
      <section className="py-10 sm:py-12 border-t border-light-surface-container bg-light-surface-container-lowest">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Available Student Courses &amp; Playlists
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Courses published for Students ({filtered.length} active in Sanskrit).
              </p>
            </div>
            <Link
              to={user?.role === 'student' ? '/student/subjects' : '/login?role=student'}
              className="inline-flex items-center gap-1 font-label text-label-lg text-light-primary hover:underline"
            >
              <span>Subject-Wise Video Explorer</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course) => (
              <article
                key={course.id}
                className="card-interactive rounded-md border border-light-surface-container bg-light-surface overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <SafeImage
                    src={course.thumbnail}
                    alt={course.title}
                    className="h-44 w-full object-cover"
                  />
                  <div className="p-5 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-label-sm font-label">
                      <span className="text-light-tertiary">{course.categoryName}</span>
                      <span className="inline-flex items-center gap-1 text-light-on-surface-variant">
                        <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                        {course.rating}
                      </span>
                    </div>
                    <h3 className="font-title text-title-md text-light-on-surface">{course.title}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {course.trainerName} · {course.durationLabel}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 flex items-center justify-between border-t border-light-surface-container-low pt-3">
                  <span className="font-headline text-title-md tabular-nums text-light-primary">
                    {formatCurrency(course.pricing.online)}
                  </span>
                  <Link
                    to={`/courses/${course.id}`}
                    className="rounded bg-light-primary px-4 py-2 font-label text-label-md text-light-on-primary hover:bg-primary-800"
                  >
                    Open Course
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
