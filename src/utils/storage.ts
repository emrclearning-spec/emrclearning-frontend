export const STORAGE_KEYS = {
  AUTH_USER: 'learnhub_auth_user_v4',
  USERS: 'learnhub_users_v4',
  CATEGORIES: 'learnhub_categories_v4',
  COURSES: 'learnhub_courses_v4',
  ENROLLMENTS: 'learnhub_enrollments_v4',
  PURCHASES: 'learnhub_purchases_v4',
  LIVE_SESSIONS: 'learnhub_live_sessions_v4',
  NOTES: 'learnhub_notes_v4',
  QUESTIONS: 'learnhub_questions_v4',
  NOTIFICATIONS: 'learnhub_notifications_v4',
  PRICING_SETTINGS: 'learnhub_pricing_settings_v4',
  CART: 'learnhub_cart_v4',
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors in demo mode
  }
}

export function resetAllDemoStorage(): void {
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
}
