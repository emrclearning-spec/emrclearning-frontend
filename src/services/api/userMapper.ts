import { User, UserRole } from '../../types';

export interface BackendUserProfile {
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
}

export function mapBackendUser(raw: BackendUserProfile): User {
  const normalizedRole = raw.role?.toLowerCase();
  const role: UserRole =
    normalizedRole === 'admin' || normalizedRole === 'superadmin' || normalizedRole === 'super_admin'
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

export function toBackendUserRole(role: UserRole): string {
  if (role === 'teacher_admin') return 'TeacherAdmin';
  if (role === 'admin') return 'Admin';
  if (role === 'student') return 'Student';
  return 'Teacher';
}
