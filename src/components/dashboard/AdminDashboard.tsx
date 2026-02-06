import React, { useState } from 'react';
import { Users, GraduationCap, BookOpen, TrendingUp, Database } from 'lucide-react';
import { AmColumnChart } from '../charts/AmColumnChart';
import { Button } from '../ui/Button';
import { seedSmartData } from '../../utils/dataSeeder';
import toast from 'react-hot-toast';

const data = [
  { name: '1° Grado', alumnos: 40 },
  { name: '2° Grado', alumnos: 35 },
  { name: '3° Grado', alumnos: 45 },
  { name: '4° Grado', alumnos: 30 },
  { name: '5° Grado', alumnos: 42 },
  { name: '6° Grado', alumnos: 38 },
];

export const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const handleSeed = async () => {
    if (!confirm('¿Generar datos de prueba para todos los usuarios? Esto vinculará perfiles y creará registros académicos.')) return;
    
    setLoading(true);
    try {
      const result = await seedSmartData();
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error(error);
      toast.error('Error al generar datos');
    } finally {
      setLoading(false);
    }
  };

  const metrics = [
    { label: 'Total Estudiantes', value: '230', icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Docentes Activos', value: '18', icon: GraduationCap, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Cursos Habilitados', value: '12', icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Asistencia Hoy', value: '92%', icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-100' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleSeed}
          disabled={loading}
        >
          <Database className="mr-2 h-4 w-4" />
          {loading ? 'Generando...' : 'Vincular y Generar Datos'}
        </Button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{metric.label}</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">{metric.value}</h3>
            </div>
            <div className={`p-3 rounded-lg ${metric.bg}`}>
              <metric.icon className={`h-6 w-6 ${metric.color}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Chart Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <AmColumnChart 
          title="Distribución de Estudiantes por Grado" 
          data={data} 
          categoryField="name" 
          valueField="alumnos" 
        />
      </div>
    </div>
  );
};
