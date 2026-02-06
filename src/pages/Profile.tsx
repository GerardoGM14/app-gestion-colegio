import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { User, Mail, Shield, Calendar } from 'lucide-react';
import { getAvatarUrl } from '@/utils/avatar';
import { getRoleName } from '@/utils/roles';

export const Profile: React.FC = () => {
  const { userData } = useAuthStore();

  if (!userData) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Mi Perfil</h1>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="h-32 bg-primary-600"></div>
        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-12 mb-6">
            <div className="h-24 w-24 rounded-full bg-white p-1 shadow-md">
              <img 
                src={getAvatarUrl(userData.uid)} 
                alt={userData.displayName || 'Perfil'} 
                className="h-full w-full rounded-full bg-gray-200 object-cover"
              />
            </div>
            <div className="mb-1">
              <span className={`px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700`}>
                {getRoleName(userData.role)}
              </span>
            </div>
          </div>
          
          <div className="space-y-1 mb-8">
            <h2 className="text-2xl font-bold text-gray-900">{userData.displayName}</h2>
            <p className="text-gray-500">{userData.email}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-100 pt-8">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-gray-100 rounded-lg text-gray-600">
                <Mail size={20} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Email</p>
                <p className="text-sm text-gray-500">{userData.email}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="p-2 bg-gray-100 rounded-lg text-gray-600">
                <Shield size={20} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Rol</p>
                <p className="text-sm text-gray-500">{getRoleName(userData.role)}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-gray-100 rounded-lg text-gray-600">
                <User size={20} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">UID</p>
                <p className="text-sm text-gray-500 font-mono">{userData.uid}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-gray-100 rounded-lg text-gray-600">
                <Calendar size={20} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Estado</p>
                <p className="text-sm text-gray-500 capitalize">{userData.status}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
