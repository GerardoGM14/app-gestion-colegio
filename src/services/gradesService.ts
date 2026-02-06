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
import { Evaluation, Grade } from '@/types';

const EVALUATIONS_COLLECTION = 'evaluations';
const GRADES_COLLECTION = 'grades';

export const gradesService = {
  // --- Evaluations ---

  getEvaluationsByCourse: async (courseId: string): Promise<Evaluation[]> => {
    try {
      const q = query(
        collection(db, EVALUATIONS_COLLECTION),
        where('courseId', '==', courseId),
        where('status', '==', 'active')
        // orderBy('date', 'asc') // Removing orderBy to avoid index requirement
      );
      const querySnapshot = await getDocs(q);
      const evaluations = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Evaluation));
      
      // Sort in memory
      return evaluations.sort((a, b) => {
        const dateA = a.date instanceof Timestamp ? a.date.toDate().getTime() : new Date(a.date).getTime();
        const dateB = b.date instanceof Timestamp ? b.date.toDate().getTime() : new Date(b.date).getTime();
        return dateA - dateB;
      });
    } catch (error) {
      console.error('Error fetching evaluations:', error);
      throw error;
    }
  },

  createEvaluation: async (data: Omit<Evaluation, 'id' | 'createdAt'>): Promise<string> => {
    try {
      const docRef = await addDoc(collection(db, EVALUATIONS_COLLECTION), {
        ...data,
        createdAt: serverTimestamp()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating evaluation:', error);
      throw error;
    }
  },

  deleteEvaluation: async (id: string): Promise<void> => {
    try {
      // Soft delete
      const docRef = doc(db, EVALUATIONS_COLLECTION, id);
      await updateDoc(docRef, {
        status: 'inactive'
      });
    } catch (error) {
      console.error('Error deleting evaluation:', error);
      throw error;
    }
  },

  // --- Grades ---

  getGradesByCourse: async (courseId: string): Promise<Grade[]> => {
    try {
      const q = query(
        collection(db, GRADES_COLLECTION),
        where('courseId', '==', courseId)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Grade));
    } catch (error) {
      console.error('Error fetching grades by course:', error);
      throw error;
    }
  },

  getGradesByStudent: async (studentId: string): Promise<Grade[]> => {
    try {
      const q = query(
        collection(db, GRADES_COLLECTION),
        where('studentId', '==', studentId)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Grade));
    } catch (error) {
      console.error('Error fetching grades by student:', error);
      throw error;
    }
  },

  saveGrade: async (data: Omit<Grade, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
    try {
      // Check if grade exists
      const q = query(
        collection(db, GRADES_COLLECTION),
        where('studentId', '==', data.studentId),
        where('evaluationId', '==', data.evaluationId)
      );
      const existing = await getDocs(q);

      if (!existing.empty) {
        // Update
        const docId = existing.docs[0].id;
        const docRef = doc(db, GRADES_COLLECTION, docId);
        await updateDoc(docRef, {
          score: data.score,
          updatedAt: serverTimestamp()
        });
        return docId;
      } else {
        // Create
        const docRef = await addDoc(collection(db, GRADES_COLLECTION), {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        return docRef.id;
      }
    } catch (error) {
      console.error('Error saving grade:', error);
      throw error;
    }
  }
};
