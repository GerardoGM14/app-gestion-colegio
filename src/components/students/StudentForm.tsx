import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Student } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { studentsService } from '../../services/studentsService';
import toast from 'react-hot-toast';
import { Timestamp } from 'firebase/firestore';

const studentSchema = z.object({
  firstName: z.string().min(2, 'Nombre requerido'),
  lastName: z.string().min(2, 'Apellido requerido'),
  email: z.string().email('Email inválido'),
  code: z.string().min(4, 'Código requerido'),
  phone: z.string().optional(),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
});

type StudentFormData = z.infer<typeof studentSchema>;

interface StudentFormProps {
  initialData?: Student | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export const StudentForm: React.FC<StudentFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues: initialData ? {
      firstName: initialData.firstName,
      lastName: initialData.lastName,
      code: initialData.code,
      // email: initialData.email // email is in User doc, technically. For MVP we skip or handle differently.
      // We'll add email field to form but it won't populate if not in Student doc.
      // For now let's assume we store email in student doc too or just input it for new students.
      phone: initialData.phone,
      guardianName: initialData.guardianName,
      guardianPhone: initialData.guardianPhone,
    } : {},
  });

  const onSubmit = async (data: StudentFormData) => {
    try {
      if (initialData) {
        await studentsService.update(initialData.id, {
          ...data,
          // Handle email update separately if needed
        });
        toast.success('Estudiante actualizado');
      } else {
        await studentsService.create({
          ...data,
          userId: 'temp-uid-' + Date.now(), // Placeholder UID
          dateOfBirth: Timestamp.now(), // Default for now
          address: 'Sin dirección',
          status: 'active',
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        } as any);
        toast.success('Estudiante creado');
      }
      onSuccess();
    } catch (error) {
      console.error(error);
      toast.error('Error al guardar');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Nombre"
          error={errors.firstName?.message}
          {...register('firstName')}
        />
        <Input
          label="Apellido"
          error={errors.lastName?.message}
          {...register('lastName')}
        />
      </div>

      <Input
        label="Código"
        error={errors.code?.message}
        {...register('code')}
      />

      <Input
        label="Email"
        type="email"
        error={errors.email?.message}
        {...register('email')}
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Teléfono"
          error={errors.phone?.message}
          {...register('phone')}
        />
      </div>

      <div className="border-t border-gray-100 pt-4 mt-4">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Datos del Apoderado</h4>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Nombre Apoderado"
            error={errors.guardianName?.message}
            {...register('guardianName')}
          />
          <Input
            label="Teléfono Apoderado"
            error={errors.guardianPhone?.message}
            {...register('guardianPhone')}
          />
        </div>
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
