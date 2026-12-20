import { INITIAL_USERS } from '../../data/mockData';
import { User, UserRole } from '../../types';
import { getInitials } from '../../utils/format';
import { readStorage, STORAGE_KEYS, writeStorage } from '../../utils/storage';

export const mockAuthService = {
  getCurrentUser(): User | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.AUTH_USER);
      if (!raw) return null;
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },

  async login(email: string, password: string): Promise<User> {
    const users = readStorage<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    const normalizedEmail = email.trim().toLowerCase();
    const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!found) {
      throw new Error('No educator account found with that email address.');
    }
    if (found.status === 'blocked') {
      throw new Error('This account has been deactivated by an administrator.');
    }
    if (found.password && password && found.password !== password) {
      throw new Error('Incorrect password. Try one of the demo accounts below.');
    }

    writeStorage(STORAGE_KEYS.AUTH_USER, found);
    return found;
  },

  async loginWithDemoRole(role: UserRole): Promise<User> {
    const users = readStorage<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    const target =
      users.find((u) => u.role === role && u.status === 'active') ||
      INITIAL_USERS.find((u) => u.role === role)!;
    writeStorage(STORAGE_KEYS.AUTH_USER, target);
    return target;
  },

  async register(payload: {
    name: string;
    email: string;
    password: string;
    school: string;
    subject: string;
    role?: UserRole;
  }): Promise<User> {
    const users = readStorage<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    const exists = users.some((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
    if (exists) {
      throw new Error('An account with this email already exists.');
    }

    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      role: payload.role === 'student' ? 'student' : 'teacher',
      school: payload.school.trim() || 'Osmania University',
      subject: payload.subject.trim() || (payload.role === 'student' ? 'Sanskrit & IKS' : 'Classroom Educator'),
      initials: getInitials(payload.name),
      bio:
        payload.role === 'student'
          ? 'Student enrolled in Sanskrit Academy & EMRC Learning Hub subject tracks.'
          : 'Classroom educator pursuing accredited professional development on EMRC Learning Hub.',
      status: 'active',
      joinedAt: new Date().toISOString().slice(0, 10),
      pdHoursTarget: 30,
    };

    const nextUsers = [newUser, ...users];
    writeStorage(STORAGE_KEYS.USERS, nextUsers);
    writeStorage(STORAGE_KEYS.AUTH_USER, newUser);
    return newUser;
  },

  async updateProfile(userId: string, patch: Partial<User>): Promise<User> {
    const users = readStorage<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    let updatedUser: User | null = null;
    const nextUsers = users.map((u) => {
      if (u.id === userId) {
        updatedUser = {
          ...u,
          ...patch,
          initials: patch.name ? getInitials(patch.name) : u.initials,
        };
        return updatedUser;
      }
      return u;
    });
    if (!updatedUser) throw new Error('User not found.');
    writeStorage(STORAGE_KEYS.USERS, nextUsers);
    const current = this.getCurrentUser();
    if (current?.id === userId) {
      writeStorage(STORAGE_KEYS.AUTH_USER, updatedUser);
    }
    return updatedUser;
  },

  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
  },
};
