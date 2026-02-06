import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Course, Teacher } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { coursesService } from '../../services/coursesService';
import { teachersService } from '../../services/teachersService';
import toast from 'react-hot-toast';
import { Timestamp } from 'firebase/firestore';

const courseSchema = z.object({
  name: z.string().min(2, 'Nombre requerido'),
  code: z.string().min(3, 'Código requerido'),
  grade: z.string().min(1, 'Grado requerido'),
  teacherId: z.string().optional(),
});

type CourseFormData = z.infer<typeof courseSchema>;

interface CourseFormProps {
  initialData?: Course | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export const CourseForm: React.FC<CourseFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  useEffect(() => {
    teachersService.getAll().then(setTeachers).catch(console.error);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    defaultValues: initialData ? {
      name: initialData.name,
      code: initialData.code,
      grade: initialData.grade,
      teacherId: initialData.teacherId,
    } : {},
  });

  const onSubmit = async (data: CourseFormData) => {
    try {
      if (initialData) {
        await coursesService.update(initialData.id, {
          ...data,
        });
        toast.success('Curso actualizado');
      } else {
        await coursesService.create({
          ...data,
          section: 'A', // Default section for now
          year: new Date().getFullYear(),
          maxCapacity: 30,
          status: 'active',
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        } as any);
        toast.success('Curso creado');
      }
      onSuccess();
    } catch (error) {
      console.error(error);
      toast.error('Error al guardar');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Nombre del Curso"
        error={errors.name?.message}
        {...register('name')}
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Código"
          error={errors.code?.message}
          {...register('code')}
        />
        <Input
          label="Grado"
          error={errors.grade?.message}
          placeholder="Ej: 1° Secundaria"
          {...register('grade')}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Docente Asignado
        </label>
        <select
          className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          {...register('teacherId')}
        >
          <option value="">Seleccionar Docente</option>
          {teachers.map(teacher => (
            <option key={teacher.id} value={teacher.id}>
              {teacher.firstName} {teacher.lastName} ({teacher.specialty})
            </option>
          ))}
        </select>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {initialData ? 'Actualizar' : 'Crear'}
        </Button>
      </div>
    </form>
  );
};
