import { DashboardAnalytics, NotificationItem, UserRole } from '../../types';
import { httpClient } from './httpClient';

interface BackendNotificationDto {
  id: string;
  role: string;
  title: string;
  message: string;
  createdAtLabel: string;
  read: boolean;
  link?: string;
}

export const apiAnalyticsService = {
  async getDashboardAnalytics(): Promise<DashboardAnalytics> {
    const { data } = await httpClient.get<DashboardAnalytics>('/admin/analytics/dashboard');
    return data;
  },

  async getNotifications(_role: UserRole): Promise<NotificationItem[]> {
    const { data } = await httpClient.get<BackendNotificationDto[]>('/admin/notifications');
    return data.map((n) => ({
      id: n.id,
      role: (n.role?.toLowerCase() as UserRole | 'all') || 'all',
      title: n.title,
      message: n.message,
      createdAtLabel: n.createdAtLabel,
      read: Boolean(n.read),
      link: n.link,
    }));
  },

  async markAllNotificationsRead(role: UserRole): Promise<NotificationItem[]> {
    await httpClient.post('/admin/notifications/read-all');
    return apiAnalyticsService.getNotifications(role);
  },
};
