import React, { useEffect, useRef, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { CategoryIcon } from '../../components/ui/CategoryIcon';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { LoadingState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { services } from '../../services';
import { httpClient } from '../../services/api/httpClient';
import { Category } from '../../types';

export const AdminCategoriesPage: React.FC = () => {
  useDocumentTitle('Training Categories — EMRC Learning Hub Admin');
  const { showToast } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('brain-circuit');
  const [colorVariant, setColorVariant] = useState<'primary' | 'secondary' | 'tertiary'>('primary');
  const [videoCount, setVideoCount] = useState(12);

  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    httpClient
      .get<Category[]>('/categories')
      .then((res) => {
        setCategories(res.data);
      })
      .catch(async () => {
        const localCats = await services.categories.getAll();
        setCategories(localCats);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const openNew = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setIcon('brain-circuit');
    setColorVariant('primary');
    setVideoCount(12);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setIcon(cat.icon);
    setColorVariant(cat.colorVariant);
    setVideoCount(cat.videoCount);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      if (editing) {
        const { data: updated } = await httpClient.put<Category>(`/categories/${editing.id}`, {
          name: name.trim(),
          description: description.trim(),
          icon,
          colorVariant,
          videoCount: Number(videoCount),
        });
        setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        showToast(`Updated track "${updated.name}".`);
      } else {
        const { data: created } = await httpClient.post<Category>('/categories', {
          slug: name.trim().toLowerCase().replace(/\s+/g, '-'),
          name: name.trim(),
          description: description.trim() || 'Specialized educator training track.',
          icon,
          colorVariant,
          videoCount: Number(videoCount),
        });
        setCategories((prev) => [...prev, created]);
        showToast(`Created track "${created.name}".`);
      }
      setModalOpen(false);
    } catch {
      showToast('Unable to save track.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await httpClient.delete(`/categories/${deleteTarget.id}`);
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      showToast(`Deleted track "${deleteTarget.name}".`, 'info');
      setDeleteTarget(null);
    } catch {
      showToast(`Unable to delete track "${deleteTarget.name}".`, 'error');
    }
  };

  if (loading) {
    return (
      <AdminLayout pageTitle="Training Categories">
        <LoadingState />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout pageTitle="Training Tracks & Categories">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Training Tracks &amp; Categories
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Organize teacher-training videos by instructional domain and subject focus.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 w-fit"
        >
          <Plus className="h-4 w-4" />
          <span>Add Track</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const iconBg =
            cat.colorVariant === 'secondary'
              ? 'bg-light-secondary-container text-light-secondary'
              : cat.colorVariant === 'tertiary'
              ? 'bg-light-tertiary-container text-light-tertiary'
              : 'bg-light-primary-container text-light-primary';

          return (
            <article
              key={cat.id}
              className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded ${iconBg}`}>
                    <CategoryIcon name={cat.icon} className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-light-surface-container-low px-2.5 py-0.5 font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                    {cat.videoCount} videos
                  </span>
                </div>
                <h2 className="font-title text-title-lg text-light-on-surface">{cat.name}</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  {cat.description}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-surface-container-low">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant px-3 py-1.5 font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(cat)}
                  className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant px-3 py-1.5 font-label text-label-md text-light-on-surface-variant hover:text-light-error hover:border-light-error"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Training Track' : 'New Training Track'}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Track Name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Special Education & IEP"
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Description</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Icon</span>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm"
              >
                <option value="brain-circuit">EdTech / AI</option>
                <option value="book-open">Pedagogy</option>
                <option value="users">Classroom</option>
                <option value="flask-conical">STEM</option>
                <option value="clipboard-check">Assessment</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Accent</span>
              <select
                value={colorVariant}
                onChange={(e) => setColorVariant(e.target.value as Category['colorVariant'])}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm"
              >
                <option value="primary">Indigo</option>
                <option value="secondary">Purple</option>
                <option value="tertiary">Teal</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Videos</span>
              <input
                type="number"
                min={0}
                value={videoCount}
                onChange={(e) => setVideoCount(Number(e.target.value))}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md"
              />
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded border border-light-outline-variant px-4 py-2 font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
            >
              {editing ? 'Save Track' : 'Create Track'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        message={`Remove "${deleteTarget?.name}" from training tracks?`}
        confirmLabel="Delete"
        destructive
      />
    </AdminLayout>
  );
};
