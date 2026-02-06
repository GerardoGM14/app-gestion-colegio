# Sistema de Gestión Escolar (Demo MVP)

Este proyecto es una SPA construida con React, Vite, TailwindCSS y Firebase para la gestión escolar.

## Características

- **Autenticación**: Login y Gestión de Roles (Admin, Docente, Alumno).
- **Dashboard**: Vistas personalizadas por rol.
- **Gestión Académica**:
  - CRUD Estudiantes
  - CRUD Docentes
  - CRUD Cursos
  - Matrículas (Placeholder)
- **Asistencia y Notas**: Módulos visuales (Placeholder para demo).
- **Seed Data**: Carga de datos de prueba.

## Requisitos

- Node.js (v18+)
- Proyecto en Firebase (Authentication + Firestore)

## Instalación

1. Clonar el repositorio.
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Configurar Firebase:
   - Crear un proyecto en [Firebase Console](https://console.firebase.google.com/).
   - Habilitar **Authentication** (Proveedor: Email/Password).
   - Habilitar **Firestore Database** (Modo prueba o producción).
   - Crear un archivo `.env` en la raíz copiando `.env.example` y llenando tus credenciales.

## Ejecución

```bash
npm run dev
```

## Primeros Pasos (Demo)

1. **Crear Usuario Admin**:
   - Ve a Firebase Console > Authentication > Users.
   - Crea un usuario manualmente (ej: `admin@colegio.com` / `123456`).
   - Ve a Firebase Console > Firestore.
   - Crea una colección `users` y un documento con el **UID** del usuario creado.
   - Campos del documento:
     ```json
     {
       "uid": "UID_DEL_USUARIO",
       "email": "admin@colegio.com",
       "displayName": "Admin Principal",
       "role": "admin",
       "status": "active"
     }
     ```

2. **Iniciar Sesión**:
   - Ingresa con las credenciales creadas.

3. **Cargar Datos Demo**:
   - En el Dashboard de Admin, haz clic en el botón **"Cargar Datos Demo"** (arriba a la derecha).
   - Esto creará estudiantes, docentes y cursos de prueba.

## Estructura del Proyecto

- `src/components`: Componentes UI y específicos de módulos.
- `src/pages`: Vistas principales.
- `src/services`: Lógica de conexión a Firestore.
- `src/store`: Estado global con Zustand.
- `src/types`: Definiciones TypeScript.
