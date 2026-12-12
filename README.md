# Stockly — Gestión de inventario

Prueba técnica full stack: login con JWT, autorización por roles y CRUD de productos.
**Stack:** .NET 10 · EF Core · SQL Server · React 19 · Vite · Tailwind CSS.

## Requisitos

- .NET SDK 10
- Node.js 20.19+ o 22.12+
- SQL Server 2022 Express o superior

## Puesta en marcha

**1. Base de datos** (crea `ProductosDb`, tablas, roles, usuarios y productos de ejemplo; es idempotente):

```powershell
sqlcmd -S "localhost\SQLEXPRESS" -E -i database/init.sql
```

Alternativa: arrancar el backend en `Development`, que aplica migraciones y seed automáticamente.
Por defecto se usa `localhost\SQLEXPRESS`. Si tu instancia es otra, usa el mismo valor en `sqlcmd -S` y en la cadena de conexión, sin editar archivos, con la variable de entorno:

| Instancia | `-S` de sqlcmd | `Server=` en la cadena |
| --- | --- | --- |
| SQL Express (por defecto) | `localhost\SQLEXPRESS` | `localhost\SQLEXPRESS` |
| Instancia por defecto | `localhost` | `localhost` |
| LocalDB | `(localdb)\MSSQLLocalDB` | `(localdb)\MSSQLLocalDB` |

```powershell
$env:ConnectionStrings__DefaultConnection = "Server=localhost;Database=ProductosDb;Trusted_Connection=True;TrustServerCertificate=True"
```

Con usuario y contraseña de SQL Server: `Server=...;Database=ProductosDb;User Id=...;Password=...;TrustServerCertificate=True`. También puedes editar `ConnectionStrings:DefaultConnection` en `backend/src/Productos.Api/appsettings.json`.

**2. Backend** → <http://localhost:5080> (documentación Scalar en `/scalar/v1`)

```powershell
dotnet run --project backend/src/Productos.Api/Productos.Api.csproj --launch-profile http
```

**3. Frontend** → <http://localhost:5173> (Vite redirige `/api` al backend)

```powershell
cd frontend
npm install
npm run dev
```

## Usuarios de prueba

| Rol | Correo | Contraseña | Permisos |
| --- | --- | --- | --- |
| Admin | `admin@demo.com` | `Admin123!` | CRUD completo |
| User | `usuario@demo.com` | `Usuario123!` | Solo lectura |

## API

| Método | Ruta | Acceso |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Público |
| `GET` | `/api/auth/me` | Autenticado |
| `GET` | `/api/products` (`page`, `pageSize`, `search`, `type`, `sortBy`, `sortDir`) | Autenticado |
| `GET` | `/api/products/stats`, `/api/products/{id}` | Autenticado |
| `POST` `PUT` `DELETE` | `/api/products`, `/api/products/{id}` | `Admin` |

## Pruebas

```powershell
dotnet test backend/Productos.Api.slnx   # backend: autenticación y CRUD (xUnit)
cd frontend
npm run test:run                         # unitarias (Vitest)
npm run test:e2e                         # E2E (Playwright; requiere SQL Server y `npx playwright install chromium`)
```

## Seguridad

- Contraseñas con BCrypt (factor 12); el hash nunca se expone.
- JWT firmado (HMAC-SHA256) con expiración de 60 min; autorización por rol validada en el backend.
- Rutas del frontend protegidas; las acciones de escritura se ocultan según el rol.
- Rate limiting en login, CORS restringido, cabeceras de seguridad y consultas parametrizadas (EF Core).
- El JWT se guarda en `localStorage` como pide la prueba; en producción se recomiendan cookies `HttpOnly`. Define `Jwt__Key` (mínimo 32 caracteres) por variable de entorno.

![Panel de administración](docs/screenshots/productos-admin.png)
