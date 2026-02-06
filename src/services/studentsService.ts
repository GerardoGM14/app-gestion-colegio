import { collection, doc, getDocs, addDoc, updateDoc, deleteDoc, query, where, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Student } from '../types';

const COLLECTION = 'students';

export const studentsService = {
  getAll: async () => {
    const snapshot = await getDocs(collection(db, COLLECTION));
    return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Student));
  },

  getByUserId: async (userId: string): Promise<Student | null> => {
    const q = query(collection(db, COLLECTION), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    return { ...snapshot.docs[0].data(), id: snapshot.docs[0].id } as Student;
  },

  create: async (data: Omit<Student, 'id'>) => {
    const docRef = await addDoc(collection(db, COLLECTION), data);
    return docRef.id;
  },

  update: async (id: string, data: Partial<Student>) => {
    await updateDoc(doc(db, COLLECTION, id), { ...data, updatedAt: Timestamp.now() });
  },

  delete: async (id: string) => {
    await deleteDoc(doc(db, COLLECTION, id));
  }
};
