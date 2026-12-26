import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  GraduationCap,
  KeyRound,
  RotateCcw,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { LoadingState } from '../../components/ui/LoadingState';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { services } from '../../services';
import { User, UserRole } from '../../types';

interface RoleConfig {
  role: UserRole;
  title: string;
  description: string;
  badgeClass: string;
  permissions: string[];
}

const ALL_PERMISSIONS = [
  { id: 'course_studio', label: 'Course Studio & Publishing' },
  { id: 'categories', label: 'Category & Track Management' },
  { id: 'directories', label: 'Teacher & Student Directories' },
  { id: 'pricing_payments', label: 'Pricing, Revenue & Refunds' },
  { id: 'live_hosting', label: 'Schedule & Host Live Sessions' },
  { id: 'qa_answering', label: 'Answer Video Q&A Desk' },
  { id: 'analytics', label: 'Course-Wise Analytics & CSV' },
  { id: 'learn_courses', label: 'Enroll, Watch & Offline Campus Pass' },
] as const;

const DEFAULT_ROLE_CONFIGS: RoleConfig[] = [
  {
    role: 'admin',
    title: 'Super Admin',
    description: 'Full control over courses, directories, pricing, analytics, announcements, and role access.',
    badgeClass: 'bg-light-primary-container text-light-on-primary-container',
    permissions: [
      'course_studio',
      'categories',
      'directories',
      'pricing_payments',
      'live_hosting',
      'qa_answering',
      'analytics',
      'learn_courses',
    ],
  },
  {
    role: 'teacher_admin',
    title: 'Teacher Admin (Q&A Mentor)',
    description: 'Assigned to video Q&A groups to answer learner questions and assist in live workshops.',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    permissions: ['qa_answering', 'live_hosting', 'learn_courses'],
  },
  {
    role: 'teacher',
    title: 'Teacher / Faculty',
    description: 'Enrolls in EMRC faculty development courses, earns PD certificates, and joins live workshops.',
    badgeClass: 'bg-primary-50 text-light-primary',
    permissions: ['learn_courses'],
  },
  {
    role: 'student',
    title: 'Student',
    description: 'Accesses subject-wise degree & Sanskrit video tracks, quizzes, offline campus pass, and live classes.',
    badgeClass: 'bg-light-tertiary-container text-light-on-tertiary-container',
    permissions: ['learn_courses'],
  },
];

const PERM_STORAGE_KEY = 'emrc_role_permissions_v1';

function loadRoleConfigs(): RoleConfig[] {
  try {
    const raw = localStorage.getItem(PERM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RoleConfig[];
      if (Array.isArray(parsed) && parsed.length === 4) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_ROLE_CONFIGS;
}

export const AdminRolesPage: React.FC = () => {
  useDocumentTitle('Roles & Permissions — EMRC Learning Hub Admin');
  const { showToast } = useToast();

  const [users, setUsers] = useState<User[]>([]);
  const [roleConfigs, setRoleConfigs] = useState<RoleConfig[]>(loadRoleConfigs);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');

  useEffect(() => {
    services.teachers.getAll().then((list) => {
      setUsers(list);
      setLoading(false);
    });
  }, []);

  const persistConfigs = (next: RoleConfig[]) => {
    setRoleConfigs(next);
    try {
      localStorage.setItem(PERM_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleTogglePermission = (role: UserRole, permId: string) => {
    const next = roleConfigs.map((cfg) => {
      if (cfg.role !== role) return cfg;
      const has = cfg.permissions.includes(permId);
      return {
        ...cfg,
        permissions: has
          ? cfg.permissions.filter((p) => p !== permId)
          : [...cfg.permissions, permId],
      };
    });
    persistConfigs(next);
    showToast('Updated role permission matrix.', 'info');
  };

  const handleResetDefaults = () => {
    persistConfigs(DEFAULT_ROLE_CONFIGS);
    showToast('Restored default role permissions.', 'info');
  };

  const handleUserRoleChange = async (userItem: User, nextRole: UserRole) => {
    if (userItem.role === nextRole) return;
    const updated = await services.teachers.updateRole(userItem.id, nextRole);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    showToast(`Updated ${updated.name}'s role to ${nextRole.replace('_', ' ')}.`);
  };

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const roleOk = roleFilter === 'all' || u.role === roleFilter;
      const qOk =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.school.toLowerCase().includes(q);
      return roleOk && qOk;
    });
  }, [users, roleFilter, searchQuery]);

  if (loading) {
    return (
      <AdminLayout pageTitle="Roles & Access">
        <LoadingState label="Loading roles & permissions..." />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      pageTitle="Roles & Access"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search users to assign or change roles..."
    >
      <div className="animate-fade-in-up flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Roles &amp; Access Control
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Manage Super Admin, Teacher Admin (Q&amp;A Mentor), Teacher, and Student permissions and
            user assignments.
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetDefaults}
          className="inline-flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-lg text-light-on-surface hover:border-light-primary w-fit"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Reset Role Defaults</span>
        </button>
      </div>

      {/* Role Overview Cards */}
      <section className="animate-fade-in-up animate-delay-100 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {roleConfigs.map((cfg) => {
          const count = users.filter((u) => u.role === cfg.role).length;
          return (
            <article
              key={cfg.role}
              className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${cfg.badgeClass}`}>
                    {cfg.title}
                  </span>
                  <span className="font-mono text-mono-md tabular-nums text-light-on-surface">
                    {count} {count === 1 ? 'user' : 'users'}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-3">
                  {cfg.description}
                </p>
              </div>
              <p className="font-label text-label-sm text-light-primary">
                {cfg.permissions.length} / {ALL_PERMISSIONS.length} capabilities enabled
              </p>
            </article>
          );
        })}
      </section>

      {/* Interactive Permission Matrix */}
      <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-light-surface-container flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-light-primary" />
          <h2 className="font-title text-title-lg text-light-on-surface">
            Role Permission Matrix
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-light-surface-container bg-light-surface-container-low/60 font-label text-label-md text-light-on-surface-variant">
                <th className="py-3 px-4">Capability</th>
                {roleConfigs.map((cfg) => (
                  <th key={cfg.role} className="py-3 px-4 text-center">
                    {cfg.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-light-surface-container-low font-body text-body-sm">
              {ALL_PERMISSIONS.map((perm) => (
                <tr key={perm.id} className="hover:bg-light-surface-container-low/40">
                  <td className="py-3 px-4 font-label text-label-md text-light-on-surface">
                    {perm.label}
                  </td>
                  {roleConfigs.map((cfg) => {
                    const enabled = cfg.permissions.includes(perm.id);
                    return (
                      <td key={cfg.role} className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleTogglePermission(cfg.role, perm.id)}
                          aria-label={`Toggle ${perm.label} for ${cfg.title}`}
                          className={`inline-flex h-7 w-7 items-center justify-center rounded border transition-colors ${
                            enabled
                              ? 'border-light-primary bg-light-primary text-light-on-primary'
                              : 'border-light-outline-variant bg-light-surface text-transparent hover:border-light-primary'
                          }`}
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* User Role Assignment */}
      <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-light-surface-container flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-light-primary" />
            <h2 className="font-title text-title-lg text-light-on-surface">
              Assign Roles to Users ({filteredUsers.length})
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter users..."
                className="rounded border border-light-outline-variant bg-light-surface pl-8 pr-3 py-1.5 font-body text-body-sm focus:border-light-primary focus:outline-none"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm focus:border-light-primary focus:outline-none"
            >
              <option value="all">All Roles</option>
              <option value="admin">Super Admin</option>
              <option value="teacher_admin">Teacher Admin</option>
              <option value="teacher">Teacher</option>
              <option value="student">Student</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-light-surface-container bg-light-surface-container-low/60 font-label text-label-md text-light-on-surface-variant">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Institution / Track</th>
                <th className="py-3 px-4">Current Role</th>
                <th className="py-3 px-4 text-right">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-surface-container-low font-body text-body-sm">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-light-surface-container-low/40">
                  <td className="py-3 px-4">
                    <p className="font-title text-title-sm text-light-on-surface">{u.name}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{u.email}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-light-on-surface">{u.school}</p>
                    <p className="text-light-on-surface-variant">{u.subject}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 rounded-full bg-light-primary-container/60 px-2.5 py-0.5 font-label text-label-sm text-light-primary capitalize">
                      {u.role === 'admin' || u.role === 'teacher_admin' ? (
                        <ShieldCheck className="h-3.5 w-3.5" />
                      ) : (
                        <GraduationCap className="h-3.5 w-3.5" />
                      )}
                      <span>{u.role.replace('_', ' ')}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <select
                      aria-label={`Change role for ${u.name}`}
                      value={u.role}
                      onChange={(e) => handleUserRoleChange(u, e.target.value as UserRole)}
                      className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                    >
                      <option value="teacher">Teacher</option>
                      <option value="teacher_admin">Teacher Admin (Q&amp;A)</option>
                      <option value="student">Student</option>
                      <option value="admin">Super Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
};
