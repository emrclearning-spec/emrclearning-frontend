import React, { useEffect, useMemo, useState } from 'react';
import { Archive, CheckCircle2, Copy, Edit3, Plus, Trash2, UploadCloud } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { STITCH_IMAGES } from '../../assets/images';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import { SafeImage } from '../../components/ui/SafeImage';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { services } from '../../services';
import { Category, Course, CourseAudienceRole, CourseStatus } from '../../types';
import { extractYoutubeId, formatCurrency } from '../../utils/format';

export const AdminCoursesPage: React.FC = () => {
  useDocumentTitle('Course & Video Management — EMRC Learning Hub Admin');
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState<'all' | CourseStatus>('all');
  const [audienceFilter, setAudienceFilter] = useState<'all' | CourseAudienceRole>('all');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

  // Quick Upload Training Video form (from Stitch admin_course_approval)
  const [quickTitle, setQuickTitle] = useState('');
  const [quickCategoryId, setQuickCategoryId] = useState('cat-digital-he');
  const [quickAudienceRole, setQuickAudienceRole] = useState<CourseAudienceRole>('teacher');
  const [quickFileName, setQuickFileName] = useState('');
  const [quickYoutubeId, setQuickYoutubeId] = useState('');
  const [priceOnline, setPriceOnline] = useState(1499);
  const [priceOffline, setPriceOffline] = useState(2299);
  const [priceLive, setPriceLive] = useState(3999);
  const [uploadBanner, setUploadBanner] = useState(false);

  // Edit Pricing modal
  const [pricingTarget, setPricingTarget] = useState<Course | null>(null);
  const [editOnline, setEditOnline] = useState(1499);
  const [editOffline, setEditOffline] = useState(2299);
  const [editLive, setEditLive] = useState(3999);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);

  useEffect(() => {
    Promise.all([services.courses.getAll(), services.categories.getAll()]).then(([c, cats]) => {
      setCourses(c);
      setCategories(cats);
      if (cats[0]) setQuickCategoryId(cats[0].id);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      const statusOk = statusTab === 'all' || c.status === statusTab;
      const audOk = audienceFilter === 'all' || (c.targetAudienceRole || 'teacher') === audienceFilter;
      const qOk =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.categoryName.toLowerCase().includes(q) ||
        c.trainerName.toLowerCase().includes(q);
      return statusOk && audOk && qOk;
    });
  }, [courses, statusTab, audienceFilter, searchQuery]);

  const handleQuickUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    const cat = categories.find((c) => c.id === quickCategoryId);
    const cleanYtId = extractYoutubeId(quickYoutubeId);
    const created = await services.courses.create({
      title: quickTitle.trim(),
      subtitle: 'EMRC Osmania University training video with Online, Offline & Live options.',
      description:
        'Newly uploaded EMRC Osmania University teacher training module ready for Online streaming, Offline downloads, and Live interactive Q&A.',
      categoryId: quickCategoryId,
      categoryName: cat?.name || 'Digital Higher Ed',
      subcategory: 'EMRC OU Hyderabad',
      trainerName: 'Dr. J. Upendar',
      trainerTitle: 'EMRC Training Coordinator, OU',
      trainerBio: 'Faculty training coordinator at EMRC Osmania University, Hyderabad.',
      trainerAvatar: STITCH_IMAGES.trainerPriya,
      trainerTrainedCount: 1920,
      thumbnail: cleanYtId ? `https://i.ytimg.com/vi/${cleanYtId}/hqdefault.jpg` : STITCH_IMAGES.higherEd2047,
      promoVideoName: quickFileName || 'emrc-ou-training.mp4',
      youtubePlaylistUrl: 'https://www.youtube.com/@EmrcOsmania/playlists',
      durationLabel: '3h 30m',
      gradeLevel: 'UG / PG Faculty · OU',
      language: 'English',
      difficulty: 'Intermediate',
      pdHours: 3.5,
      status: 'published',
      targetAudienceRole: quickAudienceRole,
      tags: ['featured'],
      badgeLabel: 'Online · Offline · Live',
      badgeTone: 'primary',
      pricing: {
        online: Number(priceOnline) || 1499,
        offline: Number(priceOffline) || 2299,
        live: Number(priceLive) || 3999,
        basePrice: Number(priceOffline) || 2299,
      },
      learningObjectives: ['Apply EMRC digital pedagogy immediately', 'Access downloadable rubrics'],
      targetAudience: ['Osmania University & affiliated college faculty'],
      modules: [
        {
          id: `mod-${Date.now()}`,
          title: '1. Core Training Video & Materials',
          lessons: [
            {
              id: `les-${Date.now()}`,
              title: `1. ${quickTitle.trim()}`,
              type: 'video',
              duration: '22:00',
              durationMinutes: 22,
              isFreePreview: true,
              youtubeVideoId: cleanYtId || '0gWXWQepgK8',
            },
          ],
        },
      ],
      materials: [],
    });

    setCourses((prev) => [created, ...prev]);
    setQuickTitle('');
    setQuickFileName('');
    setQuickYoutubeId('');
    setUploadBanner(true);
    showToast(`Published "${created.title}" to teacher catalog.`);
  };

  const handleStatusChange = async (course: Course, status: CourseStatus) => {
    const updated = await services.courses.updateStatus(course.id, status);
    setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    showToast(`"${course.title}" marked as ${status}.`);
  };

  const openPricingModal = (course: Course) => {
    setPricingTarget(course);
    setEditOnline(course.pricing.online);
    setEditOffline(course.pricing.offline);
    setEditLive(course.pricing.live);
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pricingTarget) return;
    const updated = await services.courses.update(pricingTarget.id, {
      pricing: {
        ...pricingTarget.pricing,
        online: Number(editOnline),
        offline: Number(editOffline),
        live: Number(editLive),
      },
    });
    setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setPricingTarget(null);
    showToast(`Updated format pricing for "${updated.title}".`);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await services.courses.remove(deleteTarget.id);
    setCourses((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    showToast(`Deleted "${deleteTarget.title}".`, 'info');
    setDeleteTarget(null);
  };

  const handleDuplicate = async (course: Course) => {
    const {
      id: _id,
      updatedAt: _updatedAt,
      rating: _rating,
      reviewCount: _reviewCount,
      enrolledCount: _enrolledCount,
      ...rest
    } = course;
    const cloned = await services.courses.create({
      ...rest,
      title: `${course.title} (Copy)`,
      status: 'draft',
    });
    setCourses((prev) => [cloned, ...prev]);
    showToast(`Cloned "${course.title}" as a new Draft.`);
  };

  if (loading) {
    return (
      <AdminLayout pageTitle="Training Video Upload & Library">
        <LoadingState />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Filter courses & training videos by title..."
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Upload &amp; Manage Training Videos
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Upload teacher-training videos, configure Online, Offline &amp; Live pricing, or open
            the 4-step Course Studio.
          </p>
        </div>
        <Link
          to="/admin/courses/new"
          className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 transition-colors w-fit"
        >
          <Plus className="h-4 w-4" />
          <span>New Course Studio</span>
        </Link>
      </div>

      {/* Upload New Training Video Form (Stitch admin_course_approval) */}
      <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-title text-title-lg text-light-on-surface">
            Upload Teacher Training Video
          </h2>
          {uploadBanner && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-container px-3 py-1 font-label text-label-md text-on-success-container">
              <CheckCircle2 className="h-3.5 w-3.5" /> Video Published
            </span>
          )}
        </div>

        <form onSubmit={handleQuickUpload} className="grid grid-cols-1 gap-5 md:grid-cols-12">
          <div className="md:col-span-6 flex flex-col gap-1.5">
            <label htmlFor="video-title" className="font-label text-label-lg text-light-on-surface">
              Training Video Title
            </label>
            <input
              id="video-title"
              type="text"
              required
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="e.g., AI-Assisted Lesson Planning for Grades 6–12"
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label htmlFor="video-category" className="font-label text-label-lg text-light-on-surface">
              Training Track
            </label>
            <select
              id="video-category"
              value={quickCategoryId}
              onChange={(e) => setQuickCategoryId(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label htmlFor="video-file" className="font-label text-label-lg text-light-on-surface">
              YouTube Video URL / ID (@EmrcOsmania)
            </label>
            <input
              id="video-file"
              type="text"
              value={quickYoutubeId}
              onChange={(e) => setQuickYoutubeId(e.target.value)}
              placeholder="e.g., 0gWXWQepgK8 or YouTube link"
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label htmlFor="price-online" className="font-label text-label-lg text-light-on-surface">
              Online Video Price (₹)
            </label>
            <input
              id="price-online"
              type="number"
              min={0}
              value={priceOnline}
              onChange={(e) => setPriceOnline(Number(e.target.value))}
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label htmlFor="price-offline" className="font-label text-label-lg text-light-on-surface">
              Offline Download (₹)
            </label>
            <input
              id="price-offline"
              type="number"
              min={0}
              value={priceOffline}
              onChange={(e) => setPriceOffline(Number(e.target.value))}
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label htmlFor="price-live" className="font-label text-label-lg text-light-on-surface">
              Live Session Seat (₹)
            </label>
            <input
              id="price-live"
              type="number"
              min={0}
              value={priceLive}
              onChange={(e) => setPriceLive(Number(e.target.value))}
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label htmlFor="video-audience" className="font-label text-label-lg text-light-on-surface">
              Target Portal Audience
            </label>
            <select
              id="video-audience"
              value={quickAudienceRole}
              onChange={(e) => setQuickAudienceRole(e.target.value as CourseAudienceRole)}
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              <option value="teacher">Teachers Only</option>
              <option value="student">Students Only (Sanskrit)</option>
              <option value="both">Both Teachers &amp; Students</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-end">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 transition-colors"
            >
              <UploadCloud className="h-4 w-4" />
              <span>Publish Video</span>
            </button>
          </div>
        </form>
      </section>

      {/* Filter Tabs (from Stitch teacher_course_management) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-light-surface-container pb-3">
        {(
          [
            { id: 'all', label: `All (${courses.length})` },
            {
              id: 'published',
              label: `Published (${courses.filter((c) => c.status === 'published').length})`,
            },
            {
              id: 'pending',
              label: `Pending Review (${courses.filter((c) => c.status === 'pending').length})`,
            },
            {
              id: 'draft',
              label: `Drafts (${courses.filter((c) => c.status === 'draft').length})`,
            },
            {
              id: 'archived',
              label: `Archived (${courses.filter((c) => c.status === 'archived').length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusTab(tab.id)}
            className={`rounded px-3.5 py-1.5 font-label text-label-lg transition-colors ${
              statusTab === tab.id
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            {tab.label}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <span className="font-label text-label-sm text-light-outline">Audience:</span>
          <select
            value={audienceFilter}
            onChange={(e) => setAudienceFilter(e.target.value as 'all' | CourseAudienceRole)}
            aria-label="Filter by target audience"
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-label text-label-md text-light-on-surface"
          >
            <option value="all">All Portals</option>
            <option value="teacher">Teachers Only</option>
            <option value="student">Students Only</option>
            <option value="both">Teachers &amp; Students</option>
          </select>
        </div>
      </div>

      {/* Course Library List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No training courses in this status"
          description="Use the Upload form above or open the Course Studio to create a new training."
        />
      ) : (
        <div className="flex flex-col gap-5">
          {filtered.map((course) => {
            const statusPill =
              course.status === 'published'
                ? 'bg-success-container text-on-success-container'
                : course.status === 'pending'
                ? 'bg-warning-container text-on-warning-container'
                : 'bg-light-surface-container text-light-on-surface-variant';

            return (
              <article
                key={course.id}
                className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5 min-w-0 w-full">
                  <SafeImage
                    src={course.thumbnail}
                    alt={course.title}
                    className="h-40 w-full sm:h-28 sm:w-44 rounded object-cover shrink-0"
                  />
                  <div className="flex flex-col gap-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className={`rounded-full px-2.5 py-0.5 font-label text-label-md capitalize ${statusPill}`}>
                        {course.status === 'pending' ? 'Pending Review' : course.status}
                      </span>
                      <span className="rounded-full bg-light-tertiary-container px-2.5 py-0.5 font-label text-label-sm text-light-on-tertiary-container">
                        {course.targetAudienceRole === 'student'
                          ? 'For Students'
                          : course.targetAudienceRole === 'both'
                          ? 'Teachers & Students'
                          : 'For Teachers'}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {course.categoryName} · {course.modules.reduce((s, m) => s + m.lessons.length, 0)} items (
                        {course.durationLabel}) · Updated {course.updatedAt}
                      </span>
                    </div>
                    <h2 className="font-title text-title-lg text-light-on-surface">{course.title}</h2>
                    <div className="flex flex-wrap items-center gap-3 font-mono text-mono-md tabular-nums">
                      <span className="rounded bg-light-primary-container px-2.5 py-1 text-light-on-primary-container">
                        Online: {formatCurrency(course.pricing.online)}
                      </span>
                      <span className="rounded bg-light-tertiary-container px-2.5 py-1 text-light-on-tertiary-container">
                        Offline: {formatCurrency(course.pricing.offline)}
                      </span>
                      <span className="rounded bg-light-secondary-container px-2.5 py-1 text-light-on-secondary-container">
                        Live: {formatCurrency(course.pricing.live)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <span className="font-body text-body-sm tabular-nums text-light-on-surface-variant mr-1">
                    {course.enrolledCount} teachers
                  </span>

                  <button
                    type="button"
                    onClick={() => openPricingModal(course)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                  >
                    Edit Pricing
                  </button>

                  <Link
                    to={`/admin/courses/${course.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-label text-label-md text-light-on-surface hover:border-light-primary"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Link>

                  {course.status !== 'published' ? (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(course, 'published')}
                      className="rounded bg-light-primary px-3.5 py-2 font-label text-label-md text-light-on-primary hover:bg-primary-800"
                    >
                      Publish
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(course, 'draft')}
                      className="rounded border border-light-outline-variant px-3.5 py-2 font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low"
                    >
                      Move to Draft
                    </button>
                  )}

                  {course.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(course, 'archived')}
                      title="Archive course"
                      className="inline-flex items-center gap-1 rounded border border-light-outline-variant px-3 py-2 font-label text-label-md text-light-on-surface-variant hover:text-warning"
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDuplicate(course)}
                    title="Clone course as draft"
                    className="inline-flex items-center gap-1 rounded border border-light-outline-variant px-3 py-2 font-label text-label-md text-light-on-surface-variant hover:border-light-primary hover:text-light-primary"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(course)}
                    title="Delete course"
                    className="inline-flex items-center gap-1 rounded border border-light-outline-variant px-3 py-2 font-label text-label-md text-light-on-surface-variant hover:text-light-error hover:border-light-error"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Edit Pricing Modal */}
      <Modal
        open={Boolean(pricingTarget)}
        onClose={() => setPricingTarget(null)}
        title="Edit Training Format Pricing"
        subtitle={pricingTarget?.title}
      >
        <form onSubmit={handleSavePricing} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Online (₹)</span>
              <input
                type="number"
                min={0}
                value={editOnline}
                onChange={(e) => setEditOnline(Number(e.target.value))}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Offline (₹)</span>
              <input
                type="number"
                min={0}
                value={editOffline}
                onChange={(e) => setEditOffline(Number(e.target.value))}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Live (₹)</span>
              <input
                type="number"
                min={0}
                value={editLive}
                onChange={(e) => setEditLive(Number(e.target.value))}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md text-light-on-surface"
              />
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPricingTarget(null)}
              className="rounded border border-light-outline-variant px-4 py-2 font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
            >
              Save Rates
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Training Course"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Course"
        destructive
      />
    </AdminLayout>
  );
};
