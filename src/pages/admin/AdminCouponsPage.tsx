import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Globe,
  Mail,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import { LoadingState } from '../../components/ui/LoadingState';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { services } from '../../services';
import {
  apiCouponService,
  Coupon,
  CouponAudience,
  CouponScope,
  UpsertCouponInput,
} from '../../services/api/couponService';
import { User } from '../../types';

const EMPTY_FORM: UpsertCouponInput = {
  code: '',
  title: '',
  description: '',
  discountPercent: 15,
  audience: 'teacher',
  scope: 'global',
  targetUserIds: [],
  showOnPortal: true,
  isActive: true,
  expiresAtUtc: null,
};

export const AdminCouponsPage: React.FC = () => {
  useDocumentTitle('Coupons & Discounts — Admin Portal');
  const { showToast } = useToast();

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<UpsertCouponInput>(EMPTY_FORM);
  const [userSearch, setUserSearch] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [couponList, userList] = await Promise.all([
        apiCouponService.getAll(),
        services.teachers.getAll(),
      ]);
      setCoupons(couponList);
      setUsers(userList.filter((u) => u.role === 'teacher' || u.role === 'student'));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load coupons.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const eligibleUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (form.audience === 'teacher' && u.role !== 'teacher') return false;
      if (form.audience === 'student' && u.role !== 'student') return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.school.toLowerCase().includes(q)
      );
    });
  }, [users, form.audience, userSearch]);

  const toggleTargetUser = (userId: string) => {
    setForm((prev) => {
      const current = prev.targetUserIds || [];
      const exists = current.includes(userId);
      return {
        ...prev,
        targetUserIds: exists ? current.filter((id) => id !== userId) : [...current, userId],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.title.trim()) {
      showToast('Coupon code and title are required.', 'error');
      return;
    }
    if (form.scope === 'targeted' && (!form.targetUserIds || form.targetUserIds.length === 0)) {
      showToast('Select at least one teacher or student for a targeted coupon.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload: UpsertCouponInput = {
        ...form,
        code: form.code.trim().toUpperCase(),
        title: form.title.trim(),
        description: (form.description || '').trim(),
        showOnPortal: form.scope === 'global' ? form.showOnPortal : false,
        expiresAtUtc: form.expiresAtUtc ? new Date(form.expiresAtUtc).toISOString() : null,
      };
      if (editingId) {
        await apiCouponService.update(editingId, payload);
        showToast(`Coupon ${payload.code} updated.`);
      } else {
        await apiCouponService.create(payload);
        showToast(`Coupon ${payload.code} created.`);
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save coupon.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (coupon: Coupon) => {
    setEditingId(coupon.id);
    setForm({
      code: coupon.code,
      title: coupon.title,
      description: coupon.description,
      discountPercent: coupon.discountPercent,
      audience: coupon.audience,
      scope: coupon.scope,
      targetUserIds: coupon.targetUserIds,
      showOnPortal: coupon.showOnPortal,
      isActive: coupon.isActive,
      expiresAtUtc: coupon.expiresAtUtc ? coupon.expiresAtUtc.slice(0, 10) : null,
    });
  };

  const handleDelete = async (coupon: Coupon) => {
    try {
      await apiCouponService.remove(coupon.id);
      showToast(`Deleted coupon ${coupon.code}.`);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete coupon.', 'error');
    }
  };

  const handleSendEmail = async (coupon: Coupon, sendToAllAudience: boolean) => {
    setSendingId(coupon.id);
    try {
      const res = await apiCouponService.sendToUsers(coupon.id, {
        userIds: sendToAllAudience ? undefined : coupon.targetUserIds,
        sendToAllAudience,
      });
      showToast(
        `Sent ${coupon.code} to ${res.sentCount} of ${res.targetedCount} user(s).`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send coupon emails.', 'error');
    } finally {
      setSendingId(null);
    }
  };

  if (loading) return <LoadingState label="Loading coupons and discounts..." />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          Coupons &amp; Discounts
        </h1>
        <p className="mt-1 font-body text-body-md text-light-on-surface-variant">
          Manage global portal offers (1 active banner per portal) and targeted discounts for selected teachers or students.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-md text-light-on-surface flex items-center gap-2">
              <Tag className="h-5 w-5 text-light-primary" />
              <span>{editingId ? 'Edit Coupon' : 'Create New Coupon'}</span>
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="font-label text-label-md text-light-primary hover:underline"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Promo Code *
              </label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                placeholder="e.g. TEACH2027"
                className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 font-mono text-sm uppercase"
                required
              />
            </div>
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Discount (%) *
              </label>
              <input
                type="number"
                min={1}
                max={95}
                value={form.discountPercent}
                onChange={(e) =>
                  setForm((p) => ({ ...p, discountPercent: Number(e.target.value) || 10 }))
                }
                className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-label text-label-md text-light-on-surface mb-1">
              Offer Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. NEP 2020 Educator Festival Offer"
              className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block font-label text-label-md text-light-on-surface mb-1">
              Description
            </label>
            <input
              type="text"
              value={form.description || ''}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Short banner/email note"
              className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Portal Audience
              </label>
              <select
                value={form.audience}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    audience: e.target.value as CouponAudience,
                    targetUserIds: [],
                  }))
                }
                className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm"
              >
                <option value="teacher">Teacher Portal Only</option>
                <option value="student">Student Portal Only</option>
                <option value="all">Both Portals (All Users)</option>
              </select>
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Distribution Scope
              </label>
              <select
                value={form.scope}
                onChange={(e) =>
                  setForm((p) => ({ ...p, scope: e.target.value as CouponScope }))
                }
                className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm"
              >
                <option value="global">Global (Portal / All Audience)</option>
                <option value="targeted">Selected Students / Teachers</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-label text-label-md text-light-on-surface mb-1">
              Expiry Date (Optional)
            </label>
            <input
              type="date"
              value={form.expiresAtUtc ? form.expiresAtUtc.slice(0, 10) : ''}
              onChange={(e) =>
                setForm((p) => ({ ...p, expiresAtUtc: e.target.value || null }))
              }
              className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm"
            />
          </div>

          {form.scope === 'global' ? (
            <label className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showOnPortal}
                onChange={(e) => setForm((p) => ({ ...p, showOnPortal: e.target.checked }))}
                className="mt-1 h-4 w-4 accent-light-primary"
              />
              <span className="text-xs text-slate-700">
                <strong className="block text-slate-900">Show on Landing Page &amp; Portal Banner</strong>
                Only 1 active global coupon is displayed per portal at a time (enabling this replaces any previous banner for the same audience).
              </span>
            </label>
          ) : (
            <div className="rounded-xl border border-light-surface-container bg-light-surface-container-low p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface">
                  Select Recipients ({form.targetUserIds?.length || 0} selected)
                </span>
              </div>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-light-outline" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name or email..."
                  className="w-full rounded-lg border border-light-outline-variant bg-white pl-8 pr-3 py-1.5 text-xs"
                />
              </div>
              <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
                {eligibleUsers.map((u) => {
                  const checked = (form.targetUserIds || []).includes(u.id);
                  return (
                    <label
                      key={u.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-xs border border-light-surface-container cursor-pointer hover:border-light-primary/40"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTargetUser(u.id)}
                          className="h-3.5 w-3.5 accent-light-primary"
                        />
                        <span className="truncate font-medium text-light-on-surface">{u.name}</span>
                        <span className="truncate text-light-outline">({u.email})</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] uppercase text-slate-600">
                        {u.role}
                      </span>
                    </label>
                  );
                })}
                {eligibleUsers.length === 0 && (
                  <p className="text-xs text-light-outline py-2 text-center">
                    No matching teachers/students found.
                  </p>
                )}
              </div>
            </div>
          )}

          <label className="flex items-center gap-2 text-sm text-light-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
              className="h-4 w-4 accent-light-primary"
            />
            <span>Coupon is Active</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-light-primary px-4 py-2.5 font-label text-label-lg text-white hover:opacity-95 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{saving ? 'Saving...' : editingId ? 'Update Coupon' : 'Create Coupon'}</span>
          </button>
        </form>

        {/* List */}
        <div className="lg:col-span-7 space-y-4">
          {coupons.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-light-outline-variant p-10 text-center text-light-on-surface-variant">
              No coupons created yet. Create a global portal offer or a targeted discount on the left.
            </div>
          ) : (
            coupons.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg border border-dashed border-light-primary/50 bg-indigo-50 px-2.5 py-0.5 font-mono text-sm font-bold text-light-primary">
                        {c.code}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-label text-label-sm font-semibold text-emerald-800">
                        {c.discountPercent}% OFF
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-label text-label-sm text-slate-700 capitalize">
                        {c.audience === 'all' ? 'All Users' : `${c.audience} Portal`}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-label text-label-sm text-slate-700">
                        {c.scope === 'global' ? (
                          <>
                            <Globe className="h-3 w-3" />
                            <span>Global</span>
                          </>
                        ) : (
                          <>
                            <Users className="h-3 w-3" />
                            <span>{c.targetUserIds.length} Selected</span>
                          </>
                        )}
                      </span>
                      {c.showOnPortal && c.isActive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-label text-label-sm font-semibold text-amber-900">
                          <Sparkles className="h-3 w-3" />
                          <span>Live Portal Banner</span>
                        </span>
                      )}
                      {!c.isActive && (
                        <span className="rounded-full bg-red-100 px-2.5 py-0.5 font-label text-label-sm text-red-700">
                          Inactive
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-headline text-title-md text-light-on-surface">
                      {c.title}
                    </h3>
                    {c.description && (
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {c.description}
                      </p>
                    )}
                    {c.expiresAtUtc && (
                      <p className="mt-1 font-label text-label-sm text-light-outline">
                        Expires: {c.expiresAtUtc.slice(0, 10)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(c)}
                      title="Edit coupon"
                      className="rounded-lg border border-light-surface-container p-2 text-light-on-surface-variant hover:text-light-primary"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      title="Delete coupon"
                      className="rounded-lg border border-light-surface-container p-2 text-light-on-surface-variant hover:text-light-error"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-light-surface-container">
                  {c.scope === 'targeted' ? (
                    <button
                      type="button"
                      disabled={sendingId === c.id}
                      onClick={() => handleSendEmail(c, false)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-light-primary px-3 py-1.5 font-label text-label-md text-white hover:opacity-95 disabled:opacity-60"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>
                        {sendingId === c.id
                          ? 'Sending...'
                          : `Send Email to Selected (${c.targetUserIds.length})`}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={sendingId === c.id}
                      onClick={() => handleSendEmail(c, true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-light-primary px-3 py-1.5 font-label text-label-md text-light-primary hover:bg-indigo-50 disabled:opacity-60"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>
                        {sendingId === c.id
                          ? 'Sending...'
                          : `Email All ${c.audience === 'all' ? 'Teachers & Students' : c.audience === 'student' ? 'Students' : 'Teachers'}`}
                      </span>
                    </button>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs text-light-outline ml-auto">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Works at Razorpay Checkout</span>
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
