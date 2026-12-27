import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, GraduationCap, PlayCircle, Sparkles, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EMRC_CHANNEL_URL, STITCH_IMAGES } from '../../assets/images';
import { PortalSignInCard } from '../../components/auth/PortalSignInCard';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';
import { services } from '../../services';
import { Course } from '../../types';
import { formatCurrency } from '../../utils/format';

export const TeacherLandingPage: React.FC = () => {
  useDocumentTitle('Teacher Portal — EMRC Osmania University | EMRC Learning Hub');
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    services.courses.getPublished('teacher').then(setCourses);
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
    <PublicLayout searchQuery={searchQuery} onSearchChange={setSearchQuery} portalMode="teacher">
      {/* Teacher Faculty Hero */}
      <section className="border-b border-light-surface-container bg-light-surface-container-lowest py-10 sm:py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-light-primary-container px-3.5 py-1.5 font-label text-label-md text-light-on-primary-container">
              <Sparkles className="h-4 w-4 text-light-primary" aria-hidden="true" />
              <span>Teacher Portal · EMRC Osmania University Faculty Development</span>
            </span>

            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-balance text-light-on-surface">
              Faculty Development &amp; Accredited Teacher Training.
            </h1>

            <p className="font-body text-body-lg text-pretty max-w-prose text-light-on-surface-variant">
              Dedicated portal for college lecturers and educators powered by EMRC, Osmania
              University. Earn accredited PD hours, access 4-quadrant pedagogy modules, and join
              live faculty coaching workshops.
            </p>

            <ul className="flex flex-wrap gap-x-6 gap-y-2 font-body text-body-sm text-light-on-surface-variant">
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span>Viksit Bharat 2047 &amp; NEP 2020</span>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span>Online · Offline · Live Workshops</span>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4 text-light-primary" />
                <span>Verified PD Certificates</span>
              </li>
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={user?.role === 'teacher' ? '/teacher/dashboard' : '/login?role=teacher'}
                className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-3 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 transition-colors"
              >
                <GraduationCap className="h-5 w-5" />
                <span>{user?.role === 'teacher' ? 'Open Teacher Dashboard' : 'Enter Teacher Portal'}</span>
              </Link>
              <Link
                to="/register?role=teacher"
                className="inline-flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface px-5 py-3 font-label text-label-lg text-light-on-surface hover:border-light-primary transition-colors"
              >
                <span>Register as Teacher</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-light-surface-container bg-light-surface shadow-sm">
              <SafeImage
                src={STITCH_IMAGES.heroTraining}
                alt="EMRC Osmania University Faculty Training"
                className="h-64 w-full object-cover"
              />
              <div className="bg-light-surface-container-lowest p-5 flex items-center justify-between gap-4 border-t border-light-surface-container">
                <div>
                  <p className="font-title text-title-md text-light-on-surface">@EmrcOsmania Series</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Digital Higher Ed · Writing · Climate · Social Sciences
                  </p>
                </div>
                <a
                  href={EMRC_CHANNEL_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline shrink-0"
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>Channel</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {!user && (
        <section className="py-8 border-b border-light-surface-container bg-light-surface-container-low/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col gap-3">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-light-primary-container px-3 py-1 font-label text-label-sm text-light-primary">
                Faculty &amp; Educator Access
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Sign in to your Teacher Training Workspace
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-xl">
                Access enrolled EMRC Osmania University PD courses, download offline learning packs, join Zoom/Google Meet sessions, and track your PD hours.
              </p>
            </div>
            <div className="lg:col-span-5">
              <PortalSignInCard portalRole="teacher" />
            </div>
          </div>
        </section>
      )}

      {/* Teacher-Targeted Courses */}
      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Teacher Training Courses
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Courses curated for Faculty &amp; Teachers ({filtered.length} published).
              </p>
            </div>
            <Link
              to={user?.role === 'teacher' ? '/teacher/catalog' : '/login?role=teacher'}
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              Open Teacher Catalog →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course) => (
              <article
                key={course.id}
                className="rounded-md border border-light-surface-container bg-light-surface-container-lowest overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <SafeImage
                    src={course.thumbnail}
                    alt={course.title}
                    className="h-44 w-full object-cover"
                  />
                  <div className="p-5 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-label-sm font-label">
                      <span className="text-light-primary">{course.categoryName}</span>
                      <span className="inline-flex items-center gap-1 text-light-on-surface-variant">
                        <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                        {course.rating}
                      </span>
                    </div>
                    <h3 className="font-title text-title-md text-light-on-surface">{course.title}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {course.trainerName} · {course.pdHours} PD hrs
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
                    View Training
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
