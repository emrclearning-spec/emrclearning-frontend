import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Mail, Search, UserPlus } from 'lucide-react';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import { SafeImage } from '../../components/ui/SafeImage';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { services } from '../../services';
import { httpClient } from '../../services/api/httpClient';
import { BackendUserProfile, mapBackendUser } from '../../services/api/userMapper';
import { User, UserRole } from '../../types';

export const AdminTeachersPage: React.FC = () => {
  useDocumentTitle('Teacher Directory — EMRC Learning Hub Admin');
  const { showToast } = useToast();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newSchool, setNewSchool] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('teacher');
  const [createdCredentials, setCreatedCredentials] = useState<{
    name: string;
    email: string;
    role: UserRole;
    password: string;
    emailSent: boolean;
  } | null>(null);
  const [copiedPwd, setCopiedPwd] = useState(false);

  const hasFetched = useRef(false);

  const fetchTeachers = () =>
    httpClient
      .get<BackendUserProfile[]>('/admin/teachers')
      .then((res) => {
        const normalized = res.data.map(mapBackendUser);
        setUsers(normalized.filter((u) => u.role !== 'student'));
      })
      .catch(async () => {
        const allUsers = await services.teachers.getAll();
        setUsers(allUsers.filter((u) => u.role !== 'student'));
      })
      .finally(() => {
        setLoading(false);
      });

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    fetchTeachers();
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const roleOk = roleFilter === 'all' || u.role === roleFilter;
      const qOk =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.school.toLowerCase().includes(q) ||
        u.subject.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return roleOk && qOk;
    });
  }, [users, roleFilter, searchQuery]);

  const handleToggleStatus = async (userItem: User) => {
    const isCurrentlyActive = userItem.status.toLowerCase() === 'active';
    const nextStatus = isCurrentlyActive ? 'blocked' : 'active';
    const nextStatusParam = isCurrentlyActive ? 'Blocked' : 'Active';

    try {
      await httpClient.patch(`/admin/teachers/${userItem.id}/status?status=${nextStatusParam}`);
      const updated: User = { ...userItem, status: nextStatus };
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast(
        `${updated.name} is now ${nextStatusParam}.`,
        nextStatus === 'active' ? 'success' : 'info'
      );
    } catch {
      showToast(`Unable to update status for ${userItem.name}.`, 'error');
    }
  };

  const handleAddEducator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    try {
      const result = await services.teachers.createUserWithCredentials({
        name: newName.trim(),
        email: newEmail.trim().toLowerCase(),
        school: newSchool.trim() || 'Osmania University, Hyderabad',
        subject: newRole === 'admin' ? 'Platform Administrator' : 'Higher Education Faculty',
        role: newRole,
        generatePassword: true,
        sendCredentialsEmail: true,
      });
      setAddOpen(false);
      setNewName('');
      setNewEmail('');
      setNewSchool('');
      await fetchTeachers();
      setCopiedPwd(false);
      setCreatedCredentials({
        name: result.user.name,
        email: result.user.email,
        role: result.user.role,
        password: result.generatedPassword || '',
        emailSent: result.emailSent,
      });
      showToast(
        result.emailSent
          ? `Added ${result.user.name} and emailed credentials to ${result.user.email}.`
          : `Added ${result.user.name} with generated password.`
      );
    } catch {
      showToast('Unable to create account.', 'error');
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <LoadingState />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="animate-fade-in-up">
        <h1 className="font-headline text-headline-lg text-light-on-surface">Teacher Directory</h1>
      </div>

      <div className="animate-fade-in-up flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex items-center flex-1 max-w-sm min-w-[220px]">
            <Search className="h-4 w-4 text-light-outline absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search teachers or admins by name or school..."
              className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `All (${users.length})` },
                { id: 'teacher', label: `Teachers (${users.filter((u) => u.role === 'teacher').length})` },
                { id: 'admin', label: `Admins (${users.filter((u) => u.role === 'admin').length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRoleFilter(tab.id)}
                className={`rounded-full px-4 py-1.5 font-label text-label-md transition-colors ${
                  roleFilter === tab.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 transition-colors"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add Educator</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching educators"
          description="Try clearing your search filter or switching tabs."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-light-surface-container bg-light-surface-container-lowest shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-light-surface-container bg-light-surface-container-low">
              <tr>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Educator
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Role
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Training Target
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Status
                </th>
                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-light-on-surface-variant">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-surface-container-low">
              {filtered.map((u) => {
                const isActive = u.status === 'active';
                return (
                  <tr key={u.id} className="hover:bg-light-surface-container-low/60 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {u.avatar ? (
                          <SafeImage
                            src={u.avatar}
                            fallbackType="avatar"
                            alt={u.name}
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        ) : (
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-light-primary-container font-label text-label-md text-light-on-primary-container">
                            {u.initials}
                          </span>
                        )}
                        <div>
                          <p className="font-label text-label-lg text-light-on-surface">{u.name}</p>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {u.school} · {u.subject}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-label text-label-md ${
                          u.role === 'admin'
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-primary-container text-light-on-primary-container'
                        }`}
                      >
                        {u.role === 'admin' ? 'Training Admin' : 'Teacher'}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-body text-body-sm tabular-nums text-light-on-surface-variant">
                      {u.role === 'admin'
                        ? 'Full Catalog & Pricing Control'
                        : 'Online + Offline · PD Target ' + u.pdHoursTarget + 'h'}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-label text-label-md ${
                          isActive
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-light-error-container text-light-on-error-container'
                        }`}
                      >
                        {isActive ? 'Active' : 'Blocked'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(u)}
                        className="rounded border border-light-outline-variant px-3 py-1.5 font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                      >
                        {isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Educator to Directory"
        subtitle="Create a new Teacher or Admin account."
      >
        <form onSubmit={handleAddEducator} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Full Name</span>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Maya Patel"
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Email Address</span>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="maya.patel@school.edu"
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">School</span>
            <input
              type="text"
              value={newSchool}
              onChange={(e) => setNewSchool(e.target.value)}
              placeholder="Oakridge High"
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Account Role</span>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as UserRole)}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md"
            >
              <option value="teacher">Teacher (Educator)</option>
              <option value="teacher_admin">Teacher Admin (Q&amp;A Mentor)</option>
              <option value="admin">Admin</option>
            </select>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded border border-light-outline-variant px-4 py-2 font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
            >
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(createdCredentials)}
        onClose={() => setCreatedCredentials(null)}
        title="Account Created & Credentials"
      >
        {createdCredentials && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 rounded bg-light-surface-container-low px-3 py-2 text-body-sm text-light-on-surface">
              <Mail className="h-4 w-4 text-light-primary shrink-0" />
              <span>
                {createdCredentials.emailSent
                  ? `Login credentials were emailed to ${createdCredentials.email}.`
                  : 'SMTP/Zoho is not configured yet—copy and share these credentials securely.'}
              </span>
            </div>

            <div className="rounded border border-light-outline-variant bg-light-surface p-3 flex flex-col gap-2 text-body-sm">
              <div>
                <span className="font-label text-light-on-surface-variant">Name: </span>
                <span className="font-medium text-light-on-surface">{createdCredentials.name}</span>
              </div>
              <div>
                <span className="font-label text-light-on-surface-variant">Email: </span>
                <span className="font-medium text-light-on-surface">{createdCredentials.email}</span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <div>
                  <span className="font-label text-light-on-surface-variant">Generated Password: </span>
                  <code className="rounded bg-light-surface-container px-2 py-0.5 font-mono text-label-md text-light-primary">
                    {createdCredentials.password}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(createdCredentials.password);
                    setCopiedPwd(true);
                    showToast('Password copied to clipboard.');
                  }}
                  className="inline-flex items-center gap-1 rounded border border-light-primary px-2.5 py-1 font-label text-label-sm text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors"
                >
                  {copiedPwd ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedPwd ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCreatedCredentials(null)}
                className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
};
