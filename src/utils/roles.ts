export const roleNames: Record<string, string> = {
  admin: 'Administrador',
  teacher: 'Docente',
  student: 'Estudiante',
  parent: 'Familiar',
};

export const getRoleName = (role?: string) => {
  if (!role) return '';
  return roleNames[role] || role;
};
