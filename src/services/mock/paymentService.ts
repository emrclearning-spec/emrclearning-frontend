import { INITIAL_PRICING_SETTINGS, INITIAL_PURCHASES } from '../../data/mockData';
import { AccessFormat, PricingSettings, Purchase } from '../../types';
import { readStorage, STORAGE_KEYS, writeStorage } from '../../utils/storage';

export const mockPaymentService = {
  async getPurchases(): Promise<Purchase[]> {
    return readStorage<Purchase[]>(STORAGE_KEYS.PURCHASES, INITIAL_PURCHASES);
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
    const all = await this.getPurchases();
    const nextRef = `TRN-${9047 + all.length}`;
    const created: Purchase = {
      id: `pur-${Date.now()}`,
      reference: nextRef,
      teacherId: input.teacherId,
      teacherName: input.teacherName,
      teacherRoleLabel: input.teacherRoleLabel,
      courseId: input.courseId,
      courseTitle: input.courseTitle,
      format: input.format,
      amount: input.amount,
      platformFee: 0,
      status: 'paid',
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
    };
    writeStorage(STORAGE_KEYS.PURCHASES, [created, ...all]);
    return created;
  },

  async updatePurchaseStatus(id: string, status: Purchase['status']): Promise<Purchase> {
    const all = await this.getPurchases();
    let updated: Purchase | undefined;
    const next = all.map((p) => {
      if (p.id === id) {
        updated = { ...p, status };
        return updated;
      }
      return p;
    });
    if (!updated) throw new Error('Transaction not found');
    writeStorage(STORAGE_KEYS.PURCHASES, next);
    return updated;
  },

  async getPricingSettings(): Promise<PricingSettings> {
    return readStorage<PricingSettings>(STORAGE_KEYS.PRICING_SETTINGS, INITIAL_PRICING_SETTINGS);
  },

  async updatePricingSettings(patch: Partial<PricingSettings>): Promise<PricingSettings> {
    const current = await this.getPricingSettings();
    const next = { ...current, ...patch };
    writeStorage(STORAGE_KEYS.PRICING_SETTINGS, next);
    return next;
  },
};
