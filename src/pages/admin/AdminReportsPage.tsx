import React, { useEffect, useState } from 'react';
import { Award, Download, TrendingUp, Users, Video } from 'lucide-react';
import { MonthlyRevenueChart } from '../../components/charts/MonthlyRevenueChart';
import { LoadingState } from '../../components/ui/LoadingState';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { services } from '../../services';
import { Course, DashboardAnalytics, Purchase } from '../../types';
import { downloadCsv, formatCurrency } from '../../utils/format';

export const AdminReportsPage: React.FC = () => {
  useDocumentTitle('Reports & Analytics — EMRC Learning Hub Admin');
  const { showToast } = useToast();

  const [courses, setCourses] = useState<Course[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      services.courses.getAll(),
      services.payments.getPurchases(),
      services.analytics.getDashboardAnalytics(),
    ]).then(([c, p, a]) => {
      setCourses(c);
      setPurchases(p);
      setAnalytics(a);
      setLoading(false);
    });
  }, []);

  if (loading || !analytics) {
    return (
      <AdminLayout pageTitle="Reports & Analytics">
        <LoadingState />
      </AdminLayout>
    );
  }

  const publishedCourses = courses.filter((c) => c.status === 'published');
  const totalEnrolled = publishedCourses.reduce((s, c) => s + c.enrolledCount, 0);

  const handleExportCsv = () => {
    downloadCsv(
      'emrc-learning-hub-training-report.csv',
      ['Course Title', 'Category', 'Trainer', 'Enrolled Teachers', 'Online (₹)', 'Offline (₹)', 'Live (₹)'],
      publishedCourses.map((c) => [
        c.title,
        c.categoryName,
        c.trainerName,
        c.enrolledCount,
        c.pricing.online,
        c.pricing.offline,
        c.pricing.live,
      ])
    );
    showToast('Exported training analytics CSV.');
  };

  return (
    <AdminLayout pageTitle="Reports & Analytics">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Reports &amp; Training Analytics
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Monitor course completion rates, revenue by training track, and educator PD engagement.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 w-fit"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* KPI Row (matching Stitch teacher_earnings & teacher_dashboard styling) */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label text-label-lg text-light-on-surface-variant">Total Gross Revenue</span>
            <TrendingUp className="h-4 w-4 text-success" />
          </div>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">₹12,43,000</p>
          <p className="font-body text-body-sm text-success mt-1">+16.4% vs. last month</p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label text-label-lg text-light-on-surface-variant">Active Trainings</span>
            <Video className="h-4 w-4 text-light-primary" />
          </div>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {publishedCourses.length}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            {courses.length} total in studio
          </p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label text-label-lg text-light-on-surface-variant">Course Enrollments</span>
            <Users className="h-4 w-4 text-light-secondary" />
          </div>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">
            {totalEnrolled.toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-success mt-1">Across published courses</p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label text-label-lg text-light-on-surface-variant">Avg. Completion Rate</span>
            <Award className="h-4 w-4 text-light-primary" />
          </div>
          <p className="font-headline text-headline-lg tabular-nums text-light-primary">71%</p>
          <p className="font-body text-body-sm text-success mt-1">PD certification rate</p>
        </article>
      </section>

      {/* Revenue Chart + Course Performance (from Stitch teacher_dashboard & teacher_earnings) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between">
          <div className="mb-4">
            <h2 className="font-title text-title-lg text-light-on-surface">6-Month Revenue Trend</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Combined Online, Offline Download, and Live Workshop sales
            </p>
          </div>
          <MonthlyRevenueChart data={analytics.monthlyTrainingRevenue} />
        </div>

        <div className="lg:col-span-5 rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-title text-title-lg text-light-on-surface">Course Performance</h2>
          <div className="flex flex-col gap-3.5">
            {publishedCourses.slice(0, 3).map((course, idx) => {
              const completionPct = idx === 0 ? 74 : idx === 1 ? 62 : 81;
              return (
                <div
                  key={course.id}
                  className="rounded border border-light-surface-container bg-light-surface p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {course.title}
                    </span>
                    <span className="font-label text-label-md tabular-nums text-light-primary shrink-0">
                      {course.rating} ★
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-body text-body-sm tabular-nums text-light-on-surface-variant">
                    <span>{course.enrolledCount} teachers</span>
                    <span>{completionPct}% avg. completion</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-light-surface-container">
                    <div
                      className={`h-1.5 rounded-full ${
                        idx % 2 === 0 ? 'bg-light-primary' : 'bg-light-secondary'
                      }`}
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Revenue by Course Breakdown (from Stitch teacher_earnings) */}
      <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col gap-5">
        <h2 className="font-title text-title-lg text-light-on-surface">Revenue by Training Course</h2>
        <div className="flex flex-col gap-4">
          {publishedCourses.map((course, idx) => {
            const estimatedRev = course.enrolledCount * course.pricing.offline;
            const totalEst = publishedCourses.reduce(
              (sum, c) => sum + c.enrolledCount * c.pricing.offline,
              0
            );
            const sharePct = Math.round((estimatedRev / Math.max(1, totalEst)) * 100);

            return (
              <div key={course.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">{course.title}</span>
                  <span className="font-mono text-mono-md tabular-nums text-light-on-surface">
                    {formatCurrency(estimatedRev, true)} ({sharePct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-light-surface-container">
                  <div
                    className={`h-2.5 rounded-full ${
                      idx % 2 === 0 ? 'bg-light-primary' : 'bg-light-secondary'
                    }`}
                    style={{ width: `${sharePct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Ledger Snapshot */}
      <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm">
        <h2 className="font-title text-title-lg text-light-on-surface mb-3">
          Latest Enrollment Transactions ({purchases.length})
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          All teacher purchases are synchronized with localStorage in Phase 1 and ready for Azure SQL
          reporting in Phase 2.
        </p>
      </section>
    </AdminLayout>
  );
};
