import { INITIAL_USERS } from '../../data/mockData';
import { User, UserRole, UserStatus } from '../../types';
import { getInitials } from '../../utils/format';
import { readStorage, STORAGE_KEYS, writeStorage } from '../../utils/storage';

export const mockTeacherService = {
  async getAll(): Promise<User[]> {
    return readStorage<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  },

  async toggleStatus(userId: string): Promise<User> {
    const all = await this.getAll();
    let updated: User | undefined;
    const next = all.map((u) => {
      if (u.id === userId) {
        const nextStatus: UserStatus = u.status === 'active' ? 'blocked' : 'active';
        updated = { ...u, status: nextStatus };
        return updated;
      }
      return u;
    });
    if (!updated) throw new Error('Educator not found');
    writeStorage(STORAGE_KEYS.USERS, next);
    return updated;
  },

  async addUser(input: {
    name: string;
    email: string;
    role: UserRole;
    school: string;
    subject: string;
  }): Promise<User> {
    const all = await this.getAll();
    const created: User = {
      id: `usr-${Date.now()}`,
      name: input.name,
      email: input.email.toLowerCase(),
      password: 'password123',
      role: input.role,
      school: input.school,
      subject: input.subject,
      initials: getInitials(input.name),
      bio: `${input.subject} at ${input.school}`,
      status: 'active',
      joinedAt: new Date().toISOString().slice(0, 10),
      pdHoursTarget: 35,
    };
    writeStorage(STORAGE_KEYS.USERS, [created, ...all]);
    return created;
  },

  async updateRole(userId: string, role: UserRole): Promise<User> {
    const all = await this.getAll();
    let updated: User | undefined;
    const next = all.map((u) => {
      if (u.id === userId) {
        updated = { ...u, role };
        return updated;
      }
      return u;
    });
    if (!updated) throw new Error('User not found');
    writeStorage(STORAGE_KEYS.USERS, next);
    return updated;
  },
};
