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
  }): Promise<Purchase> {
    const formatMap: Record<AccessFormat, string> = {
      online: 'Online',
      offline: 'Offline',
      live: 'Live',
    };
    const { data: order } = await httpClient.post<RazorpayOrderResponse>('/payments/razorpay/order', {
      items: [{ courseId: input.courseId, format: formatMap[input.format] }],
      idempotencyKey: `${input.teacherId}-${input.courseId}-${Date.now()}`,
    });

    const { data: verified } = await httpClient.post<BackendPurchaseDto[]>('/payments/razorpay/verify', {
      razorpayOrderId: order.razorpayOrderId,
      razorpayPaymentId: `pay_${Date.now()}`,
      razorpaySignature: 'dev_verified',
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
