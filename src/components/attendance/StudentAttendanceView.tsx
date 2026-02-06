import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';
import { clsx } from 'clsx';
import { attendanceService } from '@/services/attendanceService';
import { enrollmentsService } from '@/services/enrollmentsService';
import { studentsService } from '@/services/studentsService';
import { coursesService } from '@/services/coursesService';
import { useAuthStore } from '@/store/authStore';
import { Course, Attendance, AttendanceRecord } from '@/types';
import toast from 'react-hot-toast';

export const StudentAttendanceView: React.FC = () => {
  const { userData } = useAuthStore();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [attendanceList, setAttendanceList] = useState<{date: Date, status: AttendanceRecord['status']}[]>([]);
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState<string | null>(null);

  useEffect(() => {
    loadStudentData();
  }, [userData]);

  useEffect(() => {
    if (selectedCourseId && studentId) {
      loadAttendance();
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
        // Fetch course details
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

  const loadAttendance = async () => {
    if (!selectedCourseId || !studentId) return;
    try {
      setLoading(true);
      const courseAttendance = await attendanceService.getByCourse(selectedCourseId);
      
      const myRecords = courseAttendance.map(a => {
        const record = a.records.find(r => r.studentId === studentId);
        if (!record) return null;
        return {
          date: a.date.toDate(),
          status: record.status
        };
      }).filter(Boolean) as {date: Date, status: AttendanceRecord['status']}[];

      // Sort by date desc
      myRecords.sort((a, b) => b.date.getTime() - a.date.getTime());
      
      setAttendanceList(myRecords);
    } catch (error) {
      console.error('Error loading attendance:', error);
      toast.error('Error al cargar asistencia');
    } finally {
      setLoading(false);
    }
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
        <h1 className="text-2xl font-bold text-slate-800 font-display">Mi Asistencia</h1>
        <p className="text-slate-500">Consulta tu historial de asistencia</p>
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

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {attendanceList.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Calendar size={48} className="mx-auto mb-4 opacity-50" />
            <p>No hay registros de asistencia para este curso.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                  <th className="px-6 py-4">Fecha</th>
                  <th className="px-6 py-4">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {attendanceList.map((record, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-slate-700">
                      {record.date.toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={clsx(
                        "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2",
                        record.status === 'present' && "bg-emerald-100 text-emerald-700",
                        record.status === 'late' && "bg-amber-100 text-amber-700",
                        record.status === 'absent' && "bg-red-100 text-red-700"
                      )}>
                        {record.status === 'present' && <CheckCircle size={14} />}
                        {record.status === 'late' && <Clock size={14} />}
                        {record.status === 'absent' && <XCircle size={14} />}
                        {record.status === 'present' ? 'Presente' : record.status === 'late' ? 'Tardanza' : 'Ausente'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
