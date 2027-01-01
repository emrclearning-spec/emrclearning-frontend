import { httpClient } from './httpClient';

export type CouponAudience = 'teacher' | 'student' | 'all';
export type CouponScope = 'global' | 'targeted';

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discountPercent: number;
  audience: CouponAudience;
  scope: CouponScope;
  targetUserIds: string[];
  showOnPortal: boolean;
  isActive: boolean;
  expiresAtUtc?: string | null;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface UpsertCouponInput {
  code: string;
  title: string;
  description?: string;
  discountPercent: number;
  audience: CouponAudience;
  scope: CouponScope;
  targetUserIds?: string[];
  showOnPortal: boolean;
  isActive: boolean;
  expiresAtUtc?: string | null;
}

export interface CouponValidationResult {
  valid: boolean;
  code: string;
  title: string;
  discountPercent: number;
  message: string;
}

export interface SendCouponResult {
  targetedCount: number;
  sentCount: number;
}

export const apiCouponService = {
  async getPortalBanner(audience: 'teacher' | 'student'): Promise<Coupon | null> {
    const { data } = await httpClient.get<Coupon | null>('/coupons/portal', {
      params: { audience },
    });
    return data ?? null;
  },

  async getMyCoupons(): Promise<Coupon[]> {
    const { data } = await httpClient.get<Coupon[]>('/coupons/my');
    return data ?? [];
  },

  async validateCoupon(code: string, audience?: 'teacher' | 'student'): Promise<CouponValidationResult> {
    const { data } = await httpClient.post<CouponValidationResult>('/coupons/validate', {
      code,
      audience,
    });
    return data;
  },

  async getAll(): Promise<Coupon[]> {
    const { data } = await httpClient.get<Coupon[]>('/coupons');
    return data ?? [];
  },

  async create(input: UpsertCouponInput): Promise<Coupon> {
    const { data } = await httpClient.post<Coupon>('/coupons', input);
    return data;
  },

  async update(id: string, input: UpsertCouponInput): Promise<Coupon> {
    const { data } = await httpClient.put<Coupon>(`/coupons/${id}`, input);
    return data;
  },

  async remove(id: string): Promise<void> {
    await httpClient.delete(`/coupons/${id}`);
  },

  async sendToUsers(
    id: string,
    payload: { userIds?: string[]; sendToAllAudience: boolean }
  ): Promise<SendCouponResult> {
    const { data } = await httpClient.post<SendCouponResult>(`/coupons/${id}/send`, payload);
    return data;
  },
};
