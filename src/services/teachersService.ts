import { collection, doc, getDocs, addDoc, updateDoc, deleteDoc, query, where, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Teacher } from '../types';

const COLLECTION = 'teachers';

export const teachersService = {
  getAll: async () => {
    const snapshot = await getDocs(collection(db, COLLECTION));
    return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Teacher));
  },

  create: async (data: Omit<Teacher, 'id'>) => {
    const docRef = await addDoc(collection(db, COLLECTION), data);
    return docRef.id;
  },

  update: async (id: string, data: Partial<Teacher>) => {
    await updateDoc(doc(db, COLLECTION, id), { ...data, updatedAt: Timestamp.now() });
  },

  delete: async (id: string) => {
    await deleteDoc(doc(db, COLLECTION, id));
  }
};
