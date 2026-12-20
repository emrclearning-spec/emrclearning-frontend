import React from 'react';
import { useAuth } from '../context/AuthContext';
import { StudentLayout } from './StudentLayout';
import { TeacherLayout } from './TeacherLayout';

interface PortalLayoutProps {
  children: React.ReactNode;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  searchPlaceholder?: string;
}

/**
 * Selects StudentLayout or TeacherLayout dynamically based on the signed-in role.
 */
export const PortalLayout: React.FC<PortalLayoutProps> = (props) => {
  const { user } = useAuth();
  if (user?.role === 'student') {
    return <StudentLayout {...props} />;
  }
  return <TeacherLayout {...props} />;
};
