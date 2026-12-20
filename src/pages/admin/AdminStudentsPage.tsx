import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Download,
  Eye,
  GraduationCap,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import { SafeImage } from '../../components/ui/SafeImage';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { services } from '../../services';
import { Course, Enrollment, User } from '../../types';
import { downloadCsv } from '../../utils/format';

export const AdminStudentsPage: React.FC = () => {
  useDocumentTitle('Student Directory — EMRC Learning Hub Admin');
  const { showToast } = useToast();

  const [students, setStudents] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollmentsByStudent, setEnrollmentsByStudent] = useState<Record<string, Enrollment[]>>({});
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'blocked'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [addOpen, setAddOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newSchool, setNewSchool] = useState('');
  const [newSubject, setNewSubject] = useState('');

  useEffect(() => {
    Promise.all([services.teachers.getAll(), services.courses.getAll()]).then(
      async ([allUsers, allCourses]) => {
        const studentList = allUsers.filter((u) => u.role === 'student');
        const enrollmentEntries = await Promise.all(
          studentList.map(async (s) => [s.id, await services.enrollments.getByTeacher(s.id)] as const)
        );
        setStudents(studentList);
        setCourses(allCourses);
        setEnrollmentsByStudent(Object.fromEntries(enrollmentEntries));
        setLoading(false);
      }
    );
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const statusOk = statusFilter === 'all' || s.status === statusFilter;
      const qOk =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.school.toLowerCase().includes(q) ||
        s.subject.toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [students, statusFilter, searchQuery]);

  const totalEnrollments = useMemo(
    () => Object.values(enrollmentsByStudent).reduce((sum, list) => sum + list.length, 0),
    [enrollmentsByStudent]
  );

  const totalCompleted = useMemo(
    () =>
      Object.values(enrollmentsByStudent).reduce(
        (sum, list) => sum + list.filter((e) => e.progressPercent === 100).length,
        0
      ),
    [enrollmentsByStudent]
  );

  const handleToggleStatus = async (student: User) => {
    const updated = await services.teachers.toggleStatus(student.id);
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    if (selectedStudent?.id === updated.id) {
      setSelectedStudent(updated);
    }
    showToast(
      `${updated.name} is now ${updated.status === 'active' ? 'Active' : 'Blocked'}.`,
      updated.status === 'active' ? 'success' : 'info'
    );
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    const created = await services.teachers.addUser({
      name: newName.trim(),
      email: newEmail.trim(),
      role: 'student',
      school: newSchool.trim() || 'Osmania University, Hyderabad',
      subject: newSubject.trim() || 'OU Degree Sanskrit & IKS',
    });
    setStudents((prev) => [created, ...prev]);
    setEnrollmentsByStudent((prev) => ({ ...prev, [created.id]: [] }));
    setAddOpen(false);
    setNewName('');
    setNewEmail('');
    setNewSchool('');
    setNewSubject('');
    showToast(`Added student ${created.name} to directory.`);
  };

  const handleExportCsv = () => {
    downloadCsv(
      'emrc-learning-hub-students.csv',
      ['Name', 'Email', 'College / Institution', 'Subject Track', 'Status', 'Joined', 'Enrolled Courses'],
      filtered.map((s) => [
        s.name,
        s.email,
        s.school,
        s.subject,
        s.status,
        s.joinedAt,
        String((enrollmentsByStudent[s.id] || []).length),
      ])
    );
    showToast(`Exported ${filtered.length} student records to CSV.`);
  };

  if (loading) {
    return (
      <AdminLayout>
        <LoadingState label="Loading student directory..." />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search students by name, email, college, or subject..."
    >
      {/* Header & Actions */}
      <div className="animate-fade-in-up flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Student Directory</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Monitor university student accounts, subject enrollments, lesson progress, and access status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-label text-label-lg text-light-on-surface hover:border-light-primary transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-2 rounded bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 transition-colors"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="animate-fade-in-up animate-delay-100 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest p-4 shadow-sm flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-light-primary-container text-light-primary shrink-0">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <p className="font-headline text-headline-md tabular-nums text-light-on-surface">
              {students.length}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Total Students</p>
          </div>
        </div>
        <div className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest p-4 shadow-sm flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-success-container text-success shrink-0">
            <UserCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="font-headline text-headline-md tabular-nums text-light-on-surface">
              {students.filter((s) => s.status === 'active').length}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Active Accounts</p>
          </div>
        </div>
        <div className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest p-4 shadow-sm flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-light-tertiary-container text-light-tertiary shrink-0">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <p className="font-headline text-headline-md tabular-nums text-light-on-surface">
              {totalEnrollments}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Course Enrollments</p>
          </div>
        </div>
        <div className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest p-4 shadow-sm flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-light-secondary-container text-light-secondary shrink-0">
            <Award className="h-5 w-5" />
          </span>
          <div>
            <p className="font-headline text-headline-md tabular-nums text-light-on-surface">
              {totalCompleted}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Certificates Earned</p>
          </div>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `All Students (${students.length})` },
            { id: 'active', label: `Active (${students.filter((s) => s.status === 'active').length})` },
            { id: 'blocked', label: `Blocked (${students.filter((s) => s.status === 'blocked').length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`rounded-full px-4 py-1.5 font-label text-label-md transition-colors ${
              statusFilter === tab.id
                ? 'bg-light-primary text-light-on-primary'
                : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Directory List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching students"
          description="Try clearing your search or switching the status filter."
          action={
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="animate-fade-in-up animate-delay-200 overflow-x-auto rounded-md border border-light-surface-container bg-light-surface-container-lowest shadow-sm">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="border-b border-light-surface-container bg-light-surface-container-low/60 font-label text-label-md text-light-on-surface-variant">
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">College &amp; Subject Track</th>
                <th className="py-3.5 px-4">Enrollments</th>
                <th className="py-3.5 px-4">Avg. Progress</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-surface-container-low font-body text-body-md">
              {filtered.map((student) => {
                const enr = enrollmentsByStudent[student.id] || [];
                const avgProgress =
                  enr.length > 0
                    ? Math.round(enr.reduce((s, e) => s + e.progressPercent, 0) / enr.length)
                    : 0;

                return (
                  <tr
                    key={student.id}
                    className="hover:bg-light-surface-container-low/40 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {student.avatar ? (
                          <SafeImage
                            src={student.avatar}
                            fallbackType="avatar"
                            alt={student.name}
                            className="h-10 w-10 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-light-tertiary-container font-label text-label-md text-light-on-tertiary-container shrink-0">
                            {student.initials}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="font-title text-title-sm text-light-on-surface">{student.name}</p>
                          <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                            {student.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-body text-body-sm text-light-on-surface">{student.school}</p>
                      <p className="font-label text-label-sm text-light-tertiary mt-0.5">
                        {student.subject}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-mono-md tabular-nums text-light-on-surface">
                      {enr.length} {enr.length === 1 ? 'course' : 'courses'}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5 w-32">
                        <div className="flex-1 h-2 rounded-full bg-light-surface-container">
                          <div
                            className={`h-2 rounded-full transition-all ${
                              avgProgress === 100 ? 'bg-success' : 'bg-light-primary'
                            }`}
                            style={{ width: `${avgProgress}%` }}
                          />
                        </div>
                        <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                          {avgProgress}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                          student.status === 'active'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-light-error-container text-light-error'
                        }`}
                      >
                        {student.status === 'active' ? 'Active' : 'Blocked'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(student)}
                          className="inline-flex items-center gap-1 rounded border border-light-outline-variant px-2.5 py-1.5 font-label text-label-md text-light-on-surface hover:border-light-primary transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Details</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(student)}
                          className={`rounded px-2.5 py-1.5 font-label text-label-md transition-colors ${
                            student.status === 'active'
                              ? 'border border-light-outline-variant text-light-error hover:bg-light-error-container'
                              : 'bg-light-primary text-light-on-primary hover:bg-primary-800'
                          }`}
                        >
                          {student.status === 'active' ? 'Block' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Student Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Student Account"
        subtitle="Enroll a new university student into the EMRC Learning Hub directory."
      >
        <form onSubmit={handleAddStudent} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Full Name *</span>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Ananya Deshmukh"
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">University Email *</span>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="ananya.d@osmania.ac.in"
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">College / Institution</span>
            <input
              type="text"
              value={newSchool}
              onChange={(e) => setNewSchool(e.target.value)}
              placeholder="University College of Arts, OU Hyderabad"
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Subject Track</span>
            <input
              type="text"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              placeholder="OU Degree Sem-I Sanskrit & IKS"
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded border border-light-outline-variant px-4 py-2 font-label text-label-lg text-light-on-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-light-primary px-5 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
            >
              Add Student
            </button>
          </div>
        </form>
      </Modal>

      {/* Student Details Modal */}
      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.name || 'Student Profile'}
        subtitle={selectedStudent?.email}
        maxWidthClass="max-w-xl"
      >
        {selectedStudent && (
          <div className="flex flex-col gap-5">
            <div className="flex items-start gap-4 rounded-md border border-light-surface-container bg-light-surface p-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-light-tertiary-container text-light-tertiary shrink-0">
                <GraduationCap className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-title text-title-md text-light-on-surface">{selectedStudent.school}</p>
                <p className="font-body text-body-sm text-light-tertiary mt-0.5">
                  {selectedStudent.subject}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-2">
                  {selectedStudent.bio}
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-title text-title-md text-light-on-surface mb-3">
                Enrolled Courses ({(enrollmentsByStudent[selectedStudent.id] || []).length})
              </h3>
              {(enrollmentsByStudent[selectedStudent.id] || []).length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant rounded border border-dashed border-light-outline-variant p-4">
                  This student has not enrolled in any courses yet.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {(enrollmentsByStudent[selectedStudent.id] || []).map((enr) => {
                    const course = courses.find((c) => c.id === enr.courseId);
                    return (
                      <div
                        key={enr.id}
                        className="rounded border border-light-surface-container bg-light-surface-container-lowest p-3.5 flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-title text-title-sm text-light-on-surface">
                            {course?.title || enr.courseId}
                          </p>
                          <span className="rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-sm text-light-on-primary-container capitalize shrink-0">
                            {enr.format}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-2 rounded-full bg-light-surface-container">
                            <div
                              className={`h-2 rounded-full ${
                                enr.progressPercent === 100 ? 'bg-success' : 'bg-light-primary'
                              }`}
                              style={{ width: `${enr.progressPercent}%` }}
                            />
                          </div>
                          <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                            {enr.progressPercent}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
};
