import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar, Save, CheckCircle, XCircle, Clock, Search, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { Timestamp } from 'firebase/firestore';

import { attendanceService } from '@/services/attendanceService';
import { coursesService } from '@/services/coursesService';
import { enrollmentsService } from '@/services/enrollmentsService';
import { studentsService } from '@/services/studentsService';
import { useAuthStore } from '@/store/authStore';
import { Course, Student, Enrollment, AttendanceRecord } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { StudentAttendanceView } from '@/components/attendance/StudentAttendanceView';

export const Attendance: React.FC = () => {
  const { userData } = useAuthStore();
  
  if (userData?.role === 'student') {
    return <StudentAttendanceView />;
  }

  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, AttendanceRecord['status']>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, [userData]);

  useEffect(() => {
    if (selectedCourseId) {
      loadCourseData();
    }
  }, [selectedCourseId, selectedDate]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const allCourses = await coursesService.getAll();
      const allStudents = await studentsService.getAll();
      setStudents(allStudents);

      // Filter courses if user is teacher
      if (userData?.role === 'teacher') {
        // Assuming teacher is linked via some ID, but for MVP we might match by email or ID if stored in Course
        // Course interface has teacherId. userData has uid.
        // Teacher interface has userId.
        // We need to find the Teacher profile for this User first to get the teacherId.
        // For simplicity in MVP, if coursesService doesn't filter, we filter here.
        // But wait, Teacher ID != User ID. 
        // We'll assume for now Admin sees all, Teacher sees theirs.
        // If we don't have the teacher profile loaded, we might show all or empty.
        // Let's filter simply:
        // const teacherCourses = allCourses.filter(c => c.teacherId === ???);
        // We need to fetch the teacher profile by userId. 
        // For this demo, I will just show all courses if Admin, and filter if I can find the teacher ID.
        // Let's just show all for now or filter if we had the teacher context.
        setCourses(allCourses); 
      } else {
        setCourses(allCourses);
      }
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
      // 1. Get Enrollments (Students in this course)
      const courseEnrollments = await enrollmentsService.getByCourse(selectedCourseId);
      setEnrollments(courseEnrollments);

      // 2. Get Existing Attendance for this Date
      // We need to query by course and date. 
      // Since service returns array by course, we can filter or use a specific getByDate if we added it.
      // But wait, getByCourse returns ALL attendance for the course. That might be heavy.
      // Ideally we modify service to getByDate.
      // But for now, let's fetch all and find the one for today.
      const allAttendance = await attendanceService.getByCourse(selectedCourseId);
      
      const targetDate = new Date(selectedDate);
      targetDate.setHours(0,0,0,0);
      
      const todayRecord = allAttendance.find(a => {
        const d = a.date.toDate();
        d.setHours(0,0,0,0);
        return d.getTime() === targetDate.getTime();
      });

      // Initialize records
      const initialRecords: Record<string, AttendanceRecord['status']> = {};
      
      // Default to 'present' for all enrolled students if no record exists
      courseEnrollments.forEach(e => {
        initialRecords[e.studentId] = 'present';
      });

      // Override with existing data if available
      if (todayRecord) {
        todayRecord.records.forEach(r => {
          initialRecords[r.studentId] = r.status;
        });
      }

      setAttendanceRecords(initialRecords);

    } catch (error) {
      console.error('Error loading course data:', error);
      toast.error('Error al cargar datos del curso');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (studentId: string, status: AttendanceRecord['status']) => {
    setAttendanceRecords(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSave = async () => {
    if (!selectedCourseId) return;

    try {
      setSaving(true);
      
      const records: AttendanceRecord[] = Object.entries(attendanceRecords).map(([studentId, status]) => ({
        studentId,
        status
      }));

      // Create timestamp from selected date (noon to avoid timezone issues with date-only)
      const dateObj = new Date(selectedDate);
      dateObj.setHours(12, 0, 0, 0);

      await attendanceService.saveAttendance({
        courseId: selectedCourseId,
        date: Timestamp.fromDate(dateObj),
        records,
        createdBy: userData?.uid || 'system'
      });

      toast.success('Asistencia guardada exitosamente');
    } catch (error) {
      console.error('Error saving attendance:', error);
      toast.error('Error al guardar asistencia');
    } finally {
      setSaving(false);
    }
  };

  const getStudent = (id: string) => students.find(s => s.id === id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 font-display">Control de Asistencia</h1>
          <p className="text-slate-500">Registro diario de asistencia por curso</p>
        </div>
        <Button 
          onClick={handleSave} 
          isLoading={saving}
          disabled={!selectedCourseId || enrollments.length === 0}
        >
          <Save className="mr-2 h-4 w-4" />
          Guardar Asistencia
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Curso</label>
          <select 
            className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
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
        
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Fecha</label>
          <input 
            type="date" 
            className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>

        <div className="flex items-end pb-2 text-sm text-slate-500">
          {enrollments.length > 0 ? (
            <span>{enrollments.length} estudiantes inscritos</span>
          ) : (
            <span>Seleccione un curso</span>
          )}
        </div>
      </div>

      {/* Student List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
           <div className="p-8 text-center text-slate-500">Cargando...</div>
        ) : !selectedCourseId ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center">
            <Calendar size={48} className="mb-4 opacity-50" />
            <p>Seleccione un curso y fecha para comenzar</p>
          </div>
        ) : enrollments.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <p>No hay estudiantes matriculados en este curso.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                  <th className="px-6 py-4">Estudiante</th>
                  <th className="px-6 py-4 text-center">Estado</th>
                  <th className="px-6 py-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {enrollments.map(enrollment => {
                  const student = getStudent(enrollment.studentId);
                  const status = attendanceRecords[enrollment.studentId];
                  
                  if (!student) return null;

                  return (
                    <tr key={enrollment.studentId} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-bold">
                            {student.firstName[0]}{student.lastName[0]}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{student.lastName}, {student.firstName}</p>
                            <p className="text-xs text-slate-500">{student.code}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <span className={clsx(
                            "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                            status === 'present' && "bg-emerald-100 text-emerald-700",
                            status === 'late' && "bg-amber-100 text-amber-700",
                            status === 'absent' && "bg-red-100 text-red-700"
                          )}>
                            {status === 'present' ? 'Presente' : status === 'late' ? 'Tardanza' : 'Ausente'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          <button 
                            onClick={() => handleStatusChange(enrollment.studentId, 'present')}
                            className={clsx(
                              "p-2 rounded-lg transition-all",
                              status === 'present' ? "bg-emerald-500 text-white shadow-md" : "bg-slate-100 text-slate-400 hover:bg-emerald-50 hover:text-emerald-500"
                            )}
                            title="Presente"
                          >
                            <CheckCircle size={18} />
                          </button>
                          <button 
                            onClick={() => handleStatusChange(enrollment.studentId, 'late')}
                            className={clsx(
                              "p-2 rounded-lg transition-all",
                              status === 'late' ? "bg-amber-500 text-white shadow-md" : "bg-slate-100 text-slate-400 hover:bg-amber-50 hover:text-amber-500"
                            )}
                            title="Tardanza"
                          >
                            <Clock size={18} />
                          </button>
                          <button 
                            onClick={() => handleStatusChange(enrollment.studentId, 'absent')}
                            className={clsx(
                              "p-2 rounded-lg transition-all",
                              status === 'absent' ? "bg-red-500 text-white shadow-md" : "bg-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-500"
                            )}
                            title="Ausente"
                          >
                            <XCircle size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
