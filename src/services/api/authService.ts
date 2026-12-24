import axios from 'axios';
import { User, UserRole } from '../../types';
import { httpClient } from './httpClient';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  school: string;
  subject?: string;
  role?: UserRole;
}

export const apiAuthService = {
  async register(payload: RegisterPayload): Promise<User> {
    const isStudent = payload.role === 'student';
    const endpoint = isStudent ? '/auth/register-student' : '/auth/register';
    const body = isStudent
      ? {
          name: payload.name.trim(),
          email: payload.email.trim().toLowerCase(),
          password: payload.password,
          school: payload.school.trim(),
          subject: payload.subject?.trim() || 'Sanskrit & IKS',
        }
      : {
          name: payload.name.trim(),
          email: payload.email.trim().toLowerCase(),
          password: payload.password,
          school: payload.school.trim(),
        };

    try {
      const { data } = await httpClient.post<User>(endpoint, body);
      return data;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        throw new Error('User already exists');
      }
      throw err;
    }
  },
};
