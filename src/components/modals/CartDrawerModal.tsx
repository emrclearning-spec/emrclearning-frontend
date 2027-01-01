import React, { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, ShoppingBag, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { services } from '../../services';
import { apiCouponService, Coupon } from '../../services/api/couponService';
import { apiPaymentService } from '../../services/api/paymentService';
import { AccessFormat, Course } from '../../types';
import { formatCurrency } from '../../utils/format';
import { SafeImage } from '../ui/SafeImage';

export const CartDrawerModal: React.FC = () => {
  const { items, isCartOpen, setIsCartOpen, removeItem, updateFormat, clearCart } = useCart();
  const { user, loginWithDemoRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [courses, setCourses] = useState<Course[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | undefined>(undefined);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'district'>('card');

  useEffect(() => {
    if (isCartOpen) {
      services.courses.getAll().then(setCourses);
      if (user && (user.role === 'teacher' || user.role === 'student')) {
        apiCouponService.getMyCoupons().then(setAvailableCoupons).catch(() => setAvailableCoupons([]));
      }
    }
  }, [isCartOpen, user]);

  if (!isCartOpen) return null;

  const detailedItems = items
    .map((item) => {
      const course = courses.find((c) => c.id === item.courseId);
      if (!course) return null;
      const price = course.pricing[item.format];
      return { ...item, course, price };
    })
    .filter((x): x is { courseId: string; format: AccessFormat; course: Course; price: number } => Boolean(x));

  const subtotal = detailedItems.reduce((sum, item) => sum + item.price, 0);
  const discount = discountPercent > 0 ? Math.round((subtotal * discountPercent) / 100) : 0;
  const total = Math.max(0, subtotal - discount);

  const applyCodeValue = async (rawCode: string) => {
    const trimmed = rawCode.trim().toUpperCase();
    if (!trimmed) return;
    try {
      const audience = user?.role === 'student' ? 'student' : user?.role === 'teacher' ? 'teacher' : undefined;
      const res = await apiCouponService.validateCoupon(trimmed, audience);
      if (res.valid) {
        setCouponCode(res.code);
        setAppliedCouponCode(res.code);
        setDiscountPercent(res.discountPercent);
        showToast(res.message);
      } else {
        setAppliedCouponCode(undefined);
        setDiscountPercent(0);
        showToast(res.message, 'error');
      }
    } catch {
      showToast('Unable to validate coupon code right now.', 'error');
    }
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    await applyCodeValue(couponCode);
  };

  const handleCheckout = async () => {
    if (detailedItems.length === 0) return;
    setProcessing(true);
    try {
      const activeUser =
        user && (user.role === 'teacher' || user.role === 'student')
          ? user
          : await loginWithDemoRole(
              detailedItems.some((i) => i.course.targetAudienceRole === 'student')
                ? 'student'
                : 'teacher'
            );
      for (const item of detailedItems) {
        const finalPrice =
          discountPercent > 0
            ? Math.round(item.price * (1 - discountPercent / 100))
            : item.price;
        await apiPaymentService.createPurchase({
          teacherId: activeUser.id,
          teacherName: activeUser.name,
          teacherRoleLabel: activeUser.subject,
          courseId: item.course.id,
          courseTitle: item.course.title,
          format: item.format,
          amount: finalPrice,
          couponCode: appliedCouponCode,
        });
      }
      clearCart();
      setIsCartOpen(false);
      if (activeUser.role === 'student') {
        showToast('Course access unlocked! Redirecting to My Courses.');
        navigate('/student/courses');
      } else {
        showToast('Training access unlocked! Redirecting to My Trainings.');
        navigate('/teacher/courses');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Payment failed. Please try again.', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Training Cart"
      className="fixed inset-0 z-50 flex justify-end bg-light-inverse-surface/50"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsCartOpen(false);
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-light-surface-container-lowest shadow-xl border-l border-light-surface-container">
        <div className="flex items-center justify-between border-b border-light-surface-container px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-light-primary" />
            <h2 className="font-title text-title-lg text-light-on-surface">
              Training Cart ({detailedItems.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="inline-flex h-8 w-8 items-center justify-center rounded text-light-outline hover:bg-light-surface-container-low"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
          {detailedItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-14 gap-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-light-primary-container text-light-primary">
                <ShoppingBag className="h-6 w-6" />
              </span>
              <p className="font-title text-title-md text-light-on-surface">Your training cart is empty</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Select Online, Offline, or Live access on any teacher training video.
              </p>
            </div>
          ) : (
            <>
              {detailedItems.map(({ course, format, price }) => (
                <div
                  key={course.id}
                  className="rounded-md border border-light-surface-container bg-light-surface p-4 flex flex-col gap-3"
                >
                  <div className="flex gap-3">
                    <SafeImage
                      src={course.thumbnail}
                      alt={course.title}
                      className="h-16 w-24 rounded object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-title text-title-md text-light-on-surface line-clamp-2">
                        {course.title}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                        {course.trainerName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(course.id)}
                      aria-label={`Remove ${course.title}`}
                      className="text-light-outline hover:text-light-error self-start p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-surface-container-low">
                    <div className="flex items-center gap-1.5">
                      {(['online', 'offline', 'live'] as AccessFormat[]).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => updateFormat(course.id, fmt)}
                          className={`rounded px-2.5 py-1 font-label text-label-md capitalize transition-colors ${
                            format === fmt
                              ? 'bg-light-primary text-light-on-primary'
                              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                    <span className="font-mono text-mono-md tabular-nums font-semibold text-light-on-surface">
                      {formatCurrency(price, true)}
                    </span>
                  </div>
                </div>
              ))}

              <form onSubmit={handleApplyCoupon} className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter promo code"
                  className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                >
                  Apply
                </button>
              </form>

              {availableCoupons.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Available for you:
                  </span>
                  {availableCoupons.map((cpn) => (
                    <button
                      key={cpn.id}
                      type="button"
                      onClick={() => applyCodeValue(cpn.code)}
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-xs transition-colors ${
                        appliedCouponCode === cpn.code
                          ? 'border-light-primary bg-light-primary text-white'
                          : 'border-dashed border-light-primary/50 bg-indigo-50 text-light-primary hover:bg-indigo-100'
                      }`}
                    >
                      {cpn.code} ({cpn.discountPercent}% off)
                    </button>
                  ))}
                </div>
              )}

              <div className="rounded-md border border-light-surface-container bg-light-surface p-4 flex flex-col gap-2">
                <p className="font-label text-label-md text-light-on-surface-variant">Mock Checkout Method</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`rounded border px-3 py-2 font-label text-label-md flex items-center gap-2 ${
                      paymentMethod === 'card'
                        ? 'border-light-primary bg-light-primary-container/50 text-light-primary'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                    }`}
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Card •••• 4242</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('district')}
                    className={`rounded border px-3 py-2 font-label text-label-md flex items-center gap-2 ${
                      paymentMethod === 'district'
                        ? 'border-light-primary bg-light-primary-container/50 text-light-primary'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>School PD Stipend</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {detailedItems.length > 0 && (
          <div className="border-t border-light-surface-container bg-light-surface-container-lowest p-6 flex flex-col gap-3">
            <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatCurrency(subtotal, true)}</span>
            </div>
            {discountPercent > 0 && (
              <div className="flex items-center justify-between font-body text-body-sm text-success">
                <span>Promo ({appliedCouponCode} · {discountPercent}% off)</span>
                <span className="font-mono tabular-nums">-{formatCurrency(discount, true)}</span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-light-surface-container-low pt-2">
              <span className="font-title text-title-md text-light-on-surface">Total</span>
              <span className="font-headline text-headline-md tabular-nums text-light-on-surface">
                {formatCurrency(total, true)}
              </span>
            </div>
            <button
              type="button"
              disabled={processing}
              onClick={handleCheckout}
              className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded bg-light-primary px-5 py-3 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 disabled:opacity-60 transition-colors"
            >
              <span>{processing ? 'Processing Purchase...' : `Complete Purchase (${formatCurrency(total, true)})`}</span>
            </button>
            <p className="font-body text-body-sm text-center text-light-outline">
              Phase 1 mock payment — instant access saved to localStorage.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
