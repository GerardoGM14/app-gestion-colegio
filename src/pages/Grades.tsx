import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Save, BookOpen, User, Calendar, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { gradesService } from '@/services/gradesService';
import { coursesService } from '@/services/coursesService';
import { enrollmentsService } from '@/services/enrollmentsService';
import { studentsService } from '@/services/studentsService';
import { useAuthStore } from '@/store/authStore';
import { Course, Student, Enrollment, Evaluation, Grade } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { clsx } from 'clsx';
import { StudentGradesView } from '@/components/grades/StudentGradesView';

const evaluationSchema = z.object({
  title: z.string().min(1, 'El título es requerido'),
  type: z.enum(['homework', 'practice', 'exam']),
  maxScore: z.number().min(1, 'El puntaje máximo debe ser mayor a 0'),
  weight: z.number().min(0, 'El peso debe ser positivo').default(1),
  date: z.string() // We'll convert to Timestamp later
});

type EvaluationFormData = z.infer<typeof evaluationSchema>;

export const Grades: React.FC = () => {
  const { userData } = useAuthStore();
  
  if (userData?.role === 'student') {
    return <StudentGradesView />;
  }

  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<EvaluationFormData>({
    resolver: zodResolver(evaluationSchema) as any,
    defaultValues: {
      title: '',
      type: 'homework',
      maxScore: 20,
      weight: 1,
      date: new Date().toISOString().split('T')[0]
    }
  });

  useEffect(() => {
    loadInitialData();
  }, [userData]);

  useEffect(() => {
    if (selectedCourseId) {
      loadCourseData();
    }
  }, [selectedCourseId]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const allCourses = await coursesService.getAll();
      const allStudents = await studentsService.getAll();
      setStudents(allStudents);
      setCourses(allCourses);
    } catch (error) {
      console.error('Error loading initial data:', error);
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const loadCourseData = async () => {
    try {
      setLoading(true);
      const [courseEnrollments, courseEvaluations, courseGrades] = await Promise.all([
        enrollmentsService.getByCourse(selectedCourseId),
        gradesService.getEvaluationsByCourse(selectedCourseId),
        gradesService.getGradesByCourse(selectedCourseId)
      ]);
      
      setEnrollments(courseEnrollments);
      setEvaluations(courseEvaluations);
      setGrades(courseGrades);
    } catch (error) {
      console.error('Error loading course data:', error);
      toast.error('Error al cargar datos del curso');
    } finally {
      setLoading(false);
    }
  };

  const onSubmitEvaluation = async (data: EvaluationFormData) => {
    try {
      setSubmitting(true);
      
      const dateObj = new Date(data.date);
      dateObj.setHours(12, 0, 0, 0);

      await gradesService.createEvaluation({
        ...data,
        courseId: selectedCourseId,
        date: Timestamp.fromDate(dateObj),
        status: 'active'
      });

      toast.success('Evaluación creada');
      setIsModalOpen(false);
      reset();
      loadCourseData(); // Reload to show new column
    } catch (error) {
      console.error('Error creating evaluation:', error);
      toast.error('Error al crear evaluación');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGradeChange = async (studentId: string, evaluationId: string, value: string) => {
    // Only save on blur or enter? Ideally. 
    // Here we will just optimistically update local state or just fire and forget?
    // Let's implement a "blur" handler in the input component usually, but here inline.
  };

  const handleGradeBlur = async (studentId: string, evaluationId: string, value: string) => {
    if (value === '') return;
    const score = parseFloat(value);
    if (isNaN(score)) return;

    // Find evaluation to check max score
    const evaluation = evaluations.find(e => e.id === evaluationId);
    if (evaluation && score > evaluation.maxScore) {
      toast.error(`La nota máxima es ${evaluation.maxScore}`);
      return;
    }

    try {
      await gradesService.saveGrade({
        courseId: selectedCourseId,
        studentId,
        evaluationId,
        score,
        createdBy: userData?.uid || 'system'
      });
      
      // Update local state without reload
      setGrades(prev => {
        const existing = prev.findIndex(g => g.studentId === studentId && g.evaluationId === evaluationId);
        if (existing >= 0) {
          const newGrades = [...prev];
          newGrades[existing] = { ...newGrades[existing], score };
          return newGrades;
        } else {
          // We need a proper Grade object, but for UI display simplistic update is enough?
          // Actually reload is safer but slower. Let's rely on reload for now or optimistic.
          return [...prev, { 
            id: 'temp', 
            courseId: selectedCourseId, 
            studentId, 
            evaluationId, 
            score, 
            createdBy: 'me', 
            createdAt: Timestamp.now(), 
            updatedAt: Timestamp.now() 
          }];
        }
      });
      
      toast.success('Nota guardada', { id: 'grade-save', duration: 1000 });
    } catch (error) {
      console.error('Error saving grade:', error);
      toast.error('Error al guardar nota');
    }
  };

  const getStudent = (id: string) => students.find(s => s.id === id);

  const getGrade = (studentId: string, evaluationId: string) => {
    return grades.find(g => g.studentId === studentId && g.evaluationId === evaluationId)?.score ?? '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 font-display">Registro de Notas</h1>
          <p className="text-slate-500">Gestión de evaluaciones y calificaciones</p>
        </div>
        <Button 
          onClick={() => setIsModalOpen(true)} 
          disabled={!selectedCourseId}
        >
          <Plus className="mr-2 h-4 w-4" />
          Nueva Evaluación
        </Button>
      </div>

      {/* Course Filter */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <label className="block text-sm font-medium text-slate-700 mb-1">Curso</label>
        <select 
          className="w-full sm:w-1/3 px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
        >
          <option value="">Seleccione un curso</option>
          {courses.map(course => (
            <option key={course.id} value={course.id}>
              {course.name} - {course.grade} {course.section}
            </option>
          ))}
        </select>
      </div>

      {/* Grades Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
           <div className="p-8 text-center text-slate-500">Cargando...</div>
        ) : !selectedCourseId ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center">
            <BookOpen size={48} className="mb-4 opacity-50" />
            <p>Seleccione un curso para gestionar notas</p>
          </div>
        ) : enrollments.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <p>No hay estudiantes matriculados en este curso.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                  <th className="px-6 py-4 sticky left-0 bg-slate-50 z-10 w-64">Estudiante</th>
                  {evaluations.map(evaluation => (
                    <th key={evaluation.id} className="px-4 py-4 text-center min-w-[120px]">
                      <div className="flex flex-col items-center">
                        <span className="font-bold text-slate-700">{evaluation.title}</span>
                        <span className="text-[10px] text-slate-400 font-normal">
                          Max: {evaluation.maxScore} | {evaluation.type}
                        </span>
                      </div>
                    </th>
                  ))}
                  {evaluations.length === 0 && (
                    <th className="px-6 py-4 text-center text-slate-400 font-normal italic">
                      No hay evaluaciones creadas
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {enrollments.map(enrollment => {
                  const student = getStudent(enrollment.studentId);
                  if (!student) return null;

                  return (
                    <tr key={enrollment.studentId} className="hover:bg-slate-50">
                      <td className="px-6 py-4 sticky left-0 bg-white z-10 border-r border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-bold">
                            {student.firstName[0]}{student.lastName[0]}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 truncate w-40" title={`${student.lastName}, ${student.firstName}`}>
                              {student.lastName}, {student.firstName}
                            </p>
                          </div>
                        </div>
                      </td>
                      {evaluations.map(evaluation => (
                        <td key={evaluation.id} className="px-4 py-4 text-center">
                          <input
                            type="number"
                            className="w-16 px-2 py-1 text-center border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            placeholder="-"
                            defaultValue={getGrade(enrollment.studentId, evaluation.id)}
                            onBlur={(e) => handleGradeBlur(enrollment.studentId, evaluation.id, e.target.value)}
                            min={0}
                            max={evaluation.maxScore}
                          />
                        </td>
                      ))}
                      {evaluations.length === 0 && (
                        <td className="px-6 py-4"></td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Nueva Evaluación"
      >
        <form onSubmit={handleSubmit(onSubmitEvaluation)} className="space-y-4">
          <Input
            label="Título de la evaluación"
            placeholder="Ej. Examen Parcial"
            {...register('title')}
            error={errors.title?.message}
          />
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tipo
            </label>
            <select
              {...register('type')}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
            >
              <option value="homework">Tarea</option>
              <option value="practice">Práctica</option>
              <option value="exam">Examen</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Nota Máxima"
              type="number"
              {...register('maxScore', { valueAsNumber: true })}
              error={errors.maxScore?.message}
            />
            <Input
              label="Peso"
              type="number"
              {...register('weight', { valueAsNumber: true })}
              error={errors.weight?.message}
            />
          </div>

          <Input
            label="Fecha"
            type="date"
            {...register('date')}
            error={errors.date?.message}
          />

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
              Crear Evaluación
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
