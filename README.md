# Task Manager

Aplicación full stack para gestionar tareas. Incluye una interfaz React, una API REST con Spring Boot, autenticación JWT y persistencia en PostgreSQL.

**Demo:** [Frontend](https://taskmanager-frontend.vercel.app) · [Documentación de la API](https://taskmanager-api.onrender.com/swagger-ui.html)

## Funcionalidades

- Registro e inicio de sesión.
- Operaciones CRUD de tareas, aisladas por usuario.
- Filtros por estado y prioridad.
- Validación de datos y respuestas de error coherentes.
- Diseño adaptable a móvil y escritorio.

## Tecnologías

- **Backend:** Java 21, Spring Boot 3.3, Spring Security, Spring Data JPA, JWT.
- **Frontend:** React 18, Vite, Tailwind CSS, Axios.
- **Datos:** PostgreSQL y Flyway para migraciones.
- **Calidad y entrega:** JUnit 5, Mockito, Vitest, GitHub Actions y Docker.
- **Despliegue:** API en Render y frontend en Vercel.

## Arquitectura

El backend sigue una separación por responsabilidades:

```
React → Axios + JWT → Controller → Service → Repository → PostgreSQL
```

Los endpoints de tareas usan la identidad validada por Spring Security y cada consulta/actualización se limita al usuario autenticado. Las contraseñas se guardan con BCrypt. La API publica documentación OpenAPI en Swagger UI.

## Decisiones y límites conocidos

- El JWT se mantiene en memoria en el navegador para evitar dejarlo persistido en `localStorage`. Por ello, recargar la página cierra la sesión y hay que iniciar sesión de nuevo. Esta opción reduce la exposición persistente del token, aunque el código activo de la página todavía podría acceder a él.
- CORS se limita al origen configurado en `APP_CORS_ALLOWED_ORIGINS`; no se permiten credenciales porque la API autentica con el encabezado Bearer.
- Flyway crea el esquema nuevo. En bases de datos existentes, `baseline-on-migrate` registra el esquema actual y Hibernate lo valida; no actualiza tablas automáticamente.
- Las credenciales de desarrollo del archivo Compose son solo para ejecución local. En producción, configura secretos propios.

## Ejecutar localmente

Requisitos: Java 21, Maven, Node.js 20+, npm y Docker.

1. Inicia PostgreSQL:

   ```bash
   cd backend
   docker compose up -d postgres
   ```

2. Arranca la API con el perfil local de desarrollo:

   ```bash
   cd backend
   SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run
   ```

   En PowerShell:

   ```powershell
   $env:SPRING_PROFILES_ACTIVE = "dev"
   mvn spring-boot:run
   ```

3. Arranca la interfaz en otra terminal:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

La interfaz estará en `http://localhost:5173` y la API en `http://localhost:8080`.

## Configuración de producción

Configura estas variables en el servicio de backend:

- `SPRING_PROFILES_ACTIVE=prod`
- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `JWT_SECRET`: clave aleatoria de al menos 32 bytes.
- `APP_CORS_ALLOWED_ORIGINS`: origen exacto del frontend. Admite varios orígenes separados por comas.

En Vercel configura `VITE_API_URL` con la URL base de la API, por ejemplo `https://tu-api.onrender.com/api`.

No publiques secretos en el repositorio ni uses la clave local de desarrollo en producción.

## Pruebas y compilación

Backend:

```bash
cd backend
mvn clean verify
```

Frontend:

```bash
cd frontend
npm install
npm run test -- --run
npm run build
```

GitHub Actions ejecuta ambas suites y compila ambos componentes en cada pull request a `main`.
