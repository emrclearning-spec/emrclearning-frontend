import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Layers,
  PlayCircle,
  Radio,
  Search,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { EMRC_CHANNEL_URL, STITCH_IMAGES } from '../../assets/images';
import { PortalCouponBanner } from '../../components/common/PortalCouponBanner';
import { LiveSessionRoomModal } from '../../components/modals/LiveSessionRoomModal';
import { CategoryIcon } from '../../components/ui/CategoryIcon';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PublicLayout } from '../../layouts/PublicLayout';
import { services } from '../../services';
import { Category, Course, LiveSession } from '../../types';
import { formatCurrency } from '../../utils/format';

export const LandingPage: React.FC = () => {
  useDocumentTitle('EMRC Learning Hub — Osmania University Faculty & Teacher Training', {
    description:
      'Accredited faculty development and teacher training courses by EMRC, Osmania University, Hyderabad. Stream 4-quadrant lectures, save offline, and join live workshops.',
    noIndex: false,
  });

  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [liveSessions, setLiveSessions] = useState<LiveSession[]>([]);
  const [activeLiveRoom, setActiveLiveRoom] = useState<LiveSession | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);

  const heroSlides = useMemo(() => {
    const base = [
      {
        id: 'crs-1',
        title: '@EmrcOsmania · Online, Offline & Live',
        subtitle: 'EMRC OU Hyderabad playlists & video training modules',
        thumbnail: STITCH_IMAGES.heroTraining,
        badge: 'Live & On-Demand · 4-Quadrant Modules',
      },
      ...courses.slice(0, 4).map((c) => ({
        id: c.id,
        title: c.title,
        subtitle: c.trainerName || 'EMRC Osmania University',
        thumbnail: c.thumbnail,
        badge: `${c.categoryName} · ${c.durationLabel}`,
      })),
    ];
    return base;
  }, [courses]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const currentHero = heroSlides[heroSlideIdx % heroSlides.length] || heroSlides[0];

  useEffect(() => {
    services.courses.getPublished('teacher').then(setCourses);
    services.categories.getAll().then((cats) => setCategories(cats.filter((cat) => !cat.id.startsWith('cat-sanskrit'))));
    services.liveSessions.getAll().then(setLiveSessions);
  }, []);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const el = document.getElementById('featured');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <PublicLayout searchQuery={searchQuery} onSearchChange={setSearchQuery} portalMode="teacher">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
        <PortalCouponBanner audience="teacher" />
      </div>
      {/* Hero Section */}
      <section className="border-b border-light-surface-container bg-gradient-to-br from-[#F8FAFF] via-[#F1F5FF] to-[#EEF2FF] text-light-on-surface py-8 sm:py-12 lg:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 sm:gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white border border-light-outline-variant/60 px-3.5 py-1.5 text-light-on-surface-variant shadow-sm">
              <Sparkles className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
              <span className="font-label text-label-md">
                EMRC · Osmania University, Hyderabad · Faculty &amp; Student Portal
              </span>
            </span>

            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-balance text-slate-900">
              Empowering Educators.{' '}
              <span className="bg-gradient-to-r from-[#4F46E5] to-[#6366F1] bg-clip-text text-transparent block">
                Inspiring Every Learner.
              </span>
            </h1>

            <p className="font-body text-body-lg text-pretty max-w-prose text-slate-600">
              Official digital learning hub by Educational Multimedia Research Centre (EMRC),
              Osmania University. Stream 4-quadrant faculty workshops and degree courses online,
              download offline, or join live sessions.
            </p>

            {/* Quick Audience Filter Pills */}
            <div className="inline-flex w-fit items-center gap-1 rounded-full bg-slate-200/70 p-1">
              <Link
                to="/for-teachers"
                className="rounded-full bg-white px-3.5 py-1 font-label text-label-md text-slate-900 shadow-sm"
              >
                All Courses
              </Link>
              <Link
                to="/for-teachers"
                className="rounded-full px-3.5 py-1 font-label text-label-md text-slate-600 hover:text-slate-900 transition-colors"
              >
                For Teachers
              </Link>
              <Link
                to="/for-students"
                className="rounded-full px-3.5 py-1 font-label text-label-md text-slate-600 hover:text-slate-900 transition-colors"
              >
                For Students
              </Link>
            </div>

            {/* Hero Search Bar */}
            <form
              onSubmit={handleHeroSearchSubmit}
              className="flex flex-col sm:flex-row gap-2 rounded-xl border border-light-outline-variant/60 bg-white p-1.5 shadow-sm"
            >
              <div className="relative flex-1 flex items-center">
                <span aria-hidden="true" className="pointer-events-none absolute left-3.5 text-light-outline">
                  <Search className="h-5 w-5" />
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search faculty workshops, degree subjects, or Sanskrit..."
                  className="w-full rounded-lg bg-transparent pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#4F46E5] to-[#6366F1] px-6 py-2.5 text-white shadow-sm transition-opacity hover:opacity-95"
              >
                <span className="font-label text-label-lg">Explore →</span>
              </button>
            </form>

            {/* Trust Stats */}
            <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-3 border-t border-slate-200">
              <div>
                <p className="font-headline text-headline-md tabular-nums text-slate-900">4,820+</p>
                <p className="font-body text-body-sm text-slate-600">Teachers &amp; Students</p>
              </div>
              <div className="border-l border-slate-200 pl-3 sm:pl-6">
                <p className="font-headline text-headline-md tabular-nums text-slate-900">184</p>
                <p className="font-body text-body-sm text-slate-600">4-Quadrant Modules</p>
              </div>
              <div className="border-l border-slate-200 pl-3 sm:pl-6">
                <p className="font-headline text-headline-md tabular-nums text-slate-900">4.9 ★</p>
                <p className="font-body text-body-sm text-slate-600">Academic Rating</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative pt-4">
            <div className="hidden sm:flex items-center justify-between px-2 mb-2">
              <span className="rounded-full border border-light-surface-container bg-light-surface-container-lowest px-3 py-1 font-label text-label-sm text-light-on-surface-variant shadow-sm">
                4-Quadrant Pedagogy
              </span>
              <span className="rounded-full border border-light-surface-container bg-light-surface-container-lowest px-3 py-1 font-label text-label-sm text-light-on-surface-variant shadow-sm">
                UGC / CEC Certified
              </span>
            </div>
            <div className="relative overflow-hidden rounded-xl border border-light-surface-container bg-light-surface-container-low shadow-md">
              <div className="relative">
                <SafeImage
                  src={currentHero.thumbnail}
                  alt={currentHero.title}
                  className="h-56 sm:h-80 lg:h-96 w-full object-cover transition-all duration-500"
                />
                <span className="absolute top-3 left-3 rounded-full bg-slate-900/65 backdrop-blur-sm px-3 py-1 font-label text-label-sm text-white">
                  {currentHero.badge}
                </span>
                <Link
                  to={`/preview/${currentHero.id}`}
                  aria-label="Preview Player"
                  className="absolute inset-0 flex items-center justify-center group"
                >
                  <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-light-primary shadow-lg transition-transform group-hover:scale-105">
                    <PlayCircle className="h-9 w-9" />
                  </span>
                </Link>
                {heroSlides.length > 1 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-slate-900/50 backdrop-blur-sm px-2.5 py-1">
                    {heroSlides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setHeroSlideIdx(idx)}
                        aria-label={`Show slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === heroSlideIdx ? 'w-5 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
              <div className="border-t border-light-surface-container bg-light-surface-container-lowest p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-light-secondary-container text-light-secondary shrink-0">
                    <PlayCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-on-surface truncate">
                      {currentHero.title}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {currentHero.subtitle}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <Link
                    to={`/preview/${currentHero.id}`}
                    className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline"
                  >
                    <PlayCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Preview Player →</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Categories */}
      <section id="categories" className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Explore the catalogue.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Choose a focus area to filter admin-curated training videos.
              </p>
            </div>
            {(selectedCategory !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="font-label text-label-lg text-light-primary hover:underline"
              >
                Show all trainings
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`flex flex-col items-start gap-3 rounded-md p-4 text-left transition-all hover:shadow-sm ${
                selectedCategory === 'all'
                  ? 'border border-light-primary bg-light-primary-container/50'
                  : 'border border-light-surface-container bg-light-surface-container-lowest hover:border-light-primary'
              }`}
            >
              <span
                className={`inline-flex h-10 w-10 items-center justify-center rounded ${
                  selectedCategory === 'all'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-primary-container text-light-primary'
                }`}
              >
                <Layers className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-title text-title-md text-light-on-surface">All Tracks</p>
                <p className="font-body text-body-sm tabular-nums text-light-on-surface-variant">
                  {categories.reduce((acc, cat) => acc + cat.videoCount, 0)} videos
                </p>
              </div>
            </button>

            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              const iconBg =
                cat.colorVariant === 'secondary'
                  ? 'bg-light-secondary-container text-light-secondary'
                  : cat.colorVariant === 'tertiary'
                  ? 'bg-light-tertiary-container text-light-tertiary'
                  : 'bg-light-primary-container text-light-primary';

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex flex-col items-start gap-3 rounded-md p-4 text-left transition-all hover:shadow-sm ${
                    active
                      ? 'border border-light-primary bg-light-primary-container/50'
                      : 'border border-light-surface-container bg-light-surface-container-lowest hover:border-light-primary'
                  }`}
                >
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded ${
                      active ? 'bg-light-primary text-light-on-primary' : iconBg
                    }`}
                  >
                    <CategoryIcon name={cat.icon} className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">{cat.name}</p>
                    <p className="font-body text-body-sm tabular-nums text-light-on-surface-variant">
                      {cat.videoCount} videos
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Admin-Led Master Trainers */}
      <section id="instructors" className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Meet the master trainers.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Every training series is produced by EMRC, Osmania University, Hyderabad &amp;
                university faculty coordinators.
              </p>
            </div>
            <a
              href={EMRC_CHANNEL_URL}
              target="_blank"
              rel="noreferrer"
              className="font-label text-label-lg text-light-primary hover:underline shrink-0"
            >
              Visit @EmrcOsmania Channel →
            </a>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                name: 'Dr. J. Upendar',
                role: 'EMRC Training Coordinator · UCE, OU Hyderabad',
                stats: 'NEP 2020 & TSCHE Academic Credit Lead',
                avatar: STITCH_IMAGES.trainerMarcus,
              },
              {
                name: 'Prof. Patrick Anthony',
                role: 'EMRC Production & Technical Session Lead',
                stats: '2,140+ educators trained · 4.9 ★',
                avatar: STITCH_IMAGES.trainerElena,
              },
              {
                name: 'Dr. Kavitha Rao',
                role: 'Environmental & STEM Faculty, OU',
                stats: '1,920+ educators trained · 4.9 ★',
                avatar: STITCH_IMAGES.trainerPriya,
              },
            ].map((trainer) => (
              <article
                key={trainer.name}
                className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex items-center gap-4"
              >
                <SafeImage
                  src={trainer.avatar}
                  fallbackType="avatar"
                  alt={trainer.name}
                  className="h-16 w-16 rounded-full object-cover shrink-0"
                />
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface">{trainer.name}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{trainer.role}</p>
                  <p className="font-label text-label-md tabular-nums text-light-primary mt-1">
                    {trainer.stats}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Online, Offline, and Live Pricing */}
      <section id="pricing" className="py-10 sm:py-12 border-t border-light-surface-container bg-[#EBF3FB]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 text-center max-w-2xl mx-auto">
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Choose a training format.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-2">
              Choose how you want to access each teacher-training video: Online streaming, Offline
              download, or Live interactive coaching.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 items-stretch">
            <article className="flex flex-col justify-between rounded-md border border-light-surface-container bg-light-surface p-6">
              <div>
                <h3 className="font-title text-title-lg text-light-on-surface">Online Video</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  Stream HD training modules anytime from any browser.
                </p>
                <p className="font-headline text-display-md tabular-nums text-light-on-surface mt-5">
                  ₹1,199{' '}
                  <span className="font-body text-body-md text-light-on-surface-variant line-through">
                    ₹1,599
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant"> / video</span>
                </p>
                <ul className="mt-6 flex flex-col gap-3 font-body text-body-md text-light-on-surface-variant">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success shrink-0" />
                    <span>1080p web &amp; mobile streaming</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success shrink-0" />
                    <span>Downloadable lesson plans &amp; rubrics</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success shrink-0" />
                    <span>PD completion certificate</span>
                  </li>
                </ul>
              </div>
              <Link
                to={
                  user
                    ? '/courses/crs-1?format=online'
                    : `/login?role=teacher&redirect=${encodeURIComponent('/courses/crs-1?format=online')}`
                }
                className="mt-8 inline-flex items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors"
              >
                Choose Online
              </Link>
            </article>

            <article className="flex flex-col justify-between rounded-md border-2 border-light-primary bg-light-surface-container-lowest p-6 shadow-sm">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-title text-title-lg text-light-on-surface">Offline Download</h3>
                  <span className="rounded-full bg-light-primary px-3 py-0.5 font-label text-label-sm text-light-on-primary">
                    Most Popular
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  Watch without internet in classrooms or commutes.
                </p>
                <p className="font-headline text-display-md tabular-nums text-light-on-surface mt-5">
                  ₹1,899{' '}
                  <span className="font-body text-body-md text-light-on-surface-variant line-through">
                    ₹2,299
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant"> / video</span>
                </p>
                <ul className="mt-6 flex flex-col gap-3 font-body text-body-md text-light-on-surface-variant">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success shrink-0" />
                    <span>Includes full Online streaming access</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success shrink-0" />
                    <span>Encrypted offline video downloads</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success shrink-0" />
                    <span>Auto-sync PD progress when online</span>
                  </li>
                </ul>
              </div>
              <Link
                to={
                  user
                    ? '/courses/crs-1?format=offline'
                    : `/login?role=teacher&redirect=${encodeURIComponent('/courses/crs-1?format=offline')}`
                }
                className="mt-8 inline-flex items-center justify-center rounded bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800 transition-colors"
              >
                Choose Offline Pack
              </Link>
            </article>

            <article className="flex flex-col justify-between rounded-md border border-light-surface-container bg-light-primary-container/30 p-6">
              <div>
                <h3 className="font-title text-title-lg text-light-on-surface">Live Training</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  Interactive live workshops with Admin Master Trainers.
                </p>
                <p className="font-headline text-display-md tabular-nums text-light-on-surface mt-5">
                  ₹3,299{' '}
                  <span className="font-body text-body-md text-light-on-surface-variant line-through">
                    ₹3,999
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant"> / seat</span>
                </p>
                <ul className="mt-6 flex flex-col gap-3 font-body text-body-md text-light-on-surface-variant">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-light-secondary shrink-0" />
                    <span>Live Q&amp;A &amp; classroom coaching</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-light-secondary shrink-0" />
                    <span>Includes Online + Offline replay</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-light-secondary shrink-0" />
                    <span>Accredited PD hours certificate</span>
                  </li>
                </ul>
              </div>
              <Link
                to={
                  user
                    ? '/courses/crs-2?format=live'
                    : `/login?role=teacher&redirect=${encodeURIComponent('/courses/crs-2?format=live')}`
                }
                className="mt-8 inline-flex items-center justify-center rounded bg-light-secondary px-4 py-2.5 font-label text-label-lg text-light-on-secondary hover:bg-secondary-700 transition-colors"
              >
                Book Live Seat
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* Online Live Training Sessions Section */}
      {liveSessions.length > 0 && (
        <section id="live-sessions" className="py-10 sm:py-12 border-t border-light-surface-container">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-light-secondary-container px-3 py-1 font-label text-label-sm text-light-on-secondary-container mb-2">
                  <Radio className="h-3.5 w-3.5 text-light-secondary animate-pulse" />
                  Live Online Classrooms
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-surface">
                  Live training sessions.
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  Join live interactive EMRC coaching rooms with Q&amp;A chat or reserve your seat
                  inside the Teacher Portal.
                </p>
              </div>
              <Link
                to={
                  user?.role === 'teacher'
                    ? '/teacher/live-sessions'
                    : user?.role === 'admin'
                    ? '/admin/live-sessions'
                    : `/login?role=teacher&redirect=${encodeURIComponent('/teacher/live-sessions')}`
                }
                className="font-label text-label-lg text-light-primary hover:underline shrink-0"
              >
                Open Live Workshops Portal →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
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
                .slice(0, 3)
                .map((session) => {
                const isLive = session.status === 'live';
                return (
                  <article
                    key={session.id}
                    className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        {isLive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-light-secondary-container px-2.5 py-0.5 font-label text-label-md text-light-on-secondary-container">
                            <Radio className="h-3.5 w-3.5 text-light-secondary animate-pulse" />
                            Live Now
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-md text-light-on-primary-container">
                            <Calendar className="h-3.5 w-3.5" />
                            Upcoming
                          </span>
                        )}
                        <span className="font-mono text-mono-md tabular-nums font-semibold text-light-on-surface">
                          {formatCurrency(session.seatPrice)}
                        </span>
                      </div>

                      <h3 className="font-title text-title-md text-light-on-surface">{session.title}</h3>

                      <div className="flex items-center gap-2.5">
                        <SafeImage
                          src={session.trainerAvatar}
                          fallbackType="avatar"
                          alt={session.trainerName}
                          className="h-8 w-8 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-label text-label-md text-light-on-surface truncate">
                            {session.trainerName}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                            {session.streamPlatform || 'OU Live Room'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-light-surface-container-low pt-3 font-body text-body-sm text-light-on-surface-variant">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-light-primary" />
                          {session.timeLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Users className="h-4 w-4 text-light-primary" />
                          {session.bookedTeacherIds.length + 28}/{session.capacity}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveLiveRoom(session)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded px-3.5 py-2 font-label text-label-md transition-colors ${
                          isLive
                            ? 'bg-light-primary text-light-on-primary hover:bg-primary-800'
                            : 'border border-light-primary text-light-primary hover:bg-light-primary-container/30'
                        }`}
                      >
                        <Video className="h-4 w-4" />
                        <span>{isLive ? 'Join Live Stream' : 'Preview Room'}</span>
                      </button>
                      <Link
                        to={
                          user?.role === 'teacher'
                            ? `/teacher/live-sessions?join=${session.id}`
                            : `/login?role=teacher&redirect=${encodeURIComponent(`/teacher/live-sessions?join=${session.id}`)}`
                        }
                        className="inline-flex items-center justify-center rounded border border-light-outline-variant bg-light-surface px-3.5 py-2 font-label text-label-md text-light-on-surface hover:border-light-primary"
                      >
                        Book Seat
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <LiveSessionRoomModal
        session={activeLiveRoom}
        onClose={() => setActiveLiveRoom(null)}
        isHost={user?.role === 'admin'}
      />
    </PublicLayout>
  );
};
