import React, { useEffect, useState } from 'react';
import { Check, Copy, Sparkles, Tag } from 'lucide-react';
import { apiCouponService, Coupon } from '../../services/api/couponService';

interface PortalCouponBannerProps {
  audience: 'teacher' | 'student';
  className?: string;
}

/**
 * Displays at most 1 active global coupon banner belonging to the current portal
 * (Teacher or Student) with one-click copy.
 */
export const PortalCouponBanner: React.FC<PortalCouponBannerProps> = ({
  audience,
  className = '',
}) => {
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    apiCouponService
      .getPortalBanner(audience)
      .then((res) => {
        if (active) setCoupon(res);
      })
      .catch(() => {
        if (active) setCoupon(null);
      });
    return () => {
      active = false;
    };
  }, [audience]);

  if (!coupon) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(coupon.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 shadow-sm ${
        audience === 'student'
          ? 'border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-white text-emerald-950'
          : 'border-indigo-200 bg-gradient-to-r from-indigo-50 via-sky-50 to-white text-slate-900'
      } ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            audience === 'student'
              ? 'bg-emerald-600 text-white'
              : 'bg-light-primary text-white'
          }`}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-label text-label-lg font-semibold truncate">
            {coupon.title} — <span className="text-light-primary">{coupon.discountPercent}% OFF</span>
          </p>
          {coupon.description && (
            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
              {coupon.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-light-primary/50 bg-white px-3 py-1 font-mono text-sm font-bold tracking-wider text-light-primary">
          <Tag className="h-3.5 w-3.5" aria-hidden="true" />
          {coupon.code}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-light-primary px-3 py-1.5 font-label text-label-md text-white hover:opacity-95 transition-opacity"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
