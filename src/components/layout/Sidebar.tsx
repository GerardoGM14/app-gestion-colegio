import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  BookOpen, 
  CalendarCheck, 
  ClipboardList, 
  UserCircle,
  LogOut,
  X
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { auth } from '../../lib/firebase';
import { getRoleName } from '../../utils/roles';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { userData, setUser } = useAuthStore();
  const role = userData?.role;

  const handleLogout = async () => {
    await auth.signOut();
    setUser(null);
  };

  const links = [
    { to: '/app/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'teacher', 'student', 'parent'] },
    { to: '/app/students', icon: Users, label: 'Estudiantes', roles: ['admin'] },
    { to: '/app/teachers', icon: GraduationCap, label: 'Docentes', roles: ['admin'] },
    { to: '/app/courses', icon: BookOpen, label: 'Cursos', roles: ['admin', 'teacher'] },
    { to: '/app/enrollments', icon: ClipboardList, label: 'Matrículas', roles: ['admin'] },
    { to: '/app/attendance', icon: CalendarCheck, label: 'Asistencia', roles: ['admin', 'teacher'] },
    { to: '/app/grades', icon: ClipboardList, label: 'Notas', roles: ['admin', 'teacher'] },
    { to: '/app/my/attendance', icon: CalendarCheck, label: 'Mi Asistencia', roles: ['student', 'parent'] },
    { to: '/app/my/grades', icon: ClipboardList, label: 'Mis Notas', roles: ['student', 'parent'] },
    { to: '/app/profile', icon: UserCircle, label: 'Perfil', roles: ['admin', 'teacher', 'student', 'parent'] },
  ];

  const filteredLinks = links.filter(link => role && link.roles.includes(role));

  return (
    <>
      {/* Mobile overlay */}
      <div 
        className={cn(
          "fixed inset-0 z-40 bg-gray-900/50 transition-opacity lg:hidden",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed top-0 left-0 z-50 h-screen w-64 bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between px-6 border-b border-gray-100">
          <h1 className="text-xl font-bold text-primary-700">EduSystem</h1>
          <button onClick={onClose} className="lg:hidden p-1 text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col h-[calc(100vh-4rem)] justify-between py-4">
          <nav className="space-y-1 px-3">
            {filteredLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => window.innerWidth < 1024 && onClose()}
                className={({ isActive }) =>
                  cn(
                    "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors group",
                    isActive
                      ? "bg-primary-50 text-primary-700"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  )
                }
              >
                <link.icon 
                  size={20} 
                  className={cn("mr-3 flex-shrink-0", 
                    // isActive ? "text-primary-600" : "text-gray-400 group-hover:text-gray-500"
                  )} 
                />
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="px-3 border-t border-gray-100 pt-4">
            <div className="px-3 py-2 mb-2">
              <p className="text-sm font-medium text-gray-900">{userData?.displayName}</p>
              <p className="text-xs text-gray-500">{getRoleName(userData?.role)}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center px-3 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <LogOut size={20} className="mr-3" />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
