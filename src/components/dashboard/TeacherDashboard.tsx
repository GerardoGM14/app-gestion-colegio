import React, { useEffect, useState } from 'react';
import { BookOpen, CalendarCheck, Clock } from 'lucide-react';
import { AmColumnChart } from '../charts/AmColumnChart';
import { AmPieChart } from '../charts/AmPieChart';
import { useAuthStore } from '../../store/authStore';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export const TeacherDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({ courses: 0, pending: 0, attendance: 0 });
  const [coursePerformance, setCoursePerformance] = useState<any[]>([]);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // 1. Get Teacher Profile
        const teachersRef = collection(db, 'teachers');
        const qTeacher = query(teachersRef, where('userId', '==', user.uid));
        const teacherSnap = await getDocs(qTeacher);
        
        if (teacherSnap.empty) {
             setLoading(false);
             return;
        }
        
        const teacherId = teacherSnap.docs[0].id;

        // 2. Get Courses
        const coursesRef = collection(db, 'courses');
        const qCourses = query(coursesRef, where('teacherId', '==', teacherId));
        const coursesSnap = await getDocs(qCourses);
        const courses = coursesSnap.docs.map(d => ({ id: d.id, ...d.data() as any }));
        
        if (courses.length === 0) {
            setLoading(false);
            setStats(prev => ({ ...prev, courses: 0 }));
            return;
        }

        const courseIds = courses.map(c => c.id);

        // 3. Get Performance (Grades) per course
        const gradesRef = collection(db, 'grades');
        const chunks = [];
        for (let i = 0; i < courseIds.length; i += 10) {
            chunks.push(courseIds.slice(i, i + 10));
        }

        const courseGradesMap: Record<string, { total: number, count: number }> = {};

        for (const chunk of chunks) {
            const qGrades = query(gradesRef, where('courseId', 'in', chunk));
            const gradesSnap = await getDocs(qGrades);
            
            gradesSnap.forEach(d => {
                const data = d.data();
                if (!courseGradesMap[data.courseId]) courseGradesMap[data.courseId] = { total: 0, count: 0 };
                courseGradesMap[data.courseId].total += data.score;
                courseGradesMap[data.courseId].count += 1;
            });
        }

        const coursePerfData = courses.map(c => ({
            course: c.name,
            score: courseGradesMap[c.id] ? parseFloat((courseGradesMap[c.id].total / courseGradesMap[c.id].count).toFixed(1)) : 0
        }));

        // 4. Get Attendance
        const attendanceRef = collection(db, 'attendance');
        let presentCount = 0;
        let lateCount = 0;
        let absentCount = 0;
        let totalAtt = 0;

        for (const chunk of chunks) {
            const qAtt = query(attendanceRef, where('courseId', 'in', chunk));
            const attSnap = await getDocs(qAtt);
            
            attSnap.forEach(d => {
                const records = d.data().records as any[];
                records.forEach(r => {
                    totalAtt++;
                    if (r.status === 'present') presentCount++;
                    else if (r.status === 'late') lateCount++;
                    else if (r.status === 'absent') absentCount++;
                });
            });
        }
        
        const overallAttPct = totalAtt > 0 ? Math.round(((presentCount + lateCount) / totalAtt) * 100) : 100;

        setStats({
            courses: courses.length,
            pending: 2, // Mocked
            attendance: overallAttPct
        });

        setCoursePerformance(coursePerfData);
        setAttendanceData([
            { status: 'Presente', count: presentCount },
            { status: 'Tarde', count: lateCount },
            { status: 'Falta', count: absentCount }
        ]);

      } catch (error) {
        console.error("Error fetching teacher data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) return <div className="p-6">Cargando datos...</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
              <BookOpen size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Cursos Asignados</p>
              <h3 className="text-2xl font-bold">{stats.courses}</h3>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-100 rounded-lg text-orange-600">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Pendientes Hoy</p>
              <h3 className="text-2xl font-bold">{stats.pending}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg text-green-600">
              <CalendarCheck size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Asistencia Registrada</p>
              <h3 className="text-2xl font-bold">{stats.attendance}%</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <AmColumnChart 
            title="Rendimiento Promedio por Curso" 
            data={coursePerformance} 
            categoryField="course" 
            valueField="score" 
          />
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <AmPieChart 
            title="Resumen de Asistencia" 
            data={attendanceData} 
            categoryField="status" 
            valueField="count" 
          />
        </div>
      </div>
    </div>
  );
};
