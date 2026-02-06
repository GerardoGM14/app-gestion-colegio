import { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';

export interface UserData {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: 'active' | 'inactive';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Student {
  id: string;
  userId: string;
  code: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Timestamp;
  address: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  status: 'active' | 'inactive' | 'graduated';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Teacher {
  id: string;
  userId: string;
  code: string;
  firstName: string;
  lastName: string;
  specialty: string;
  hireDate: Timestamp;
  licenseNumber: string;
  status: 'active' | 'inactive';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  grade: string;
  section: string;
  year: number;
  maxCapacity: number;
  teacherId?: string;
  status: 'active' | 'inactive';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  year: number;
  section: string;
  status: 'active' | 'inactive' | 'completed';
  enrollmentDate: Timestamp;
  createdAt: Timestamp;
}

export interface AttendanceRecord {
  studentId: string;
  status: 'present' | 'late' | 'absent';
  note?: string;
}

export interface Attendance {
  id: string;
  courseId: string;
  date: Timestamp;
  records: AttendanceRecord[];
  createdBy: string;
  createdAt: Timestamp;
}

export interface Evaluation {
  id: string;
  courseId: string;
  title: string;
  type: 'homework' | 'practice' | 'exam';
  maxScore: number;
  weight: number;
  date: Timestamp;
  status: 'active' | 'inactive';
  createdAt: Timestamp;
}

export interface Grade {
  id: string;
  courseId: string;
  studentId: string;
  evaluationId: string;
  score: number;
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
