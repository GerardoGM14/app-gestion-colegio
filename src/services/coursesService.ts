import { collection, doc, getDocs, addDoc, updateDoc, deleteDoc, query, where, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Course } from '../types';

const COLLECTION = 'courses';

export const coursesService = {
  getAll: async (teacherId?: string) => {
    let q = collection(db, COLLECTION);
    if (teacherId) {
      q = query(q, where('teacherId', '==', teacherId)) as any;
    }
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Course));
  },

  create: async (data: Omit<Course, 'id'>) => {
    const docRef = await addDoc(collection(db, COLLECTION), data);
    return docRef.id;
  },

  update: async (id: string, data: Partial<Course>) => {
    await updateDoc(doc(db, COLLECTION, id), { ...data, updatedAt: Timestamp.now() });
  },

  delete: async (id: string) => {
    await deleteDoc(doc(db, COLLECTION, id));
  }
};
