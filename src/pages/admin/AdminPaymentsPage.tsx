import React, { useEffect, useState } from 'react';
import { LoadingState } from '../../components/ui/LoadingState';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { services } from '../../services';
import { PricingSettings, Purchase } from '../../types';
import { formatCurrency, formatFormatLabel } from '../../utils/format';

export const AdminPaymentsPage: React.FC = () => {
  useDocumentTitle('Pricing & Revenue — EMRC Learning Hub Admin');
  const { showToast } = useToast();

  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [settings, setSettings] = useState<PricingSettings>({
    offlineAddonInr: 800,
    liveSeatDefaultInr: 3999,
    platformFeePercent: 0,
  });
  const [addonInput, setAddonInput] = useState(800);
  const [savedFlag, setSavedFlag] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | Purchase['status']>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([services.payments.getPurchases(), services.payments.getPricingSettings()]).then(
      ([p, s]) => {
        setPurchases(p);
        setSettings(s);
        setAddonInput(s.offlineAddonInr);
        setLoading(false);
      }
    );
  }, []);

  const handleSaveSettings = async () => {
    const updated = await services.payments.updatePricingSettings({ offlineAddonInr: Number(addonInput) });
    setSettings(updated);
    setSavedFlag(true);
    showToast(`Offline add-on rate updated to ${formatCurrency(updated.offlineAddonInr)}.`);
  };

  const handleRefundAction = async (purchase: Purchase) => {
    const nextStatus: Purchase['status'] =
      purchase.status === 'refund_requested' ? 'refunded' : 'refunded';
    const updated = await services.payments.updatePurchaseStatus(purchase.id, nextStatus);
    setPurchases((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    showToast(`Processed refund for ${purchase.reference} (${purchase.teacherName}).`);
  };

  if (loading) {
    const paidPurchases = purchases.filter((p) => p.status === 'paid');
  const onlineRevenue = paidPurchases
    .filter((p) => p.format === 'online')
    .reduce((sum, p) => sum + p.amount, 0);
  const offlineRevenue = paidPurchases
    .filter((p) => p.format === 'offline')
    .reduce((sum, p) => sum + p.amount, 0);
  const liveRevenue = paidPurchases
    .filter((p) => p.format === 'live')
    .reduce((sum, p) => sum + p.amount, 0);
  const totalRevenue = onlineRevenue + offlineRevenue + liveRevenue;
  const pct = (val: number) => (totalRevenue > 0 ? Math.round((val / totalRevenue) * 100) : 0);

  return (
      <AdminLayout pageTitle="Pricing & Revenue">
        <LoadingState />
      </AdminLayout>
    );
  }

  const filtered = purchases.filter((p) => statusFilter === 'all' || p.status === statusFilter);

  const paidPurchases = purchases.filter((p) => p.status === 'paid');
  const onlineRevenue = paidPurchases
    .filter((p) => p.format === 'online')
    .reduce((sum, p) => sum + p.amount, 0);
  const offlineRevenue = paidPurchases
    .filter((p) => p.format === 'offline')
    .reduce((sum, p) => sum + p.amount, 0);
  const liveRevenue = paidPurchases
    .filter((p) => p.format === 'live')
    .reduce((sum, p) => sum + p.amount, 0);
  const totalRevenue = onlineRevenue + offlineRevenue + liveRevenue;
  const pct = (val: number) => (totalRevenue > 0 ? Math.round((val / totalRevenue) * 100) : 0);

  return (
    <AdminLayout pageTitle="Pricing & Revenue">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          Training Pricing &amp; Revenue
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-1">
          Configure base pricing for Online, Offline Download, and Live training videos and review
          teacher payments.
        </p>
      </div>

      {/* Revenue by Format + Base Pricing Config */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <p className="font-label text-label-lg text-light-on-surface-variant">Online Video Revenue</p>
          <p className="font-headline text-headline-lg tabular-nums text-light-on-surface mt-2">
            {formatCurrency(onlineRevenue)}
          </p>
          <p className="font-body text-body-sm text-success mt-1">{pct(onlineRevenue)}% of total sales</p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <p className="font-label text-label-lg text-light-on-surface-variant">
            Offline Download Revenue
          </p>
          <p className="font-headline text-headline-lg tabular-nums text-light-primary mt-2">
            {formatCurrency(offlineRevenue)}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            {pct(offlineRevenue)}% of total sales
          </p>
        </article>

        <article className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm">
          <p className="font-label text-label-lg text-light-on-surface-variant">Live Training Revenue</p>
          <p className="font-headline text-headline-lg tabular-nums text-light-secondary mt-2">
            {formatCurrency(liveRevenue)}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            {pct(liveRevenue)}% of total sales
          </p>
        </article>

        <article className="rounded-md border border-light-primary bg-light-surface-container-lowest p-5 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <label htmlFor="commission-input" className="font-label text-label-lg text-light-on-surface">
              Offline Add-on (₹)
            </label>
            {savedFlag && (
              <span className="font-label text-label-md text-success">
                Saved ({formatCurrency(settings.offlineAddonInr)})
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <input
              id="commission-input"
              type="number"
              min={100}
              max={5000}
              value={addonInput}
              onChange={(e) => {
                setAddonInput(Number(e.target.value));
                setSavedFlag(false);
              }}
              className="w-24 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSaveSettings}
              className="rounded bg-light-primary px-3.5 py-1.5 font-label text-label-md text-light-on-primary hover:bg-primary-800"
            >
              Update
            </button>
          </div>
        </article>
      </section>

      {/* Teacher Payment Transactions */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Teacher Payments &amp; Refunds
          </h2>
          <div className="flex items-center gap-2">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'paid', label: 'Paid' },
                { id: 'refund_requested', label: 'Refund Requested' },
                { id: 'refunded', label: 'Processed' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStatusFilter(t.id)}
                className={`rounded px-3 py-1.5 font-label text-label-md transition-colors ${
                  statusFilter === t.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-md border border-light-surface-container bg-light-surface-container-lowest shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-light-surface-container bg-light-surface-container-low">
              <tr>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Reference
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Teacher
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Format
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Amount
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Status
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-surface-container-low">
              {filtered.map((p) => {
                const isDone = p.status === 'refunded';
                const isReq = p.status === 'refund_requested';

                const paidPurchases = purchases.filter((p) => p.status === 'paid');
  const onlineRevenue = paidPurchases
    .filter((p) => p.format === 'online')
    .reduce((sum, p) => sum + p.amount, 0);
  const offlineRevenue = paidPurchases
    .filter((p) => p.format === 'offline')
    .reduce((sum, p) => sum + p.amount, 0);
  const liveRevenue = paidPurchases
    .filter((p) => p.format === 'live')
    .reduce((sum, p) => sum + p.amount, 0);
  const totalRevenue = onlineRevenue + offlineRevenue + liveRevenue;
  const pct = (val: number) => (totalRevenue > 0 ? Math.round((val / totalRevenue) * 100) : 0);

  return (
                  <tr key={p.id} className="hover:bg-light-surface-container-low/60 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-mono-md text-light-on-surface-variant">
                      {p.reference}
                    </td>
                    <td className="px-5 py-3.5 font-label text-label-lg text-light-on-surface">
                      {p.teacherName}
                    </td>
                    <td className="px-5 py-3.5 font-body text-body-md text-light-on-surface-variant">
                      {formatFormatLabel(p.format)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-mono-md tabular-nums text-light-on-surface">
                      {formatCurrency(p.amount, true)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-label text-label-md ${
                          isReq
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {isDone ? 'Processed' : isReq ? 'Refund Requested' : 'Paid'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        disabled={isDone}
                        onClick={() => handleRefundAction(p)}
                        className={`rounded px-3 py-1.5 font-label text-label-md transition-colors ${
                          isDone
                            ? 'border border-light-outline-variant text-light-outline opacity-50 cursor-not-allowed'
                            : isReq
                            ? 'bg-light-primary text-light-on-primary hover:bg-primary-800'
                            : 'border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                        }`}
                      >
                        {isDone ? 'Done' : isReq ? 'Approve Refund' : 'Issue Refund'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
};
