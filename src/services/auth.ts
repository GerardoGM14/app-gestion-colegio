import { auth, db } from '../lib/firebase';
import { signInWithEmailAndPassword, signOut as firebaseSignOut, sendPasswordResetEmail } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { UserData, Student, Teacher } from '../types';

export const login = async (email: string, password: string) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Get user data from Firestore
  try {
    let userDoc = await getDoc(doc(db, 'users', user.uid));
    
    if (!userDoc.exists()) {
      // Create user document if it doesn't exist
      const newUserData: UserData = {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || 'Usuario',
        role: 'student', // Default role
        status: 'active',
        createdAt: serverTimestamp() as any,
        updatedAt: serverTimestamp() as any,
      };

      await setDoc(doc(db, 'users', user.uid), newUserData);
      userDoc = await getDoc(doc(db, 'users', user.uid));
    }

    const userData = userDoc.data() as UserData;
    
    // Ensure profile exists for specific roles
    if (userData.role === 'student') {
      const studentsRef = collection(db, 'students');
      const q = query(studentsRef, where('userId', '==', userData.uid));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        const studentId = doc(collection(db, 'students')).id;
        const newStudent: Student = {
          id: studentId,
          userId: userData.uid,
          code: `STU${Date.now().toString().slice(-6)}`,
          firstName: userData.displayName.split(' ')[0] || 'Estudiante',
          lastName: userData.displayName.split(' ').slice(1).join(' ') || 'Nuevo',
          dateOfBirth: Timestamp.fromDate(new Date('2010-01-01')),
          address: 'Dirección pendiente',
          phone: '',
          guardianName: '',
          guardianPhone: '',
          status: 'active',
          createdAt: serverTimestamp() as any,
          updatedAt: serverTimestamp() as any,
        };
        await setDoc(doc(db, 'students', studentId), newStudent);
      }
    } else if (userData.role === 'teacher') {
      const teachersRef = collection(db, 'teachers');
      const q = query(teachersRef, where('userId', '==', userData.uid));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        const teacherId = doc(collection(db, 'teachers')).id;
        const newTeacher: Teacher = {
          id: teacherId,
          userId: userData.uid,
          code: `DOC${Date.now().toString().slice(-6)}`,
          firstName: userData.displayName.split(' ')[0] || 'Docente',
          lastName: userData.displayName.split(' ').slice(1).join(' ') || 'Nuevo',
          specialty: 'General',
          hireDate: Timestamp.now(),
          licenseNumber: `LIC-${Date.now().toString().slice(-6)}`,
          status: 'active',
          createdAt: serverTimestamp() as any,
          updatedAt: serverTimestamp() as any,
        };
        await setDoc(doc(db, 'teachers', teacherId), newTeacher);
      }
    }

    if (userData.status !== 'active') {
      await firebaseSignOut(auth);
      throw new Error('Usuario inactivo. Contacte al administrador.');
    }

    return { user, userData };
  } catch (error: any) {
    // If getting doc fails (e.g. offline), we should sign out to prevent inconsistent state
    // unless it's the specific error we threw above
    if (auth.currentUser) {
      await firebaseSignOut(auth);
    }
    throw error;
  }
};

export const logout = async () => {
  await firebaseSignOut(auth);
};

export const resetPassword = async (email: string) => {
  await sendPasswordResetEmail(auth, email);
};
