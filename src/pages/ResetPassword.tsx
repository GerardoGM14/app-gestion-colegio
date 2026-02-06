import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { resetPassword } from '../services/auth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import toast from 'react-hot-toast';
import { ArrowLeft, KeyRound } from 'lucide-react';

const resetSchema = z.object({
  email: z.string().email('Email inválido'),
});

type ResetForm = z.infer<typeof resetSchema>;

export const ResetPassword: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetForm>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (data: ResetForm) => {
    setIsLoading(true);
    try {
      await resetPassword(data.email);
      setIsSent(true);
      toast.success('Correo de recuperación enviado');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Error al enviar correo');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 bg-primary-100 rounded-full flex items-center justify-center mb-4">
            <KeyRound className="h-6 w-6 text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Recuperar Contraseña</h1>
          <p className="text-gray-500 mt-2 text-center">
            Ingresa tu email y te enviaremos las instrucciones.
          </p>
        </div>

        {isSent ? (
          <div className="text-center space-y-6">
            <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm">
              Hemos enviado un enlace de recuperación a tu correo electrónico.
            </div>
            <Link to="/login">
              <Button variant="outline" className="w-full">
                Volver al Login
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Email"
              type="email"
              placeholder="tu@email.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Enviar Instrucciones
            </Button>

            <div className="flex justify-center">
              <Link
                to="/login"
                className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft size={16} className="mr-2" />
                Volver al Login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
