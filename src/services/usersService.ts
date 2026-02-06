import { collection, doc, getDocs, setDoc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserData, UserRole } from '../types';

const COLLECTION = 'users';

export const getUsers = async (role?: UserRole) => {
  let q = collection(db, COLLECTION);
  if (role) {
    q = query(q, where('role', '==', role)) as any;
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as UserData);
};

export const createUser = async (data: UserData) => {
  await setDoc(doc(db, COLLECTION, data.uid), data);
};

export const updateUser = async (uid: string, data: Partial<UserData>) => {
  await updateDoc(doc(db, COLLECTION, uid), data);
};
