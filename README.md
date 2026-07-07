# Job Tracker

SaaS/MVP para seguimiento de candidaturas de empleo.

## Stack

- Frontend: React 19, Vite, React Router, TanStack Query, React Hook Form, Zod, TailwindCSS, Lucide Icons
- Backend: PHP 8.3+, MVC ligero, API REST, JWT, PDO, SQLite

## Puesta en marcha

### Backend

```bash
cd backend
php scripts/migrate.php
php -S localhost:8000 -t public
```

La API quedara disponible en `http://localhost:8000/api`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend espera la API en `http://localhost:8000/api`. Puedes cambiarlo con:

```bash
VITE_API_URL=http://localhost:8000/api npm run dev
```

## Usuario de prueba

Tras ejecutar la migracion, puedes registrar un usuario desde la API o usando el frontend cuando conectes la pantalla de login. Para desarrollo rapido, el backend permite:

```http
POST /api/auth/register
{
  "name": "Gregory",
  "email": "gregory@example.com",
  "password": "secret123"
}
```

## Funcionalidades incluidas

- API REST protegida por JWT.
- Separacion multiusuario por `user_id`.
- CRUD de candidaturas.
- Empresas reutilizables.
- Historial automatico de cambios de estado.
- Asignacion automatica de `finished_at` al pasar a `Rechazada` o `Contratado`.
- Estadisticas del dashboard.
- Recordatorios basicos.
- Frontend con dashboard, filtros, tabla y formulario de candidaturas.

