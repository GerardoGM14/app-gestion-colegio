import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { useAuthStore } from './store/authStore';
import { UserData } from './types';
import { Login } from './pages/Login';
import { ResetPassword } from './pages/ResetPassword';
import { AppLayout } from './components/layout/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { Toaster } from 'react-hot-toast';
import { Students } from './pages/Students';
import { Teachers } from './pages/Teachers';
import { Courses } from './pages/Courses';
import { Enrollments } from './pages/Enrollments';
import { Attendance } from './pages/Attendance';
import { Grades } from './pages/Grades';
import { Profile } from './pages/Profile';
import { RoleRoute } from './components/layout/RoleRoute';

function App() {
  const { setUser, setUserData, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data() as UserData);
          } else {
            setUserData(null);
            // If user exists in Auth but not in Firestore, we should probably logout
            // to avoid inconsistent state, or handle it in UI
          }
        } catch (error) {
          console.error("Error fetching user data", error);
          // If we can't fetch user data, logout to prevent infinite loading/error loops
          // This handles the "client is offline" loop by resetting the state
          if (auth.currentUser) {
             await auth.signOut();
             setUser(null);
          }
        }
      } else {
        setUser(null);
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setUserData, setLoading]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          
          <Route path="students" element={
            <RoleRoute roles={['admin']}>
              <Students />
            </RoleRoute>
          } />
          <Route path="teachers" element={
            <RoleRoute roles={['admin']}>
              <Teachers />
            </RoleRoute>
          } />
          <Route path="courses" element={
            <RoleRoute roles={['admin', 'teacher']}>
              <Courses />
            </RoleRoute>
          } />
          <Route path="enrollments" element={
            <RoleRoute roles={['admin']}>
              <Enrollments />
            </RoleRoute>
          } />
          <Route path="attendance" element={
            <RoleRoute roles={['admin', 'teacher']}>
              <Attendance />
            </RoleRoute>
          } />
          <Route path="grades" element={
            <RoleRoute roles={['admin', 'teacher']}>
              <Grades />
            </RoleRoute>
          } />
          <Route path="profile" element={<Profile />} />
          
          {/* Student routes */}
          <Route path="my/grades" element={
            <RoleRoute roles={['student', 'parent']}>
              <Grades />
            </RoleRoute>
          } />
          <Route path="my/attendance" element={
            <RoleRoute roles={['student', 'parent']}>
              <Attendance />
            </RoleRoute>
          } />
        </Route>
        
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
