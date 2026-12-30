import React, { useState } from 'react';
import { GraduationCap, Menu, Search, ShoppingCart, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { EMRC_CHANNEL_URL } from '../assets/images';
import { CartDrawerModal } from '../components/modals/CartDrawerModal';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface PublicLayoutProps {
  children: React.ReactNode;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  showSearch?: boolean;
  portalMode?: 'all' | 'teacher' | 'student';
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({
  children,
  searchQuery = '',
  onSearchChange,
  showSearch = true,
  portalMode,
}) => {
  const { items, setIsCartOpen } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const resolvedMode: 'all' | 'teacher' | 'student' =
    portalMode ||
    (location.pathname.startsWith('/student') || location.pathname.startsWith('/for-students')
      ? 'student'
      : 'teacher');

  const handleNavSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onSearchChange) {
      onSearchChange(e.target.value);
    }
  };

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <header className="sticky top-0 z-30 border-b border-white/15 bg-[#333B7D] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1.5 sm:gap-3 px-2.5 sm:px-6">
          <div className="flex items-center gap-1.5 sm:gap-3 md:gap-8 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle mobile menu"
              className="md:hidden inline-flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded border border-white/20 text-white shrink-0"
            >
              {mobileMenuOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
            </button>
            <Link
              to={resolvedMode === 'student' ? '/student' : '/'}
              className="flex items-center gap-1.5 sm:gap-2.5 shrink-0"
            >
              <span className="inline-flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-[#4F46E5] text-white shrink-0">
                <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </span>
              <span className="font-headline text-[14px] sm:text-title-lg leading-tight text-white whitespace-nowrap">
                EMRC Learning Hub
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-5" aria-label="Main navigation">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  isActive
                    ? 'rounded-lg bg-[#4F46E5] px-3 py-1.5 font-label text-label-md text-white shadow-sm transition-colors whitespace-nowrap'
                    : 'font-label text-label-lg text-slate-200 hover:text-white transition-colors whitespace-nowrap'
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/for-teachers"
                className={({ isActive }) =>
                  isActive
                    ? 'rounded-lg bg-[#4F46E5] px-3 py-1.5 font-label text-label-md text-white shadow-sm transition-colors whitespace-nowrap'
                    : 'font-label text-label-lg text-slate-200 hover:text-white transition-colors whitespace-nowrap'
                }
              >
                For Teachers
              </NavLink>
              <NavLink
                to="/for-students"
                className={({ isActive }) =>
                  isActive
                    ? 'rounded-lg bg-[#4F46E5] px-3 py-1.5 font-label text-label-md text-white shadow-sm transition-colors whitespace-nowrap'
                    : 'font-label text-label-lg text-slate-200 hover:text-white transition-colors whitespace-nowrap'
                }
              >
                For Students
              </NavLink>
              <button
                type="button"
                onClick={() => scrollToSection('categories')}
                className="font-label text-label-lg text-slate-200 hover:text-white transition-colors whitespace-nowrap"
              >
                Tracks
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('live-sessions')}
                className="font-label text-label-lg text-slate-200 hover:text-white transition-colors whitespace-nowrap"
              >
                Live Sessions
              </button>
            </nav>
          </div>

          {showSearch && (
            <div className="hidden lg:flex flex-1 max-w-md mx-4">
              <div className="relative w-full flex items-center">
                <span aria-hidden="true" className="pointer-events-none absolute left-3.5 text-light-outline">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={handleNavSearch}
                  placeholder={
                    resolvedMode === 'student'
                      ? 'Search subjects, Sanskrit, or degree videos...'
                      : 'Search teacher trainings, pedagogy, or EdTech...'
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Shopping cart"
              className="relative inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/15 transition-colors shrink-0"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              {items.length > 0 && (
                <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-light-secondary px-1 font-label text-label-md tabular-nums text-light-on-secondary">
                  {items.length}
                </span>
              )}
            </button>
            {!user ? (
              <button
                type="button"
                onClick={() =>
                  navigate(
                    resolvedMode === 'student' ? '/login?role=student' : '/login?role=teacher'
                  )
                }
                className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#4F46E5] to-[#6366F1] px-2.5 sm:px-4 py-1.5 sm:py-2 text-white shadow-sm transition-opacity hover:opacity-95 shrink-0"
              >
                <span className="font-label text-[12px] sm:text-label-lg whitespace-nowrap">
                  Sign In
                </span>
              </button>
            ) : (
              <Link
                to={
                  user.role === 'admin'
                    ? '/admin/dashboard'
                    : user.role === 'student'
                    ? '/student/dashboard'
                    : '/teacher/dashboard'
                }
                className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#4F46E5] to-[#6366F1] px-2.5 sm:px-4 py-1.5 sm:py-2 text-white shadow-sm transition-opacity hover:opacity-95 shrink-0"
              >
                <span className="font-label text-[12px] sm:text-label-lg whitespace-nowrap">
                  Dashboard
                </span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-light-surface-container bg-light-surface-container-lowest px-4 py-4 flex flex-col gap-3">
            {showSearch && (
              <div className="relative flex items-center">
                <span aria-hidden="true" className="pointer-events-none absolute left-3.5 text-light-outline">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={handleNavSearch}
                  placeholder={
                    resolvedMode === 'student'
                      ? 'Search subjects or videos...'
                      : 'Search teacher trainings...'
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
                />
              </div>
            )}

            <nav className="grid grid-cols-2 gap-2" aria-label="Mobile navigation">
              <button
                type="button"
                onClick={() => scrollToSection('categories')}
                className="rounded border border-light-surface-container bg-light-surface px-3 py-2 text-left font-label text-label-md text-light-on-surface"
              >
                Training Tracks
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('featured')}
                className="rounded border border-light-surface-container bg-light-surface px-3 py-2 text-left font-label text-label-md text-light-on-surface"
              >
                Training Videos
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('live-sessions')}
                className="rounded border border-light-primary/40 bg-light-primary-container/30 px-3 py-2 text-left font-label text-label-md text-light-primary col-span-2"
              >
                Online Live Sessions
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('instructors')}
                className="rounded border border-light-surface-container bg-light-surface px-3 py-2 text-left font-label text-label-md text-light-on-surface"
              >
                Master Trainers
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('pricing')}
                className="rounded border border-light-surface-container bg-light-surface px-3 py-2 text-left font-label text-label-md text-light-on-surface"
              >
                Online · Offline · Live
              </button>
            </nav>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-light-surface-container-low">
              {resolvedMode !== 'student' && (
                <Link
                  to="/for-teachers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center rounded border border-light-outline-variant px-2 py-2 font-label text-label-sm text-light-on-surface"
                >
                  Teacher Portal
                </Link>
              )}
              {resolvedMode !== 'teacher' && (
                <Link
                  to="/for-students"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center rounded border border-light-primary/40 bg-light-tertiary-container/40 px-2 py-2 font-label text-label-sm text-light-primary"
                >
                  Student Portal
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-white/15 bg-[#333B7D] py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-6 px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-title text-title-md text-white">EMRC Learning Hub</span>
            <span className="font-body text-body-sm text-slate-300 ml-2">
              © 2026 EMRC Osmania University, Hyderabad.
            </span>
          </div>
          <nav className="flex flex-wrap items-center gap-6" aria-label="Footer navigation">
            <a
              href={EMRC_CHANNEL_URL}
              target="_blank"
              rel="noreferrer"
              className="font-body text-body-sm text-slate-200 hover:text-white transition-colors"
            >
              @EmrcOsmania YouTube
            </a>
            <Link
              to={
                resolvedMode === 'student'
                  ? '/login?role=student'
                  : resolvedMode === 'teacher'
                    ? '/login?role=teacher'
                    : '/login'
              }
              className="font-body text-body-sm text-slate-200 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              to={
                resolvedMode === 'student'
                  ? '/register?role=student'
                  : '/register?role=teacher'
              }
              className="font-body text-body-sm text-slate-200 hover:text-white transition-colors"
            >
              {resolvedMode === 'student' ? 'Register Student' : 'Register Teacher'}
            </Link>
          </nav>
        </div>
      </footer>

      <CartDrawerModal />
    </div>
  );
};
