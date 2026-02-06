import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Trash2, Calendar, User, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { enrollmentsService } from '@/services/enrollmentsService';
import { studentsService } from '@/services/studentsService';
import { coursesService } from '@/services/coursesService';
import { Enrollment, Student, Course } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { clsx } from 'clsx';

const enrollmentSchema = z.object({
  studentId: z.string().min(1, 'Debe seleccionar un estudiante'),
  courseId: z.string().min(1, 'Debe seleccionar un curso'),
  year: z.number().min(2020, 'Año inválido'),
  status: z.enum(['active', 'inactive', 'completed']),
});

type EnrollmentFormData = z.infer<typeof enrollmentSchema>;

export const Enrollments: React.FC = () => {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<EnrollmentFormData>({
    resolver: zodResolver(enrollmentSchema),
    defaultValues: {
      year: new Date().getFullYear(),
      status: 'active'
    }
  });

  const selectedCourseId = watch('courseId');

  useEffect(() => {
    loadData();
  }, []);

  // Auto-fill year/section based on selected course (optional logic, keeping simple for now)
  useEffect(() => {
    if (selectedCourseId) {
      const course = courses.find(c => c.id === selectedCourseId);
      if (course) {
        setValue('year', course.year);
      }
    }
  }, [selectedCourseId, courses, setValue]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [enrollmentsData, studentsData, coursesData] = await Promise.all([
        enrollmentsService.getAll(),
        studentsService.getAll(),
        coursesService.getAll()
      ]);
      setEnrollments(enrollmentsData);
      setStudents(studentsData);
      setCourses(coursesData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: EnrollmentFormData) => {
    try {
      setSubmitting(true);
      const selectedCourse = courses.find(c => c.id === data.courseId);
      
      await enrollmentsService.create({
        ...data,
        section: selectedCourse?.section || 'A', // Fallback or derived from course
      });
      
      toast.success('Matrícula creada exitosamente');
      setIsModalOpen(false);
      reset();
      loadData();
    } catch (error: any) {
      console.error('Error creating enrollment:', error);
      toast.error(error.message || 'Error al crear matrícula');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Está seguro de eliminar esta matrícula?')) return;
    
    try {
      await enrollmentsService.delete(id);
      toast.success('Matrícula eliminada');
      loadData();
    } catch (error) {
      console.error('Error deleting enrollment:', error);
      toast.error('Error al eliminar matrícula');
    }
  };

  const getStudentName = (id: string) => {
    const student = students.find(s => s.id === id);
    return student ? `${student.firstName} ${student.lastName}` : 'Estudiante desconocido';
  };

  const getCourseName = (id: string) => {
    const course = courses.find(c => c.id === id);
    return course ? `${course.name} (${course.grade} - ${course.section})` : 'Curso desconocido';
  };

  const filteredEnrollments = enrollments.filter(enrollment => {
    const studentName = getStudentName(enrollment.studentId).toLowerCase();
    const courseName = getCourseName(enrollment.courseId).toLowerCase();
    const search = searchTerm.toLowerCase();
    return studentName.includes(search) || courseName.includes(search);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 font-display">Matrículas</h1>
          <p className="text-slate-500">Gestión de asignación de estudiantes a cursos</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Matrícula
        </Button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar por estudiante o curso..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                <th className="px-6 py-4">Estudiante</th>
                <th className="px-6 py-4">Curso</th>
                <th className="px-6 py-4">Año / Sección</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    Cargando matrículas...
                  </td>
                </tr>
              ) : filteredEnrollments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    No se encontraron matrículas.
                  </td>
                </tr>
              ) : (
                filteredEnrollments.map((enrollment) => (
                  <tr key={enrollment.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                          <User size={16} />
                        </div>
                        <span className="font-medium text-slate-900">
                          {getStudentName(enrollment.studentId)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {getCourseName(enrollment.courseId)}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {enrollment.year} - {enrollment.section}
                    </td>
                    <td className="px-6 py-4">
                      <span className={clsx(
                        "px-2.5 py-1 rounded-full text-xs font-medium border",
                        enrollment.status === 'active' && "bg-emerald-50 text-emerald-700 border-emerald-100",
                        enrollment.status === 'inactive' && "bg-slate-100 text-slate-600 border-slate-200",
                        enrollment.status === 'completed' && "bg-blue-50 text-blue-700 border-blue-100"
                      )}>
                        {enrollment.status === 'active' ? 'Activo' : 
                         enrollment.status === 'inactive' ? 'Inactivo' : 'Completado'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDelete(enrollment.id)}
                        className="text-slate-400 hover:text-red-500 transition-colors p-1"
                        title="Eliminar matrícula"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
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
        title="Nueva Matrícula"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Estudiante
            </label>
            <select
              {...register('studentId')}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
            >
              <option value="">Seleccione un estudiante</option>
              {students.filter(s => s.status === 'active').map(student => (
                <option key={student.id} value={student.id}>
                  {student.firstName} {student.lastName} ({student.code})
                </option>
              ))}
            </select>
            {errors.studentId && (
              <p className="text-red-500 text-xs mt-1">{errors.studentId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Curso
            </label>
            <select
              {...register('courseId')}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
            >
              <option value="">Seleccione un curso</option>
              {courses.filter(c => c.status === 'active').map(course => (
                <option key={course.id} value={course.id}>
                  {course.name} - {course.grade} {course.section} ({course.year})
                </option>
              ))}
            </select>
            {errors.courseId && (
              <p className="text-red-500 text-xs mt-1">{errors.courseId.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Año Académico"
              type="number"
              {...register('year', { valueAsNumber: true })}
              error={errors.year?.message}
            />
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Estado
              </label>
              <select
                {...register('status')}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              >
                <option value="active">Activo</option>
                <option value="inactive">Inactivo</option>
                <option value="completed">Completado</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              isLoading={submitting}
            >
              Guardar Matrícula
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
