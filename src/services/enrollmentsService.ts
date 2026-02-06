import { 
  collection, 
  doc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  Timestamp,
  serverTimestamp,
  orderBy
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Enrollment } from '@/types';

const COLLECTION_NAME = 'enrollments';

export const enrollmentsService = {
  // Obtener todas las matrículas
  getAll: async (): Promise<Enrollment[]> => {
    try {
      const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Enrollment));
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      throw error;
    }
  },

  // Obtener matrículas por curso
  getByCourse: async (courseId: string): Promise<Enrollment[]> => {
    try {
      const q = query(
        collection(db, COLLECTION_NAME), 
        where('courseId', '==', courseId),
        where('status', '==', 'active')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Enrollment));
    } catch (error) {
      console.error('Error fetching enrollments by course:', error);
      throw error;
    }
  },

  // Obtener matrículas por estudiante
  getByStudent: async (studentId: string): Promise<Enrollment[]> => {
    try {
      const q = query(
        collection(db, COLLECTION_NAME), 
        where('studentId', '==', studentId),
        orderBy('year', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Enrollment));
    } catch (error) {
      console.error('Error fetching enrollments by student:', error);
      throw error;
    }
  },

  // Crear una nueva matrícula
  create: async (data: Omit<Enrollment, 'id' | 'createdAt' | 'enrollmentDate'>): Promise<string> => {
    try {
      // Verificar si ya existe matrícula activa para este alumno en este curso
      const q = query(
        collection(db, COLLECTION_NAME),
        where('studentId', '==', data.studentId),
        where('courseId', '==', data.courseId),
        where('status', '==', 'active')
      );
      const existing = await getDocs(q);
      if (!existing.empty) {
        throw new Error('El estudiante ya está matriculado en este curso.');
      }

      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        ...data,
        enrollmentDate: serverTimestamp(),
        createdAt: serverTimestamp()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating enrollment:', error);
      throw error;
    }
  },

  // Actualizar estado de matrícula
  updateStatus: async (id: string, status: Enrollment['status']): Promise<void> => {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await updateDoc(docRef, {
        status,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating enrollment status:', error);
      throw error;
    }
  },

  // Eliminar matrícula (físicamente, solo admin)
  delete: async (id: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (error) {
      console.error('Error deleting enrollment:', error);
      throw error;
    }
  }
};
