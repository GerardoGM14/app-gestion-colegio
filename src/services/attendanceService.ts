import { 
  collection, 
  doc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  Timestamp,
  serverTimestamp,
  orderBy
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Attendance } from '@/types';

const COLLECTION_NAME = 'attendance';

export const attendanceService = {
  // Obtener asistencias de un curso
  getByCourse: async (courseId: string): Promise<Attendance[]> => {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('courseId', '==', courseId),
        orderBy('date', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Attendance));
    } catch (error) {
      console.error('Error fetching attendance by course:', error);
      throw error;
    }
  },

  // Obtener asistencias de un alumno (en todos sus cursos)
  getByStudent: async (studentId: string): Promise<Attendance[]> => {
    // Nota: Esta query puede requerir un índice compuesto o filtrado en cliente
    // Firestore no soporta array-contains en objetos complejos fácilmente
    // Para MVP, podríamos traer todas y filtrar, o cambiar la estructura.
    // Dado que 'records' es un array de objetos, no podemos hacer query simple por studentId dentro de records.
    // Opción A: Crear una subcolección o colección plana 'attendance_records'.
    // Opción B (MVP): Traer todas las asistencias de los cursos donde el alumno está inscrito.
    
    // Vamos por Opción B optimizada:
    // 1. El frontend sabe los cursos del alumno.
    // 2. Llama a getByCourse para esos cursos.
    // 3. Filtra en memoria.
    
    // Sin embargo, para cumplir la interfaz, podemos hacer algo simple aquí si asumimos pocos datos,
    // pero lo mejor es dejar que el frontend maneje la lógica de "Mis Asistencias" llamando por curso.
    return [];
  },

  // Guardar asistencia (Crear o Actualizar si ya existe fecha)
  saveAttendance: async (data: Omit<Attendance, 'id' | 'createdAt'>): Promise<string> => {
    try {
      // Verificar si ya existe registro para ese curso y fecha
      // Convertir fecha a inicio del día para comparación consistente
      const date = data.date.toDate();
      const startOfDay = new Date(date.setHours(0, 0, 0, 0));
      const endOfDay = new Date(date.setHours(23, 59, 59, 999));

      const q = query(
        collection(db, COLLECTION_NAME),
        where('courseId', '==', data.courseId),
        where('date', '>=', Timestamp.fromDate(startOfDay)),
        where('date', '<=', Timestamp.fromDate(endOfDay))
      );

      const existing = await getDocs(q);

      if (!existing.empty) {
        // Actualizar
        const docId = existing.docs[0].id;
        const docRef = doc(db, COLLECTION_NAME, docId);
        await updateDoc(docRef, {
          records: data.records,
          updatedAt: serverTimestamp()
        });
        return docId;
      } else {
        // Crear
        const docRef = await addDoc(collection(db, COLLECTION_NAME), {
          ...data,
          createdAt: serverTimestamp()
        });
        return docRef.id;
      }
    } catch (error) {
      console.error('Error saving attendance:', error);
      throw error;
    }
  }
};
