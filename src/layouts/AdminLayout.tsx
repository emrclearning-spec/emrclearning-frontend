import React, { useEffect, useState } from 'react';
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

  useEffect(() => {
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
      ? 'flex items-center gap-3 rounded bg-light-primary-container/60 px-3.5 py-2.5 font-label text-label-lg text-light-primary'
      : 'flex items-center gap-3 rounded px-3.5 py-2.5 font-label text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors';

  const SidebarContent = (
    <>
      <div className="flex h-16 items-center justify-between gap-2 border-b border-light-surface-container px-4">
        <Link to="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-light-primary text-light-on-primary shrink-0">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="block font-headline text-[15px] leading-tight text-light-on-surface truncate">
              EMRC Learning Hub
            </span>
            <span className="inline-block rounded-full bg-light-primary-container px-2 py-0.5 font-label text-[11px] leading-none text-light-on-primary-container mt-0.5">
              Admin Portal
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

      <nav className="flex-1 flex flex-col gap-1 p-4" aria-label="Admin sidebar">
        <NavLink to="/admin/dashboard" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
          <span>Admin Dashboard</span>
        </NavLink>
        <NavLink
          to="/admin/courses"
          end
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center justify-between rounded px-3.5 py-2.5 font-label text-label-lg transition-colors ${
              isActive
                ? 'bg-light-primary-container/60 text-light-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`
          }
        >
          <span className="flex items-center gap-3">
            <Video className="h-4 w-4" aria-hidden="true" />
            <span>Training Videos</span>
          </span>
          <span className="rounded-full bg-light-primary-container px-2 py-0.5 font-label text-label-md tabular-nums text-light-on-primary-container">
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
        <NavLink to="/admin/teachers" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>Teacher Directory</span>
        </NavLink>
        <NavLink to="/admin/students" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          <span>Student Directory</span>
        </NavLink>
        <NavLink to="/admin/payments" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          <span>Pricing & Revenue</span>
        </NavLink>
        <NavLink to="/admin/live-sessions" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>Live Sessions</span>
        </NavLink>
        <NavLink to="/admin/reports" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          <span>Reports & Analytics</span>
        </NavLink>
        <NavLink to="/admin/announcements" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <Megaphone className="h-4 w-4" aria-hidden="true" />
          <span>Announcements</span>
        </NavLink>
        <NavLink to="/admin/qa" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span>Video Q&amp;A Desk</span>
        </NavLink>
        <NavLink to="/admin/roles" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          <span>Roles &amp; Access</span>
        </NavLink>

        <div className="mt-auto pt-4 border-t border-light-surface-container-low flex flex-col gap-1">
          <Link
            to="/"
            className="flex items-center gap-3 rounded px-3.5 py-2.5 font-label text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>Public Storefront</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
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
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-light-surface-container bg-light-surface-container-lowest min-h-screen sticky top-0 h-screen">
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
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 sm:gap-4 border-b border-light-surface-container bg-light-surface-container-lowest px-4 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-lg">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Toggle navigation"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded border border-light-outline-variant text-light-on-surface-variant"
            >
              <Menu className="h-5 w-5" />
            </button>

            {onSearchChange || !pageTitle ? (
              <form onSubmit={handleSearchSubmit} className="relative flex-1 flex items-center">
                <span aria-hidden="true" className="pointer-events-none absolute left-3.5 text-light-outline">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="search"
                  value={searchQuery !== undefined ? searchQuery : localSearch}
                  onChange={handleSearchInput}
                  placeholder={searchPlaceholder}
                  className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </form>
            ) : (
              <span className="font-title text-title-md text-light-on-surface">{pageTitle}</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low"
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

            <div className="flex items-center gap-2.5 pl-2 border-l border-light-surface-container">
              {user?.avatar ? (
                <SafeImage
                  src={user.avatar}
                  fallbackType="avatar"
                  alt={user.name}
                  className="h-9 w-9 rounded-full object-cover"
                />
              ) : (
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-light-primary-container font-label text-label-md text-light-on-primary-container">
                  {user?.initials || 'PN'}
                </span>
              )}
              <div className="hidden sm:block">
                <p className="font-label text-label-lg text-light-on-surface">{user?.name || 'Dr. J. Upendar'}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {user?.subject || 'EMRC Faculty Admin'}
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
