import React, { useEffect, useMemo, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import { SafeImage } from '../../components/ui/SafeImage';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { services } from '../../services';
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
  const [newSubject, setNewSubject] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('teacher');

  useEffect(() => {
    services.teachers.getAll().then((list) => {
      setUsers(list);
      setLoading(false);
    });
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
    const updated = await services.teachers.toggleStatus(userItem.id);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    showToast(
      `${updated.name} is now ${updated.status === 'active' ? 'Active' : 'Blocked'}.`,
      updated.status === 'active' ? 'success' : 'info'
    );
  };

  const handleAddEducator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    const created = await services.teachers.addUser({
      name: newName.trim(),
      email: newEmail.trim(),
      role: newRole,
      school: newSchool.trim() || 'Lincoln High School',
      subject: newSubject.trim() || 'STEM Educator',
    });
    setUsers((prev) => [created, ...prev]);
    setAddOpen(false);
    setNewName('');
    setNewEmail('');
    setNewSchool('');
    setNewSubject('');
    showToast(`Added ${created.name} to directory.`);
  };

  if (loading) {
    return (
      <AdminLayout>
        <LoadingState />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search teachers or admins by name or school..."
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Teacher Directory</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Manage enrolled teachers, verify educator accounts, and monitor Online, Offline &amp; Live
            access.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `All (${users.length})` },
              { id: 'teacher', label: `Teachers (${users.filter((u) => u.role === 'teacher').length})` },
              { id: 'student', label: `Students (${users.filter((u) => u.role === 'student').length})` },
              { id: 'admin', label: `Admins (${users.filter((u) => u.role === 'admin').length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id)}
              className={`rounded px-3.5 py-2 font-label text-label-lg transition-colors ${
                roleFilter === tab.id
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-2 rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800 ml-1"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Educator</span>
          </button>
        </div>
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
                  Training Access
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              <span className="font-label text-label-md text-light-on-surface">Subject / Title</span>
              <input
                type="text"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="Biology Teacher"
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Account Role</span>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as UserRole)}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md"
            >
              <option value="teacher">Teacher (Educator)</option>
              <option value="student">Student (Sanskrit / Degree)</option>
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
    </AdminLayout>
  );
};
