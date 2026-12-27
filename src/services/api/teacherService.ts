import { User, UserRole } from '../../types';
import { httpClient } from './httpClient';
import { BackendUserProfile, mapBackendUser, toBackendUserRole } from './userMapper';

export interface AdminCreateUserResult {
  user: User;
  generatedPassword?: string | null;
  emailSent: boolean;
}

interface BackendAdminCreateUserResponse {
  user: BackendUserProfile;
  generatedPassword?: string | null;
  emailSent: boolean;
}

export const apiTeacherService = {
  async getAll(): Promise<User[]> {
    const [teachersRes, studentsRes] = await Promise.all([
      httpClient.get<BackendUserProfile[]>('/admin/teachers'),
      httpClient.get<BackendUserProfile[]>('/admin/students').catch(() => ({ data: [] as BackendUserProfile[] })),
    ]);
    return [...teachersRes.data, ...studentsRes.data].map(mapBackendUser);
  },

  async toggleStatus(userId: string): Promise<User> {
    const all = await apiTeacherService.getAll();
    const target = all.find((u) => u.id === userId);
    const nextStatus = target?.status === 'active' ? 'Blocked' : 'Active';
    const { data } = await httpClient.patch<BackendUserProfile>(`/admin/teachers/${userId}/status`, {
      status: nextStatus,
    });
    return mapBackendUser(data);
  },

  async addUser(input: {
    name: string;
    email: string;
    school: string;
    subject: string;
    role: UserRole;
    password?: string;
    generatePassword?: boolean;
    sendCredentialsEmail?: boolean;
  }): Promise<User> {
    const result = await apiTeacherService.createUserWithCredentials(input);
    return result.user;
  },

  async createUserWithCredentials(input: {
    name: string;
    email: string;
    school: string;
    subject: string;
    role: UserRole;
    password?: string;
    generatePassword?: boolean;
    sendCredentialsEmail?: boolean;
  }): Promise<AdminCreateUserResult> {
    const { data } = await httpClient.post<BackendAdminCreateUserResponse>('/admin/users', {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      school: input.school.trim() || 'Osmania University, Hyderabad',
      subject: input.subject.trim() || 'General',
      role: toBackendUserRole(input.role),
      password: input.password,
      generatePassword: input.generatePassword ?? !input.password,
      sendCredentialsEmail: input.sendCredentialsEmail ?? true,
    });
    return {
      user: mapBackendUser(data.user),
      generatedPassword: data.generatedPassword,
      emailSent: Boolean(data.emailSent),
    };
  },

  async updateRole(userId: string, role: UserRole): Promise<User> {
    const { data } = await httpClient.patch<BackendUserProfile>(
      `/admin/users/${userId}/role`,
      null,
      { params: { role: toBackendUserRole(role) } }
    );
    return mapBackendUser(data);
  },
};
