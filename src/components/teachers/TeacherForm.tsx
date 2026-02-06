import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Teacher } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { teachersService } from '@/services/teachersService';
import toast from 'react-hot-toast';
import { Timestamp } from 'firebase/firestore';

const teacherSchema = z.object({
  firstName: z.string().min(2, 'Nombre requerido'),
  lastName: z.string().min(2, 'Apellido requerido'),
  email: z.string().email('Email inválido'),
  code: z.string().min(4, 'Código requerido'),
  specialty: z.string().min(2, 'Especialidad requerida'),
  licenseNumber: z.string().min(4, 'Colegiatura requerida'),
});

type TeacherFormData = z.infer<typeof teacherSchema>;

interface TeacherFormProps {
  initialData?: Teacher | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export const TeacherForm: React.FC<TeacherFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TeacherFormData>({
    resolver: zodResolver(teacherSchema),
    defaultValues: initialData ? {
      firstName: initialData.firstName,
      lastName: initialData.lastName,
      code: initialData.code,
      specialty: initialData.specialty,
      licenseNumber: initialData.licenseNumber,
    } : {},
  });

  const onSubmit = async (data: TeacherFormData) => {
    try {
      if (initialData) {
        await teachersService.update(initialData.id, {
          ...data,
        });
        toast.success('Docente actualizado');
      } else {
        await teachersService.create({
          ...data,
          userId: 'temp-uid-' + Date.now(),
          hireDate: Timestamp.now(),
          status: 'active',
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        } as any);
        toast.success('Docente creado');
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

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Código"
          error={errors.code?.message}
          {...register('code')}
        />
        <Input
          label="N° Colegiatura"
          error={errors.licenseNumber?.message}
          {...register('licenseNumber')}
        />
      </div>

      <Input
        label="Email"
        type="email"
        error={errors.email?.message}
        {...register('email')}
      />

      <Input
        label="Especialidad"
        error={errors.specialty?.message}
        {...register('specialty')}
      />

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
