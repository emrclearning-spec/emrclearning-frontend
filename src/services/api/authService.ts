import axios from 'axios';
import { User, UserRole } from '../../types';
import { encryptPasswordForTransport } from '../../utils/passwordCrypto';
import { readStorage, STORAGE_KEYS, writeStorage } from '../../utils/storage';
import { httpClient } from './httpClient';
import { BackendUserProfile, mapBackendUser } from './userMapper';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  school: string;
  subject?: string;
  role?: UserRole;
  otpCode?: string;
}

interface BackendAuthResponse {
  accessToken: string;
  refreshToken: string;
  user: BackendUserProfile;
}

export const apiAuthService = {
  getCurrentUser(): User | null {
    return readStorage<User | null>(STORAGE_KEYS.AUTH_USER, null);
  },

  async login(email: string, password: string): Promise<User> {
    const { encryptedPassword } = await encryptPasswordForTransport(password);
    try {
      const body = encryptedPassword
        ? { email: email.trim().toLowerCase(), encryptedPassword }
        : { email: email.trim().toLowerCase(), password };
      const { data } = await httpClient.post<BackendAuthResponse>('/auth/login', body);
      localStorage.setItem('emrc_access_token_v1', data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem('emrc_refresh_token_v1', data.refreshToken);
      }
      const user = mapBackendUser(data.user);
      writeStorage(STORAGE_KEYS.AUTH_USER, user);
      return user;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        const detail = (err.response.data as { detail?: string })?.detail;
        throw new Error(detail || 'Invalid email or password.');
      }
      throw new Error('Unable to reach authentication server. Please try again.');
    }
  },

  async loginWithDemoRole(role: UserRole): Promise<User> {
    const creds: Record<UserRole, { email: string; password: string }> = {
      teacher: { email: 'kavitha.rao@osmania.ac.in', password: 'Teacher@123!' },
      student: { email: 'arjun.sharma@osmania.ac.in', password: 'Student@123!' },
      teacher_admin: { email: 'teacher.admin@emrc.osmania.ac.in', password: 'TeacherAdmin@123!' },
      admin: { email: 'emrclearning@gmail.com', password: 'Emrclearning@2026' },
    };
    const target = creds[role];
    return apiAuthService.login(target.email, target.password);
  },

  async sendRegistrationOtp(
    email: string,
    name: string
  ): Promise<{ expiresAtUtc?: string; devPreviewOtp?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const { data } = await httpClient.post<{ expiresAtUtc: string; devPreviewOtp?: string }>(
        '/auth/send-otp',
        { email: normalizedEmail, name: name.trim() }
      );
      return data;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        const detail = (err.response.data as { detail?: string })?.detail;
        throw new Error(detail || 'Unable to send verification OTP.');
      }
      throw new Error('Unable to reach OTP service.');
    }
  },

  async sendLoginOtp(email: string): Promise<{ expiresAtUtc?: string; devPreviewOtp?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const { data } = await httpClient.post<{ expiresAtUtc: string; devPreviewOtp?: string }>(
        '/auth/login-otp/send',
        { email: normalizedEmail }
      );
      return data;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        const detail = (err.response.data as { detail?: string })?.detail;
        throw new Error(detail || 'Unable to send login OTP.');
      }
      throw new Error('Unable to reach OTP service.');
    }
  },

  async loginWithOtp(email: string, otpCode: string): Promise<User> {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const { data } = await httpClient.post<BackendAuthResponse>('/auth/login-otp/verify', {
        email: normalizedEmail,
        otpCode: otpCode.trim(),
      });
      localStorage.setItem('emrc_access_token_v1', data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem('emrc_refresh_token_v1', data.refreshToken);
      }
      const user = mapBackendUser(data.user);
      writeStorage(STORAGE_KEYS.AUTH_USER, user);
      return user;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        const detail = (err.response.data as { detail?: string })?.detail;
        throw new Error(detail || 'Invalid or expired login OTP.');
      }
      throw new Error('Unable to reach authentication server. Please try again.');
    }
  },

  async sendForgotPasswordOtp(email: string): Promise<{ expiresAtUtc?: string; devPreviewOtp?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const { data } = await httpClient.post<{ expiresAtUtc: string; devPreviewOtp?: string }>(
        '/auth/forgot-password/send-otp',
        { email: normalizedEmail }
      );
      return data;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        const detail = (err.response.data as { detail?: string })?.detail;
        throw new Error(detail || 'Unable to send password reset OTP.');
      }
      throw new Error('Unable to reach OTP service.');
    }
  },

  async resetPasswordWithOtp(email: string, otpCode: string, newPassword: string): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();
    const { encryptedPassword } = await encryptPasswordForTransport(newPassword);
    try {
      await httpClient.post('/auth/forgot-password/reset', {
        email: normalizedEmail,
        otpCode: otpCode.trim(),
        encryptedNewPassword: encryptedPassword,
      });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        const detail = (err.response.data as { detail?: string })?.detail;
        throw new Error(detail || 'Unable to reset password.');
      }
      throw new Error('Unable to reach authentication server. Please try again.');
    }
  },

  async verifyRegistrationOtp(email: string, otpCode: string): Promise<boolean> {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const { data } = await httpClient.post<{ verified: boolean }>('/auth/verify-otp', {
        email: normalizedEmail,
        otpCode: otpCode.trim(),
      });
      return Boolean(data.verified);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        const detail = (err.response.data as { detail?: string })?.detail;
        throw new Error(detail || 'Invalid or expired OTP.');
      }
      throw new Error('Unable to verify OTP with server.');
    }
  },

  async register(payload: RegisterPayload): Promise<User> {
    const isStudent = payload.role === 'student';
    const endpoint = isStudent ? '/auth/register-student' : '/auth/register';
    const { encryptedPassword } = await encryptPasswordForTransport(payload.password);

    const baseBody = isStudent
      ? {
          name: payload.name.trim(),
          email: payload.email.trim().toLowerCase(),
          school: payload.school.trim(),
          institution: payload.school.trim(),
          programOrSubject: payload.subject?.trim() || 'Sanskrit & IKS',
          otpCode: payload.otpCode?.trim(),
        }
      : {
          name: payload.name.trim(),
          email: payload.email.trim().toLowerCase(),
          school: payload.school.trim(),
          subject: payload.subject?.trim() || 'Higher Education Faculty',
          otpCode: payload.otpCode?.trim(),
        };

    const body = encryptedPassword
      ? { ...baseBody, encryptedPassword }
      : { ...baseBody, password: payload.password };

    try {
      const { data } = await httpClient.post<BackendAuthResponse | BackendUserProfile>(endpoint, body);
      if ('accessToken' in data && data.user) {
        localStorage.setItem('emrc_access_token_v1', data.accessToken);
        if (data.refreshToken) {
          localStorage.setItem('emrc_refresh_token_v1', data.refreshToken);
        }
        const mapped = mapBackendUser(data.user);
        writeStorage(STORAGE_KEYS.AUTH_USER, mapped);
        return mapped;
      }
      const mapped = mapBackendUser(data as BackendUserProfile);
      writeStorage(STORAGE_KEYS.AUTH_USER, mapped);
      return mapped;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        throw new Error('User already exists');
      }
      if (axios.isAxiosError(err) && err.response) {
        const detail = (err.response.data as { detail?: string })?.detail;
        throw new Error(detail || 'Unable to register.');
      }
      throw new Error('Unable to reach registration server.');
    }
  },

  async updateProfile(_userId: string, patch: Partial<User>): Promise<User> {
    const { data } = await httpClient.put<BackendUserProfile>('/auth/me', {
      name: patch.name,
      school: patch.school,
      subject: patch.subject,
      bio: patch.bio,
      pdHoursTarget: patch.pdHoursTarget,
    });
    const mapped = mapBackendUser(data);
    writeStorage(STORAGE_KEYS.AUTH_USER, mapped);
    return mapped;
  },

  logout(): void {
    const refreshToken = localStorage.getItem('emrc_refresh_token_v1');
    if (refreshToken) {
      httpClient.post('/auth/logout', { refreshToken }).catch(() => {});
    }
    localStorage.removeItem('emrc_access_token_v1');
    localStorage.removeItem('emrc_refresh_token_v1');
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
  },
};
