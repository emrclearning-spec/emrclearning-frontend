import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  Calendar,
  CreditCard,
  ExternalLink,
  FolderTree,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  PlusSquare,
  Search,
  ShieldCheck,
  Tag,
  Users,
  Video,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { SafeImage } from '../components/ui/SafeImage';
import { useAuth } from '../context/AuthContext';
import { services } from '../services';
import { NotificationItem } from '../types';

interface AdminLayoutProps {
  children: React.ReactNode;
  pageTitle?: string;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  searchPlaceholder?: string;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  pageTitle,
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Search teachers, training videos, or payments...',
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [courseCount, setCourseCount] = useState<number>(6);
  const [localSearch, setLocalSearch] = useState('');

  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    services.analytics.getNotifications('admin').then(setNotifications);
    services.courses.getAll().then((list) => setCourseCount(list.length));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = async () => {
    const next = await services.analytics.markAllNotificationsRead('admin');
    setNotifications(next);
  };

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onSearchChange) {
      onSearchChange(e.target.value);
    } else {
      setLocalSearch(e.target.value);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSearchChange && localSearch.trim()) {
      navigate(`/admin/courses?q=${encodeURIComponent(localSearch.trim())}`);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? 'flex items-center gap-3 rounded-lg bg-gradient-to-r from-[#4F46E5] to-[#6366F1] px-3.5 py-2.5 font-label text-label-lg text-white shadow-sm'
      : 'flex items-center gap-3 rounded-lg px-3.5 py-2.5 font-label text-label-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors';

  const SidebarContent = (
    <>
      <div className="flex h-16 items-center justify-between gap-2 border-b border-white/10 px-4">
        <Link to="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white shrink-0">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="block font-headline text-[15px] leading-tight text-white truncate">
              EMRC Learning Hub
            </span>
            <span className="inline-block rounded-full bg-white/15 px-2 py-0.5 font-label text-[10px] leading-none text-slate-200 mt-0.5">
              ADMIN PORTAL
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden rounded p-1 text-light-outline hover:text-light-on-surface shrink-0"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 flex flex-col gap-1 p-4 overflow-y-auto" aria-label="Admin sidebar">
        <p className="px-3.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          OVERVIEW
        </p>
        <NavLink to="/admin/dashboard" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
          <span>Admin Dashboard</span>
        </NavLink>

        <p className="px-3.5 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          CONTENT &amp; CATALOG
        </p>
        <NavLink
          to="/admin/courses"
          end
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center justify-between rounded-lg px-3.5 py-2.5 font-label text-label-lg transition-colors ${
              isActive
                ? 'bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white shadow-sm'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`
          }
        >
          <span className="flex items-center gap-3">
            <Video className="h-4 w-4" aria-hidden="true" />
            <span>Training Videos</span>
          </span>
          <span className="rounded-full bg-white/15 px-2 py-0.5 font-label text-label-md tabular-nums text-white">
            {courseCount}
          </span>
        </NavLink>
        <NavLink to="/admin/courses/new" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <PlusSquare className="h-4 w-4" aria-hidden="true" />
          <span>Create Course</span>
        </NavLink>
        <NavLink to="/admin/categories" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <FolderTree className="h-4 w-4" aria-hidden="true" />
          <span>Categories</span>
        </NavLink>

        <p className="px-3.5 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          USERS &amp; SESSIONS
        </p>
        <NavLink to="/admin/teachers" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>Teacher Directory</span>
        </NavLink>
        <NavLink to="/admin/students" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          <span>Student Directory</span>
        </NavLink>
        <NavLink
          to="/admin/live-sessions"
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center justify-between rounded-lg px-3.5 py-2.5 font-label text-label-lg transition-colors ${
              isActive
                ? 'bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white shadow-sm'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`
          }
        >
          <span className="flex items-center gap-3">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>Live Sessions</span>
          </span>
          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
        </NavLink>
        <NavLink to="/admin/roles" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          <span>Roles &amp; Access</span>
        </NavLink>

        <p className="px-3.5 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          FINANCE &amp; SUPPORT
        </p>
        <NavLink to="/admin/payments" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          <span>Pricing &amp; Revenue</span>
        </NavLink>
        <NavLink to="/admin/reports" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          <span>Reports &amp; Analytics</span>
        </NavLink>
        <NavLink to="/admin/announcements" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <Megaphone className="h-4 w-4" aria-hidden="true" />
          <span>Announcements</span>
        </NavLink>
        <NavLink to="/admin/coupons" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <Tag className="h-4 w-4" aria-hidden="true" />
          <span>Coupons &amp; Discounts</span>
        </NavLink>
        <NavLink to="/admin/qa" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span>Video Q&amp;A Desk</span>
        </NavLink>

        <div className="mt-auto pt-4 border-t border-white/10 flex flex-col gap-1.5">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 font-label text-label-lg text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>Public Storefront</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="flex items-center gap-3 rounded px-3.5 py-2.5 font-label text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-error transition-colors text-left"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </nav>
    </>
  );

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-white/15 bg-[#2B326B] text-white min-h-screen sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-light-inverse-surface/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 flex w-72 max-w-[85vw] flex-col bg-light-surface-container-lowest border-r border-light-surface-container h-full">
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/15 bg-gradient-to-r from-[#2B326B] via-[#333B7D] to-[#3B448F] text-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Toggle navigation"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded border border-white/15 text-slate-200"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-body-sm">
              <span className="text-slate-400">Admin</span>
              <span className="text-slate-500">/</span>
              <span className="font-title text-title-md text-white">{pageTitle || 'Dashboard'}</span>
              <span className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                System Live
              </span>
            </div>
          </div>

          <form onSubmit={handleSearchSubmit} className="relative hidden md:flex flex-1 max-w-md items-center">
            <span aria-hidden="true" className="pointer-events-none absolute left-3.5 text-slate-300">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="search"
              value={searchQuery !== undefined ? searchQuery : localSearch}
              onChange={handleSearchInput}
              placeholder={searchPlaceholder}
              className="w-full rounded-lg border border-white/15 bg-white/10 pl-10 pr-14 py-1.5 font-body text-body-sm text-white placeholder:text-slate-300 focus:border-white/30 focus:bg-white/15 focus:outline-none"
            />
            <span className="pointer-events-none absolute right-2.5 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
              ⌘ K
            </span>
          </form>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/courses/new"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-label text-label-md text-white hover:bg-white/15 transition-colors"
            >
              <PlusSquare className="h-3.5 w-3.5" />
              <span>Quick Create</span>
            </Link>
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/15"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-light-secondary" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 rounded-md border border-light-surface-container bg-light-surface-container-lowest p-4 shadow-md z-30">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-title text-title-md text-light-on-surface">Admin Alerts</p>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkRead}
                        className="font-label text-label-md text-light-primary hover:underline"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col gap-2.5 font-body text-body-sm text-light-on-surface-variant">
                    {notifications.map((n) => (
                      <Link
                        key={n.id}
                        to={n.link || '/admin/dashboard'}
                        onClick={() => setNotifOpen(false)}
                        className={`rounded p-2.5 transition-colors ${
                          n.read ? 'bg-light-surface' : 'bg-light-primary-container/40 text-light-on-surface'
                        }`}
                      >
                        <p className="font-medium text-light-on-surface">{n.title}</p>
                        <p className="mt-0.5">{n.message}</p>
                        <p className="mt-1 text-[11px] text-light-outline">{n.createdAtLabel}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 pl-3 border-l border-white/15">
              <div className="relative">
                {user?.avatar ? (
                  <SafeImage
                    src={user.avatar}
                    fallbackType="avatar"
                    alt={user.name}
                    className="h-9 w-9 rounded-full object-cover ring-2 ring-white/20"
                  />
                ) : (
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-indigo-400 to-purple-500 font-label text-label-md text-white ring-2 ring-white/20">
                    {user?.initials || 'SA'}
                  </span>
                )}
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#333B7D]" />
              </div>
              <div className="hidden sm:block">
                <p className="font-label text-label-lg text-white leading-tight">
                  {user?.name || 'EMRC Super Admin'}
                </p>
                <p className="font-body text-[11px] text-slate-300 leading-tight">
                  {user?.subject || 'Platform Super Administrator'}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-6 sm:gap-8">
          {children}
        </main>
      </div>
    </div>
  );
};
