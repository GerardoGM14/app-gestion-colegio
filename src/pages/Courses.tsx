import React, { useEffect, useState } from 'react';
import { coursesService } from '@/services/coursesService';
import { Course } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Modal } from '@/components/ui/Modal';
import { CourseForm } from '@/components/courses/CourseForm';
import { useAuthStore } from '@/store/authStore';

export const Courses: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const { userData } = useAuthStore();

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const data = await coursesService.getAll();
      setCourses(data);
    } catch (error) {
      console.error(error);
      toast.error('Error al cargar cursos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este curso?')) return;
    try {
      await coursesService.delete(id);
      toast.success('Curso eliminado');
      fetchCourses();
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  const filteredCourses = courses.filter(course => 
    course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isAdmin = userData?.role === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Cursos</h1>
        {isAdmin && (
          <Button onClick={() => { setSelectedCourse(null); setIsModalOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Curso
          </Button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input 
              placeholder="Buscar por nombre o código..." 
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-3">Código</th>
                <th className="px-6 py-3">Nombre</th>
                <th className="px-6 py-3">Grado</th>
                <th className="px-6 py-3">Sección</th>
                <th className="px-6 py-3">Año</th>
                {isAdmin && <th className="px-6 py-3 text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center">Cargando...</td>
                </tr>
              ) : filteredCourses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">No se encontraron cursos</td>
                </tr>
              ) : (
                filteredCourses.map((course) => (
                  <tr key={course.id} className="bg-white border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{course.code}</td>
                    <td className="px-6 py-4">{course.name}</td>
                    <td className="px-6 py-4">{course.grade}</td>
                    <td className="px-6 py-4">{course.section}</td>
                    <td className="px-6 py-4">{course.year}</td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-right space-x-2">
                        <button 
                          className="text-gray-400 hover:text-primary-600 transition-colors"
                          onClick={() => {
                            setSelectedCourse(course);
                            setIsModalOpen(true);
                          }}
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          className="text-gray-400 hover:text-red-600 transition-colors"
                          onClick={() => handleDelete(course.id)}
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedCourse ? 'Editar Curso' : 'Nuevo Curso'}
      >
        <CourseForm
          initialData={selectedCourse}
          onSuccess={() => {
            setIsModalOpen(false);
            fetchCourses();
          }}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};
