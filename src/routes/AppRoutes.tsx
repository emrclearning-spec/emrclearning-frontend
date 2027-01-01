import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AdminAnnouncementsPage } from '../pages/admin/AdminAnnouncementsPage';
import { AdminCouponsPage } from '../pages/admin/AdminCouponsPage';
import { AdminCategoriesPage } from '../pages/admin/AdminCategoriesPage';
import { AdminCoursesPage } from '../pages/admin/AdminCoursesPage';
import { AdminCourseWizardPage } from '../pages/admin/AdminCourseWizardPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminLiveSessionsPage } from '../pages/admin/AdminLiveSessionsPage';
import { AdminPaymentsPage } from '../pages/admin/AdminPaymentsPage';
import { AdminReportsPage } from '../pages/admin/AdminReportsPage';
import { AdminRolesPage } from '../pages/admin/AdminRolesPage';
import { AdminStudentsPage } from '../pages/admin/AdminStudentsPage';
import { AdminTeachersPage } from '../pages/admin/AdminTeachersPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { CourseDetailsPage } from '../pages/public/CourseDetailsPage';
import { LandingPage } from '../pages/public/LandingPage';
import { NotFoundPage } from '../pages/public/NotFoundPage';
import { StudentLandingPage } from '../pages/public/StudentLandingPage';
import { TeacherLandingPage } from '../pages/public/TeacherLandingPage';
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage';
import { StudentSubjectsPage } from '../pages/student/StudentSubjectsPage';
import { CourseLearningPlayerPage } from '../pages/teacher/CourseLearningPlayerPage';
import { LiveSessionsPage } from '../pages/teacher/LiveSessionsPage';
import { MyCoursesPage } from '../pages/teacher/MyCoursesPage';
import { OfflineLearningPage } from '../pages/teacher/OfflineLearningPage';
import { TeacherCatalogPage } from '../pages/teacher/TeacherCatalogPage';
import { TeacherDashboardPage } from '../pages/teacher/TeacherDashboardPage';
import { TeacherProfilePage } from '../pages/teacher/TeacherProfilePage';
import { TeacherAdminQaPage } from '../pages/teacherAdmin/TeacherAdminQaPage';
import { UserRole } from '../types';

const ProtectedRoute: React.FC<{ allowedRole: UserRole; children: React.ReactNode }> = ({
  allowedRole,
  children,
}) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to={`/login?role=${allowedRole}&redirect=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  }

  if (user.role !== allowedRole) {
    return (
      <Navigate
        to={
          user.role === 'admin'
            ? '/admin/dashboard'
            : user.role === 'teacher_admin'
            ? '/teacher-admin/qa'
            : user.role === 'student'
            ? '/student/dashboard'
            : '/teacher/dashboard'
        }
        replace
      />
    );
  }

  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Storefront & Auth */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/for-teachers" element={<TeacherLandingPage />} />
      <Route path="/for-students" element={<StudentLandingPage />} />
      <Route path="/courses/:id" element={<CourseDetailsPage />} />
      <Route path="/preview/:id" element={<CourseLearningPlayerPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/teacher/login" element={<LoginPage defaultRole="teacher" />} />
      <Route path="/student/login" element={<LoginPage defaultRole="student" />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Teacher Portal (Role: teacher) */}
      <Route
        path="/teacher"
        element={<Navigate to="/teacher/dashboard" replace />}
      />
      <Route
        path="/teacher/dashboard"
        element={
          <ProtectedRoute allowedRole="teacher">
            <TeacherDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/courses"
        element={
          <ProtectedRoute allowedRole="teacher">
            <MyCoursesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/catalog"
        element={
          <ProtectedRoute allowedRole="teacher">
            <TeacherCatalogPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/courses/:id"
        element={
          <ProtectedRoute allowedRole="teacher">
            <CourseDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/learn/:id"
        element={
          <ProtectedRoute allowedRole="teacher">
            <CourseLearningPlayerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/offline"
        element={
          <ProtectedRoute allowedRole="teacher">
            <OfflineLearningPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/live-sessions"
        element={
          <ProtectedRoute allowedRole="teacher">
            <LiveSessionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/profile"
        element={
          <ProtectedRoute allowedRole="teacher">
            <TeacherProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Student Portal (Role: student) */}
      <Route path="/student" element={<StudentLandingPage />} />
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRole="student">
            <StudentDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/subjects"
        element={
          <ProtectedRoute allowedRole="student">
            <StudentSubjectsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/courses"
        element={
          <ProtectedRoute allowedRole="student">
            <MyCoursesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/courses/:id"
        element={
          <ProtectedRoute allowedRole="student">
            <CourseDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/learn/:id"
        element={
          <ProtectedRoute allowedRole="student">
            <CourseLearningPlayerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/offline"
        element={
          <ProtectedRoute allowedRole="student">
            <OfflineLearningPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/live-sessions"
        element={
          <ProtectedRoute allowedRole="student">
            <LiveSessionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/profile"
        element={
          <ProtectedRoute allowedRole="student">
            <TeacherProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Admin Portal (Role: admin) */}
      <Route
        path="/admin"
        element={<Navigate to="/admin/dashboard" replace />}
      />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/courses"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminCoursesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/courses/new"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminCourseWizardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/courses/:id/edit"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminCourseWizardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminCategoriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/teachers"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminTeachersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/students"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminStudentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/payments"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminPaymentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/live-sessions"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminLiveSessionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/announcements"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminAnnouncementsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/coupons"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminCouponsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/qa"
        element={
          <ProtectedRoute allowedRole="admin">
            <TeacherAdminQaPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/roles"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminRolesPage />
          </ProtectedRoute>
        }
      />

      {/* Teacher Admin Q&A Portal (Role: teacher_admin) */}
      <Route
        path="/teacher-admin/qa"
        element={
          <ProtectedRoute allowedRole="teacher_admin">
            <TeacherAdminQaPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
