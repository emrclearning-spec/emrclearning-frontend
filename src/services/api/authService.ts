import axios from 'axios';
import { User, UserRole } from '../../types';
import { encryptPasswordForTransport } from '../../utils/passwordCrypto';
import { STORAGE_KEYS, writeStorage } from '../../utils/storage';
import { mockAuthService } from '../mock/authService';
import { httpClient } from './httpClient';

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
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    school: string;
    subject: string;
    avatarUrl?: string;
    initials: string;
    bio: string;
    status: string;
    pdHoursTarget: number;
    joinedAtUtc: string;
  };
}

const LOCAL_OTP_STORAGE_KEY = 'emrc_local_otp_v1';

function mapBackendUser(raw: BackendAuthResponse['user']): User {
  const normalizedRole = raw.role?.toLowerCase();
  const role: UserRole =
    normalizedRole === 'admin'
      ? 'admin'
      : normalizedRole === 'teacheradmin' || normalizedRole === 'teacher_admin'
      ? 'teacher_admin'
      : normalizedRole === 'student'
      ? 'student'
      : 'teacher';

  return {
    id: raw.id,
    name: raw.name,
    email: raw.email,
    role,
    school: raw.school,
    subject: raw.subject,
    avatar: raw.avatarUrl,
    initials: raw.initials,
    bio: raw.bio,
    status: raw.status?.toLowerCase() === 'blocked' ? 'blocked' : 'active',
    joinedAt: raw.joinedAtUtc ? raw.joinedAtUtc.slice(0, 10) : new Date().toISOString().slice(0, 10),
    pdHoursTarget: Number(raw.pdHoursTarget) || 30,
  };
}

export const apiAuthService = {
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
      return mockAuthService.login(email, password);
    }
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
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      sessionStorage.setItem(
        LOCAL_OTP_STORAGE_KEY,
        JSON.stringify({ email: normalizedEmail, otp, expiresAt: Date.now() + 10 * 60_000 })
      );
      return { devPreviewOtp: otp };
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
      const raw = sessionStorage.getItem(LOCAL_OTP_STORAGE_KEY);
      if (!raw) throw new Error('OTP expired or not requested. Please request a new OTP.');
      const parsed = JSON.parse(raw) as { email: string; otp: string; expiresAt: number };
      if (parsed.email !== normalizedEmail || Date.now() > parsed.expiresAt) {
        throw new Error('OTP has expired. Please request a new OTP.');
      }
      if (parsed.otp !== otpCode.trim()) {
        throw new Error('Invalid OTP code. Please check and try again.');
      }
      return true;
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
      const { data } = await httpClient.post<BackendAuthResponse | User>(endpoint, body);
      if ('accessToken' in data && data.user) {
        localStorage.setItem('emrc_access_token_v1', data.accessToken);
        if (data.refreshToken) {
          localStorage.setItem('emrc_refresh_token_v1', data.refreshToken);
        }
        const mapped = mapBackendUser(data.user);
        writeStorage(STORAGE_KEYS.AUTH_USER, mapped);
        return mapped;
      }
      return data as User;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        throw new Error('User already exists');
      }
      if (axios.isAxiosError(err) && err.response) {
        const detail = (err.response.data as { detail?: string })?.detail;
        throw new Error(detail || 'Unable to register.');
      }
      return mockAuthService.register({
        ...payload,
        subject: payload.subject?.trim() || (isStudent ? 'Sanskrit & IKS' : 'Higher Education Faculty'),
      });
    }
  },

  logout(): void {
    const refreshToken = localStorage.getItem('emrc_refresh_token_v1');
    if (refreshToken) {
      httpClient.post('/auth/logout', { refreshToken }).catch(() => {});
    }
    localStorage.removeItem('emrc_access_token_v1');
    localStorage.removeItem('emrc_refresh_token_v1');
    mockAuthService.logout();
  },
};
