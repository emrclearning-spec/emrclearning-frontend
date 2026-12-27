import React, { useEffect, useState } from 'react';
import { DownloadCloud, PlayCircle, Radio, TrendingUp, UploadCloud, Users, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MonthlyRevenueChart } from '../../components/charts/MonthlyRevenueChart';
import { LoadingState } from '../../components/ui/LoadingState';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { services } from '../../services';
import { Course, DashboardAnalytics, Purchase, User } from '../../types';
import { formatCurrency, formatFormatLabel } from '../../utils/format';

export const AdminDashboardPage: React.FC = () => {
  useDocumentTitle('Admin Dashboard — EMRC Learning Hub');

  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      services.courses.getAll(),
      services.teachers.getAll(),
      services.payments.getPurchases(),
      services.analytics.getDashboardAnalytics(),
    ]).then(([c, u, p, a]) => {
      setCourses(c);
      setUsers(u);
      setPurchases(p);
      setAnalytics(a);
      setLoading(false);
    });
  }, []);

  if (loading || !analytics) {
    return (
      <AdminLayout>
        <LoadingState />
      </AdminLayout>
    );
  }

  const a = analytics as DashboardAnalytics & {
    activeTeachers?: number;
    publishedCourses?: number;
    pendingCourses?: number;
    grossRevenueInr?: number;
    activeLiveSessions?: number;
    onlineRevenueInr?: number;
    offlineRevenueInr?: number;
    liveRevenueInr?: number;
  };

  const totalTeachersCount = a.activeTeachers ?? users.filter((u) => u.role === 'teacher').length;
  const totalUploadedCount = a.publishedCourses ?? courses.length;
  const liveSalesSum = purchases.reduce((sum, p) => (p.status === 'paid' ? sum + p.amount : sum), 0);
  const totalRevenueDisplay = a.grossRevenueInr ?? liveSalesSum;

  return (
    <AdminLayout>
      <div className="animate-fade-in-up flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          Training Platform Overview
        </h1>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/students"
            className="inline-flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-label text-label-lg text-light-on-surface hover:border-light-primary transition-colors"
          >
            <Users className="h-4 w-4" />
            <span>Student Directory</span>
          </Link>
          <Link
            to="/admin/courses"
            className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 transition-colors w-fit"
          >
            <UploadCloud className="h-4 w-4" />
            <span>Upload Training Video</span>
          </Link>
        </div>
      </div>

      {/* 4 Top KPIs */}
      <section className="animate-fade-in-up animate-delay-100 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <article className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Enrolled Teachers
            </span>
            <Users className="h-4 w-4 text-light-primary" />
          </div>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {totalTeachersCount.toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-success mt-1">+12.4% this month</p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Uploaded Videos
            </span>
            <Video className="h-4 w-4 text-light-secondary" />
          </div>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {totalUploadedCount}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            Online · Offline · Live
          </p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Active Live Sessions
            </span>
            <DownloadCloud className="h-4 w-4 text-light-primary" />
          </div>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {a.activeLiveSessions ?? 0}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            {a.pendingCourses ?? 0} pending courses
          </p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              Training Revenue
            </span>
            <TrendingUp className="h-4 w-4 text-success" />
          </div>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {formatCurrency(totalRevenueDisplay)}
          </p>
          <p className="font-body text-body-sm text-success mt-1">Online, Offline &amp; Live</p>
        </article>
      </section>

      {/* Monthly Training Revenue Chart + Format Breakdown */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Monthly Training Revenue
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Teacher purchases across Online, Offline, and Live formats
              </p>
            </div>
            <Link
              to="/admin/payments"
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              Manage Pricing
            </Link>
          </div>
          <MonthlyRevenueChart
            data={(() => {
              if (analytics.monthlyTrainingRevenue?.length) {
                return analytics.monthlyTrainingRevenue;
              }
              const byMonth = purchases
                .filter((p) => p.status === 'paid')
                .reduce<Record<string, { online: number; offline: number; live: number; revenue: number }>>(
                  (acc, p) => {
                    const dateStr =
                      (p as Purchase & { purchasedAtUtc?: string }).purchasedAtUtc || p.createdAt;
                    const d = dateStr ? new Date(dateStr) : new Date();
                    const month = d.toLocaleString('en-US', { month: 'short' });
                    if (!acc[month]) acc[month] = { online: 0, offline: 0, live: 0, revenue: 0 };
                    if (p.format === 'online') acc[month].online += p.amount;
                    else if (p.format === 'offline') acc[month].offline += p.amount;
                    else if (p.format === 'live') acc[month].live += p.amount;
                    acc[month].revenue += p.amount;
                    return acc;
                  },
                  {}
                );
              const entries = Object.entries(byMonth).map(([month, vals]) => ({ month, ...vals }));
              if (entries.length > 0) return entries;
              const currentMonth = new Date().toLocaleString('en-US', { month: 'short' });
              return [
                {
                  month: currentMonth,
                  online: a.onlineRevenueInr ?? 0,
                  offline: a.offlineRevenueInr ?? 0,
                  live: a.liveRevenueInr ?? 0,
                  revenue: a.grossRevenueInr ?? 0,
                },
              ];
            })()}
          />
        </div>

        <div className="lg:col-span-5 rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">Revenue by Video Format</h2>
            <Link
              to="/admin/payments"
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              Edit Rates
            </Link>
          </div>
          <div className="flex flex-col gap-4">
            {(() => {
              const onlineRev = a.onlineRevenueInr ?? analytics.formatBreakdown?.onlineRevenue ?? 0;
              const offlineRev = a.offlineRevenueInr ?? analytics.formatBreakdown?.offlineRevenue ?? 0;
              const liveRev = a.liveRevenueInr ?? analytics.formatBreakdown?.liveRevenue ?? 0;
              const formatTotal = onlineRev + offlineRev + liveRev;
              const share = (val: number) => (formatTotal > 0 ? Math.round((val / formatTotal) * 100) : 0);

              return (
                <>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-label text-label-lg text-light-on-surface">Online Streaming</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {share(onlineRev)}% share · Avg {formatCurrency(analytics.formatBreakdown?.onlineAvg ?? 0)}/module
                        </p>
                      </div>
                      <span className="font-mono text-mono-md tabular-nums font-semibold text-light-on-surface shrink-0">
                        {formatCurrency(onlineRev)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-light-surface-container">
                      <div className="h-2 rounded-full bg-light-primary" style={{ width: `${share(onlineRev)}%` }} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-label text-label-lg text-light-on-surface">Offline Download</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {share(offlineRev)}% share · Avg {formatCurrency(analytics.formatBreakdown?.offlineAvg ?? 0)}/module
                        </p>
                      </div>
                      <span className="font-mono text-mono-md tabular-nums font-semibold text-light-on-surface shrink-0">
                        {formatCurrency(offlineRev)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-light-surface-container">
                      <div className="h-2 rounded-full bg-light-tertiary" style={{ width: `${share(offlineRev)}%` }} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-label text-label-lg text-light-on-surface">Live Training Sessions</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {share(liveRev)}% share · Avg {formatCurrency(analytics.formatBreakdown?.liveAvg ?? 0)}/seat
                        </p>
                      </div>
                      <span className="font-mono text-mono-md tabular-nums font-semibold text-light-on-surface shrink-0">
                        {formatCurrency(liveRev)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-light-surface-container">
                      <div className="h-2 rounded-full bg-light-secondary" style={{ width: `${share(liveRev)}%` }} />
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </section>

      {/* Recent Teacher Purchases */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Recent Teacher Purchases
          </h2>
          <Link to="/admin/payments" className="font-label text-label-lg text-light-primary hover:underline">
            View all transactions
          </Link>
        </div>
        <div className="overflow-x-auto rounded-md border border-light-surface-container bg-light-surface-container-lowest shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-light-surface-container bg-light-surface-container-low">
              <tr>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Teacher
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Training Video
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Access Format
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Amount
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-surface-container-low">
              {purchases.slice(0, 5).map((p) => (
                <tr key={p.id} className="hover:bg-light-surface-container-low/60 transition-colors">
                  <td className="px-5 py-3.5 font-label text-label-lg text-light-on-surface">
                    {p.teacherName} ({p.teacherRoleLabel})
                  </td>
                  <td className="px-5 py-3.5 font-body text-body-md text-light-on-surface-variant">
                    {p.courseTitle}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-label text-label-md ${
                        p.format === 'live'
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'bg-light-primary-container text-light-on-primary-container'
                      }`}
                    >
                      {formatFormatLabel(p.format)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-mono-md tabular-nums text-light-on-surface">
                    {formatCurrency(p.amount, true)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-label text-label-md ${
                        p.status === 'paid'
                          ? 'bg-success-container text-on-success-container'
                          : p.status === 'refund_requested'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {p.status === 'paid'
                        ? 'Paid'
                        : p.status === 'refund_requested'
                        ? 'Refund Requested'
                        : p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
};
