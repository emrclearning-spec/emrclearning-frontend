import React, { useMemo, useState } from 'react';
import { Megaphone, Plus, Trash2 } from 'lucide-react';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';

interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  audience: 'all' | 'teacher' | 'student';
  active: boolean;
  createdAt: string;
}

const STORAGE_KEY = 'emrc_admin_announcements_v1';

const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-1',
    title: 'New OU Degree Sem-I & II Sanskrit Playlists Live',
    message:
      'Subject-wise Sandhulu, Shabdas, and Model Question Paper lectures are now available in the Student Portal.',
    audience: 'student',
    active: true,
    createdAt: '2026-12-20',
  },
  {
    id: 'ann-2',
    title: 'NEP 2020 4-Quadrant Faculty Workshop Registrations Open',
    message:
      'Faculty members can reserve live interactive seats for the upcoming EMRC Osmania University workshop.',
    audience: 'teacher',
    active: true,
    createdAt: '2026-12-18',
  },
];

function loadAnnouncements(): AnnouncementItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AnnouncementItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_ANNOUNCEMENTS;
}

export const AdminAnnouncementsPage: React.FC = () => {
  useDocumentTitle('Announcements & Broadcasts — EMRC Learning Hub Admin');
  const { showToast } = useToast();

  const [items, setItems] = useState<AnnouncementItem[]>(loadAnnouncements);
  const [audienceFilter, setAudienceFilter] = useState<'all' | 'teacher' | 'student'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState<'all' | 'teacher' | 'student'>('all');

  const persist = (next: AnnouncementItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const audOk = audienceFilter === 'all' || item.audience === audienceFilter;
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q);
      return audOk && qOk;
    });
  }, [items, audienceFilter, searchQuery]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    const created: AnnouncementItem = {
      id: `ann-${Date.now()}`,
      title: title.trim(),
      message: message.trim(),
      audience,
      active: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    persist([created, ...items]);
    setModalOpen(false);
    setTitle('');
    setMessage('');
    setAudience('all');
    showToast('Announcement published.');
  };

  const handleToggle = (id: string) => {
    const next = items.map((i) => (i.id === id ? { ...i, active: !i.active } : i));
    persist(next);
    showToast('Announcement visibility updated.', 'info');
  };

  const handleDelete = (id: string) => {
    const next = items.filter((i) => i.id !== id);
    persist(next);
    showToast('Announcement deleted.', 'info');
  };

  return (
    <AdminLayout
      pageTitle="Announcements"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search platform announcements..."
    >
      <div className="animate-fade-in-up flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Announcements &amp; Broadcasts
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Publish targeted notices for Teachers, Students, or across the entire platform.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 w-fit"
        >
          <Plus className="h-4 w-4" />
          <span>New Announcement</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `All (${items.length})` },
            { id: 'teacher', label: `Teachers (${items.filter((i) => i.audience === 'teacher').length})` },
            { id: 'student', label: `Students (${items.filter((i) => i.audience === 'student').length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setAudienceFilter(tab.id)}
            className={`rounded-full px-4 py-1.5 font-label text-label-md transition-colors ${
              audienceFilter === tab.id
                ? 'bg-light-primary text-light-on-primary'
                : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No announcements found"
          description="Create a new announcement or clear your search filter."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-light-primary-container text-light-primary shrink-0">
                  <Megaphone className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-title text-title-md text-light-on-surface">{item.title}</h2>
                    <span className="rounded-full bg-light-tertiary-container px-2.5 py-0.5 font-label text-label-sm text-light-on-tertiary-container capitalize">
                      {item.audience === 'all' ? 'All Users' : `${item.audience}s`}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                        item.active
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-surface-container text-light-outline'
                      }`}
                    >
                      {item.active ? 'Active' : 'Archived'}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    {item.message}
                  </p>
                  <p className="font-mono text-[11px] text-light-outline mt-1.5">
                    Published {item.createdAt}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggle(item.id)}
                  className="rounded border border-light-outline-variant px-3 py-1.5 font-label text-label-md text-light-on-surface hover:border-light-primary"
                >
                  {item.active ? 'Archive' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  aria-label={`Delete ${item.title}`}
                  className="rounded border border-light-outline-variant p-2 text-light-on-surface-variant hover:text-light-error hover:border-light-error"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Publish Announcement"
        subtitle="Broadcast updates to Teachers, Students, or all portal users."
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Title *</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Semester-II Exam Revision Live Session"
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Target Audience</span>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as 'all' | 'teacher' | 'student')}
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
            >
              <option value="all">All Users (Teachers &amp; Students)</option>
              <option value="teacher">Teachers Only</option>
              <option value="student">Students Only</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Message *</span>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter announcement details..."
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded border border-light-outline-variant px-4 py-2 font-label text-label-lg text-light-on-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-light-primary px-5 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
            >
              Publish
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
};
