# Frontend Margarita Florería (Next.js)

Tienda online de la florería (DSY1104 – Evaluación Parcial 3), integrada con el backend
Spring Boot mediante API REST (`fetch`) y autenticación JWT.

## Cómo ejecutar

1. Levanta primero el backend (`backend-floreria`) en http://localhost:8080.
2. En esta carpeta:
   ```
   npm install
   npm run dev
   ```
3. Abre http://localhost:3000

La URL del backend se puede cambiar con la variable `NEXT_PUBLIC_API_URL` (ver `.env.example`).

### Usuarios de prueba

| Rol | Email | Contraseña | Qué ve |
|---|---|---|---|
| ADMIN | admin@floreria.cl | Admin1234* | Tienda + panel completo (dashboard, productos, categorías, órdenes, usuarios) |
| VENDEDOR | vendedor@floreria.cl | Vendedor1234* | Solo lista/detalle de productos y lista/detalle de órdenes |
| CLIENTE | cliente@floreria.cl | Cliente1234* | Solo la tienda: catálogo, carrito, compra y "mis compras" |

## Estructura

```
lib/api.ts          Cliente HTTP: agrega el token, renueva el JWT y maneja el 401
lib/sesion.ts       Guardar / leer / cerrar sesión (localStorage) y validar expiración
lib/useSesion.ts    Hook que mantiene la sesión sincronizada en toda la app y entre pestañas
lib/carrito.ts      Carrito persistente en localStorage
components/RutaProtegida.tsx   Protege páginas según rol
components/MenuPorRol.tsx      Menú que cambia según el rol
app/                Páginas (App Router)
  productos/, productos/[slug]   Catálogo y detalle (GET /productos)
  carrito/, checkout/            Carrito y compra (POST /boletas)
  mis-compras/                   Historial del cliente (GET /boletas/mis-boletas)
  login/, registro/              POST /auth/login, POST /auth/registro
  admin/                         Panel de administración / vendedor
```

## Integración con el backend (flujo de datos)

1. Las páginas llaman a `apiFetch("/ruta")`, que arma `http://localhost:8080/api/v1/ruta`,
   agrega `Content-Type: application/json` y `Authorization: Bearer <token>`.
2. El backend responde JSON; los errores vienen en un formato único
   `{ status, error, detalles }`, que `leerError()` convierte en un mensaje para el usuario.
3. Peticiones independientes se hacen **en paralelo** con `Promise.all` (ej: productos + categorías).
4. En la compra, el frontend envía solo `productoId` y `cantidad`; el backend calcula precios,
   total y stock, así los datos siempre salen de la base de datos.

## Gestión de sesión

- Al iniciar sesión se guarda `{ token, expiraEn, nombre, email, rol }` en `localStorage`,
  por lo que la sesión **se mantiene al recargar** la página o cerrar la pestaña.
- Cada lectura de la sesión revisa la expiración del token: si venció, se borra automáticamente.
- Si al token le quedan menos de 10 minutos, `apiFetch` lo **renueva** con `POST /auth/refresh`.
- Si el backend responde **401**, la sesión se cierra y se redirige a `/login?expirada=1`.
- Login, logout y renovación emiten un evento para que el menú se actualice sin recargar; el evento
  `storage` sincroniza otras pestañas (cerrar sesión en una la cierra en todas).
- Al cerrar sesión se elimina el token del navegador.

## Restricciones de acceso por rol

- `RutaProtegida` envuelve las páginas privadas: sin sesión redirige a `/login?next=...`
  (y vuelve a la página después del login); con un rol no permitido redirige a `/no-autorizado`.
- El menú (`MenuPorRol`) y el panel (`app/admin/layout.tsx`) muestran solo las opciones del rol.
  Al VENDEDOR no le aparecen las opciones que no le corresponden.
- Dentro de una misma página, las acciones se ocultan por rol (ej: en `/admin/productos` el
  VENDEDOR no ve los botones Nuevo/Editar/Eliminar).
- La seguridad real está en el backend: aunque se manipule el frontend, la API responde 403.

| Ruta | Visitante | CLIENTE | VENDEDOR | ADMIN |
|---|---|---|---|---|
| /, /productos, /productos/[id], /ofertas… | ✔ | ✔ | (no aparece en su menú) | ✔ |
| /carrito | ✔ | ✔ | – | ✔ |
| /checkout, /mis-compras | → login | ✔ | ✖ | ✔ |
| /admin (dashboard) | → login | ✖ | ✖ | ✔ |
| /admin/productos, /admin/productos/[id] | → login | ✖ | ✔ solo lectura | ✔ CRUD |
| /admin/ordenes, /admin/ordenes/[id] | → login | ✖ | ✔ solo lectura | ✔ + cambiar estado |
| /admin/categorias, /admin/usuarios | → login | ✖ | ✖ | ✔ CRUD |
