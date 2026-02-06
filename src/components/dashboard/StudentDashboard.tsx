import React, { useEffect, useState } from 'react';
import { Trophy, Calendar, Book } from 'lucide-react';
import { AmColumnChart } from '../charts/AmColumnChart';
import { useAuthStore } from '../../store/authStore';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({ average: 0, attendance: 0, courses: 0 });
  const [gradesData, setGradesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // 1. Get Student Profile
        const studentsRef = collection(db, 'students');
        const qStudent = query(studentsRef, where('userId', '==', user.uid));
        const studentSnap = await getDocs(qStudent);
        
        if (studentSnap.empty) {
             setLoading(false);
             return;
        }
        
        const studentId = studentSnap.docs[0].id;

        // 2. Get Enrollments (Courses)
        const enrollmentsRef = collection(db, 'enrollments');
        const qEnrollments = query(enrollmentsRef, where('studentId', '==', studentId));
        const enrollmentsSnap = await getDocs(qEnrollments);
        const courseIds = enrollmentsSnap.docs.map(d => d.data().courseId);
        
        // 3. Get Course Details for names
        const coursesMap = new Map();
        if (courseIds.length > 0) {
            const coursesSnap = await getDocs(collection(db, 'courses'));
            coursesSnap.forEach(d => {
                if (courseIds.includes(d.id)) {
                    coursesMap.set(d.id, d.data().name);
                }
            });
        }

        // 4. Get Grades
        const gradesRef = collection(db, 'grades');
        const qGrades = query(gradesRef, where('studentId', '==', studentId));
        const gradesSnap = await getDocs(qGrades);
        
        // Calculate Average per Course
        const courseGrades: Record<string, { total: number, count: number }> = {};
        
        gradesSnap.forEach(d => {
            const data = d.data();
            const courseId = data.courseId;
            if (!courseGrades[courseId]) courseGrades[courseId] = { total: 0, count: 0 };
            courseGrades[courseId].total += data.score;
            courseGrades[courseId].count += 1;
        });

        const chartData = Object.keys(courseGrades).map(courseId => ({
            course: coursesMap.get(courseId) || 'Curso',
            grade: parseFloat((courseGrades[courseId].total / courseGrades[courseId].count).toFixed(1))
        }));

        // Total Average
        const totalSum = Object.values(courseGrades).reduce((acc, curr) => acc + curr.total, 0);
        const totalCount = Object.values(courseGrades).reduce((acc, curr) => acc + curr.count, 0);
        const average = totalCount > 0 ? (totalSum / totalCount).toFixed(1) : '0';

        // 5. Get Attendance
        const attendanceRef = collection(db, 'attendance');
        let presentCount = 0;
        let totalAttendance = 0;

        if (courseIds.length > 0) {
            // Chunk courseIds into groups of 10 for 'in' query
            const chunks = [];
            for (let i = 0; i < courseIds.length; i += 10) {
                chunks.push(courseIds.slice(i, i + 10));
            }

            for (const chunk of chunks) {
                const qAtt = query(attendanceRef, where('courseId', 'in', chunk));
                const attSnap = await getDocs(qAtt);
                
                attSnap.forEach(d => {
                    const records = d.data().records as any[];
                    const record = records.find(r => r.studentId === studentId);
                    if (record) {
                        totalAttendance++;
                        if (record.status === 'present') presentCount++;
                    }
                });
            }
        }

        const attendancePct = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 100;

        setStats({
            average: Number(average),
            attendance: attendancePct,
            courses: courseIds.length
        });
        setGradesData(chartData);
      } catch (error) {
        console.error("Error fetching student data:", error);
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
            <div className="p-3 bg-yellow-100 rounded-lg text-yellow-600">
              <Trophy size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Promedio General</p>
              <h3 className="text-2xl font-bold">{stats.average}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
              <Calendar size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Asistencia</p>
              <h3 className="text-2xl font-bold">{stats.attendance}%</h3>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg text-purple-600">
              <Book size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Cursos</p>
              <h3 className="text-2xl font-bold">{stats.courses}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 col-span-1 lg:col-span-2">
          <AmColumnChart 
            title="Mis Calificaciones" 
            data={gradesData} 
            categoryField="course" 
            valueField="grade" 
          />
        </div>
      </div>
    </div>
  );
};
