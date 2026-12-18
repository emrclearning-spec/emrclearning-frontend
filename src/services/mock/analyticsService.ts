import { INITIAL_ANALYTICS, INITIAL_NOTIFICATIONS } from '../../data/mockData';
import { DashboardAnalytics, NotificationItem, UserRole } from '../../types';
import { readStorage, STORAGE_KEYS, writeStorage } from '../../utils/storage';

export const mockAnalyticsService = {
  async getDashboardAnalytics(): Promise<DashboardAnalytics> {
    return INITIAL_ANALYTICS;
  },

  async getNotifications(role: UserRole): Promise<NotificationItem[]> {
    const all = readStorage<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    return all.filter((n) => n.role === role || n.role === 'all');
  },

  async markAllNotificationsRead(role: UserRole): Promise<NotificationItem[]> {
    const all = readStorage<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    const next = all.map((n) => (n.role === role || n.role === 'all' ? { ...n, read: true } : n));
    writeStorage(STORAGE_KEYS.NOTIFICATIONS, next);
    return next.filter((n) => n.role === role || n.role === 'all');
  },
};
