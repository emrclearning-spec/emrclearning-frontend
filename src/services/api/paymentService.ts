import { AccessFormat, PricingSettings, Purchase } from '../../types';
import { httpClient } from './httpClient';

interface BackendPurchaseDto {
  id: string;
  reference: string;
  teacherId: string;
  teacherName: string;
  courseId: string;
  courseTitle: string;
  format: string;
  amountInr: number;
  currency: string;
  status: string;
  createdAtUtc: string;
}

interface RazorpayOrderResponse {
  razorpayKeyId: string;
  razorpayOrderId: string;
  amountPaise: number;
  currency: string;
  receipt: string;
  purchaseIds: string[];
}

function mapPurchase(raw: BackendPurchaseDto): Purchase {
  const fmt = raw.format?.toLowerCase();
  const statusLower = raw.status?.toLowerCase();
  const status: Purchase['status'] =
    statusLower === 'paid'
      ? 'paid'
      : statusLower === 'refundrequested' || statusLower === 'refund_requested'
      ? 'refund_requested'
      : statusLower === 'refunded'
      ? 'refunded'
      : 'pending';

  return {
    id: raw.id,
    reference: raw.reference,
    teacherId: raw.teacherId,
    teacherName: raw.teacherName,
    teacherRoleLabel: 'Learner',
    courseId: raw.courseId,
    courseTitle: raw.courseTitle,
    format: fmt === 'offline' ? 'offline' : fmt === 'live' ? 'live' : 'online',
    amount: Number(raw.amountInr) || 0,
    platformFee: 0,
    status,
    createdAt: raw.createdAtUtc ? raw.createdAtUtc.slice(0, 10) : new Date().toISOString().slice(0, 10),
  };
}

interface RazorpayHandlerResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutInstance {
  open: () => void;
  on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
}

type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayCheckoutInstance;

function loadRazorpayCheckout(): Promise<RazorpayConstructor> {
  const existing = (window as unknown as { Razorpay?: RazorpayConstructor }).Razorpay;
  if (existing) return Promise.resolve(existing);

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      const ctor = (window as unknown as { Razorpay?: RazorpayConstructor }).Razorpay;
      if (ctor) resolve(ctor);
      else reject(new Error('Razorpay Checkout SDK failed to initialize.'));
    };
    script.onerror = () => reject(new Error('Unable to load Razorpay Checkout SDK.'));
    document.head.appendChild(script);
  });
}

async function openRazorpayModal(
  order: RazorpayOrderResponse,
  meta: { name?: string; description: string }
): Promise<RazorpayHandlerResponse> {
  if (!order.razorpayKeyId) {
    throw new Error('Razorpay Key ID is missing from the server order response.');
  }
  const Razorpay = await loadRazorpayCheckout();
  return new Promise((resolve, reject) => {
    let settled = false;
    const rzp = new Razorpay({
      key: order.razorpayKeyId,
      amount: order.amountPaise,
      currency: order.currency || 'INR',
      name: 'EMRC Learning Hub',
      description: meta.description,
      order_id: order.razorpayOrderId,
      prefill: meta.name ? { name: meta.name } : undefined,
      theme: { color: '#0F4C81' },
      handler: (response: RazorpayHandlerResponse) => {
        settled = true;
        resolve(response);
      },
      modal: {
        ondismiss: () => {
          if (!settled) {
            settled = true;
            reject(new Error('Payment cancelled.'));
          }
        },
      },
    });
    rzp.on('payment.failed', (resp) => {
      if (!settled) {
        settled = true;
        reject(new Error(resp?.error?.description || 'Razorpay payment failed.'));
      }
    });
    rzp.open();
  });
}

export const apiPaymentService = {
  async getPurchases(): Promise<Purchase[]> {
    try {
      const { data } = await httpClient.get<BackendPurchaseDto[]>('/payments/all');
      return data.map(mapPurchase);
    } catch {
      const { data } = await httpClient.get<BackendPurchaseDto[]>('/payments/my');
      return data.map(mapPurchase);
    }
  },

  async createPurchase(input: {
    teacherId: string;
    teacherName: string;
    teacherRoleLabel: string;
    courseId: string;
    courseTitle: string;
    format: AccessFormat;
    amount: number;
    couponCode?: string;
  }): Promise<Purchase> {
    const formatMap: Record<AccessFormat, string> = {
      online: 'Online',
      offline: 'Offline',
      live: 'Live',
    };
    const { data: order } = await httpClient.post<RazorpayOrderResponse>('/payments/razorpay/order', {
      items: [{ courseId: input.courseId, format: formatMap[input.format] }],
      couponCode: input.couponCode || undefined,
      idempotencyKey: `${input.teacherId}-${input.courseId}-${Date.now()}`,
    });

    const payment = await openRazorpayModal(order, {
      name: input.teacherName,
      description: input.courseTitle || 'Course Enrollment',
    });

    const { data: verified } = await httpClient.post<BackendPurchaseDto[]>('/payments/razorpay/verify', {
      razorpayOrderId: payment.razorpay_order_id || order.razorpayOrderId,
      razorpayPaymentId: payment.razorpay_payment_id,
      razorpaySignature: payment.razorpay_signature,
    });

    return mapPurchase(verified[0]);
  },

  async updatePurchaseStatus(id: string, status: Purchase['status']): Promise<Purchase> {
    const statusMap: Record<Purchase['status'], string> = {
      paid: 'Paid',
      pending: 'Pending',
      refund_requested: 'RefundRequested',
      refunded: 'Refunded',
    };
    const { data } = await httpClient.patch<BackendPurchaseDto>(`/payments/${id}/status`, {
      status: statusMap[status],
    });
    return mapPurchase(data);
  },

  async getPricingSettings(): Promise<PricingSettings> {
    const { data } = await httpClient.get<PricingSettings>('/admin/pricing-settings');
    return data;
  },

  async updatePricingSettings(patch: Partial<PricingSettings>): Promise<PricingSettings> {
    const current = await apiPaymentService.getPricingSettings();
    const { data } = await httpClient.put<PricingSettings>('/admin/pricing-settings', {
      ...current,
      ...patch,
    });
    return data;
  },
};
