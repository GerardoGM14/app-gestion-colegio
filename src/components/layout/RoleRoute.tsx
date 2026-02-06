import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@/types';

interface RoleRouteProps {
  children: React.ReactNode;
  roles: UserRole[];
}

export const RoleRoute: React.FC<RoleRouteProps> = ({ children, roles }) => {
  const { userData } = useAuthStore();

  if (!userData) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(userData.role)) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return <>{children}</>;
};
