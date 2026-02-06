import React, { useEffect, useState } from 'react';
import { BookOpen, Trophy } from 'lucide-react';
import { clsx } from 'clsx';
import { gradesService } from '@/services/gradesService';
import { enrollmentsService } from '@/services/enrollmentsService';
import { studentsService } from '@/services/studentsService';
import { coursesService } from '@/services/coursesService';
import { useAuthStore } from '@/store/authStore';
import { Course, Evaluation, Grade } from '@/types';
import toast from 'react-hot-toast';

export const StudentGradesView: React.FC = () => {
  const { userData } = useAuthStore();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState<string | null>(null);

  useEffect(() => {
    loadStudentData();
  }, [userData]);

  useEffect(() => {
    if (selectedCourseId && studentId) {
      loadGrades();
    }
  }, [selectedCourseId, studentId]);

  const loadStudentData = async () => {
    if (!userData?.uid) return;
    try {
      setLoading(true);
      const student = await studentsService.getByUserId(userData.uid);
      if (student) {
        setStudentId(student.id);
        const enrollments = await enrollmentsService.getByStudent(student.id);
        const allCourses = await coursesService.getAll();
        const myCourses = allCourses.filter(c => enrollments.some(e => e.courseId === c.id));
        setCourses(myCourses);
        if (myCourses.length > 0) {
          setSelectedCourseId(myCourses[0].id);
        }
      }
    } catch (error) {
      console.error('Error loading student data:', error);
      toast.error('Error al cargar datos del estudiante');
    } finally {
      setLoading(false);
    }
  };

  const loadGrades = async () => {
    if (!selectedCourseId || !studentId) return;
    try {
      setLoading(true);
      const [courseEvaluations, myGrades] = await Promise.all([
        gradesService.getEvaluationsByCourse(selectedCourseId),
        gradesService.getGradesByStudent(studentId)
      ]);
      
      // Filter grades for this course (getGradesByStudent returns all)
      const filteredGrades = myGrades.filter(g => g.courseId === selectedCourseId);
      
      setEvaluations(courseEvaluations);
      setGrades(filteredGrades);
    } catch (error) {
      console.error('Error loading grades:', error);
      toast.error('Error al cargar notas');
    } finally {
      setLoading(false);
    }
  };

  const getGradeScore = (evaluationId: string) => {
    return grades.find(g => g.evaluationId === evaluationId)?.score;
  };

  const calculateAverage = () => {
    if (evaluations.length === 0) return 0;
    
    let totalScore = 0;
    let totalWeight = 0;

    evaluations.forEach(ev => {
      const score = getGradeScore(ev.id);
      if (score !== undefined) {
        totalScore += score * ev.weight;
        totalWeight += ev.weight;
      }
    });

    return totalWeight > 0 ? (totalScore / totalWeight).toFixed(2) : '0.00';
  };

  if (loading && !studentId) {
    return <div className="p-8 text-center text-slate-500">Cargando información...</div>;
  }

  if (!studentId) {
    return <div className="p-8 text-center text-slate-500">No se encontró perfil de estudiante.</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 font-display">Mis Notas</h1>
        <p className="text-slate-500">Consulta tus calificaciones y promedios</p>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <label className="block text-sm font-medium text-slate-700 mb-1">Curso</label>
        <select 
          className="w-full sm:w-1/3 px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
        >
          {courses.map(course => (
            <option key={course.id} value={course.id}>
              {course.name} - {course.grade} {course.section}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Grades List */}
        <div className="md:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {evaluations.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <BookOpen size={48} className="mx-auto mb-4 opacity-50" />
              <p>No hay evaluaciones registradas para este curso.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                    <th className="px-6 py-4">Evaluación</th>
                    <th className="px-6 py-4">Tipo</th>
                    <th className="px-6 py-4">Peso</th>
                    <th className="px-6 py-4 text-right">Nota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {evaluations.map((evaluation) => {
                    const score = getGradeScore(evaluation.id);
                    return (
                      <tr key={evaluation.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 font-medium text-slate-800">
                          {evaluation.title}
                        </td>
                        <td className="px-6 py-4 text-slate-500 capitalize">
                          {evaluation.type === 'homework' ? 'Tarea' : 
                           evaluation.type === 'practice' ? 'Práctica' : 'Examen'}
                        </td>
                        <td className="px-6 py-4 text-slate-500">
                          {evaluation.weight}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {score !== undefined ? (
                            <span className={clsx(
                              "font-bold",
                              score >= 11 ? "text-blue-600" : "text-red-500"
                            )}>
                              {score} / {evaluation.maxScore}
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Average Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center mb-4">
            <Trophy size={32} />
          </div>
          <h3 className="text-lg font-semibold text-slate-800 mb-1">Promedio General</h3>
          <p className="text-sm text-slate-500 mb-4">Calculado en base a pesos</p>
          <div className="text-4xl font-bold text-slate-900">
            {calculateAverage()}
          </div>
        </div>
      </div>
    </div>
  );
};
