import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { login } from '@/services/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import toast from 'react-hot-toast';
import colegioLogo from '@/assets/colegio.webp';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

type LoginForm = z.infer<typeof loginSchema>;

const carouselSlides = [
  {
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1000&auto=format&fit=crop",
    title: "Excelencia Académica",
    description: "Formando líderes del mañana con los más altos estándares educativos."
  },
  {
    image: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?q=80&w=1000&auto=format&fit=crop",
    title: "Ambiente de Aprendizaje",
    description: "Espacios modernos diseñados para potenciar la creatividad y el estudio."
  },
  {
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1000&auto=format&fit=crop",
    title: "Ciencia y Tecnología",
    description: "Laboratorios equipados y enfoque en las nuevas tecnologías."
  },
  {
    image: "https://images.unsplash.com/photo-1588072432836-e10032774350?q=80&w=1000&auto=format&fit=crop",
    title: "Educación Integral",
    description: "Desarrollando valores, arte y deporte junto con el conocimiento."
  },
  {
    image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1000&auto=format&fit=crop",
    title: "Comunidad Escolar",
    description: "Un entorno seguro y colaborativo para estudiantes y docentes."
  },
];

export const Login: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const navigate = useNavigate();
  const { setUser, setUserData } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % carouselSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const { user, userData } = await login(data.email, data.password);
      setUser(user);
      setUserData(userData);
      toast.success(`Bienvenido, ${userData.displayName}`);
      navigate('/app/dashboard');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex w-full">
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="max-w-md w-full">
          <div className="flex flex-col items-center mb-10">
            <img 
              src={colegioLogo} 
              alt="Colegio Logo" 
              className="h-32 w-auto mb-6 object-contain" 
            />
            <h1 className="text-3xl font-bold text-gray-900">EduSystem</h1>
            <p className="text-gray-500 mt-2 text-lg">Sistema de Gestión Escolar</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Email"
              type="email"
              placeholder="admin@colegio.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            <div className="flex items-center justify-end">
              <Link
                to="/reset-password"
                className="text-sm font-medium text-primary-600 hover:text-primary-500"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            <Button type="submit" className="w-full h-11 text-lg" isLoading={isLoading}>
              Iniciar Sesión
            </Button>
          </form>
        </div>
      </div>

      {/* Right Side - Carousel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gray-900 overflow-hidden">
        {carouselSlides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentImageIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="absolute inset-0 bg-black/50 z-10" />
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
        
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-12 text-center z-20">
          <div className="transition-all duration-500 transform translate-y-0">
            <h2 className="text-5xl font-bold mb-6 drop-shadow-lg animate-fade-in-up">
              {carouselSlides[currentImageIndex].title}
            </h2>
            <p className="text-xl max-w-lg mx-auto text-gray-100 drop-shadow-md animate-fade-in-up delay-100">
              {carouselSlides[currentImageIndex].description}
            </p>
          </div>
        </div>
        
        {/* Indicators */}
        <div className="absolute bottom-12 left-0 right-0 flex justify-center space-x-3 z-30">
          {carouselSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentImageIndex ? 'bg-white w-8' : 'bg-white/50 w-2 hover:bg-white/80'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
