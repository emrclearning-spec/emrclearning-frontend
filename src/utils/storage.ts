export const STORAGE_KEYS = {
  AUTH_USER: 'learnhub_auth_user_v5',
  USERS: 'learnhub_users_v5',
  CATEGORIES: 'learnhub_categories_v5',
  COURSES: 'learnhub_courses_v5',
  ENROLLMENTS: 'learnhub_enrollments_v5',
  PURCHASES: 'learnhub_purchases_v5',
  LIVE_SESSIONS: 'learnhub_live_sessions_v5',
  NOTES: 'learnhub_notes_v5',
  QUESTIONS: 'learnhub_questions_v5',
  NOTIFICATIONS: 'learnhub_notifications_v5',
  PRICING_SETTINGS: 'learnhub_pricing_settings_v5',
  CART: 'learnhub_cart_v5',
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
