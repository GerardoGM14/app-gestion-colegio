import React from 'react';
import { useAuthStore } from '../store/authStore';
import { AdminDashboard } from '../components/dashboard/AdminDashboard';
import { TeacherDashboard } from '../components/dashboard/TeacherDashboard';
import { StudentDashboard } from '../components/dashboard/StudentDashboard';

export const Dashboard: React.FC = () => {
  const { userData } = useAuthStore();

  if (!userData) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500">Bienvenido, {userData.displayName}</p>
        </div>
        <div className="text-sm text-gray-500 bg-white px-4 py-2 rounded-lg border border-gray-200">
          {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {userData.role === 'admin' && <AdminDashboard />}
      {userData.role === 'teacher' && <TeacherDashboard />}
      {(userData.role === 'student' || userData.role === 'parent') && <StudentDashboard />}
    </div>
  );
};
