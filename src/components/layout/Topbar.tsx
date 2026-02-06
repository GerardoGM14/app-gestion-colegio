import React from 'react';
import { Menu, Search, Bell } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { getAvatarUrl } from '@/utils/avatar';

interface TopbarProps {
  onMenuClick: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onMenuClick }) => {
  const { userData } = useAuthStore();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-gray-200 bg-white px-4 lg:px-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
        >
          <Menu size={24} />
        </button>
        
        <div className="hidden md:flex items-center rounded-lg bg-gray-100 px-3 py-1.5 w-64">
          <Search size={18} className="text-gray-400 mr-2" />
          <input 
            type="text" 
            placeholder="Buscar..." 
            className="bg-transparent border-none text-sm focus:outline-none w-full text-gray-700 placeholder:text-gray-400"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-full relative">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 border border-white"></span>
        </button>
        
        <img 
          src={getAvatarUrl(userData?.uid || 'user')} 
          alt={userData?.displayName || 'Usuario'} 
          className="h-8 w-8 rounded-full bg-primary-100 border border-gray-200"
        />
      </div>
    </header>
  );
};
