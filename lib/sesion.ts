/**
 * Gestión de sesión en el frontend.
 *
 * - La sesión (token JWT + datos del usuario) se guarda en localStorage para
 *   que sobreviva a recargas de página y al cierre de pestañas.
 * - Al leerla se verifica la fecha de expiración: si el token ya venció,
 *   la sesión se elimina automáticamente (no se usan tokens vencidos).
 * - Cada cambio (login, logout, renovación) emite el evento "sesion-cambio"
 *   para que el menú y las rutas protegidas se actualicen sin recargar.
 * - El evento "storage" del navegador sincroniza varias pestañas abiertas
 *   (si se cierra sesión en una, se cierra en todas).
 */

export type RolUsuario = "ADMIN" | "VENDEDOR" | "CLIENTE";

export interface SesionUsuario {
  id?: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  token: string;
  /** Expiración del token en milisegundos (epoch). */
  expiraEn: number;
}

const CLAVE_SESION = "tienda_floreria_sesion";
export const EVENTO_SESION = "sesion-cambio";

/** Lee el campo "exp" del JWT (en segundos) sin verificar la firma (eso lo hace el backend). */
export function leerExpiracionToken(token: string): number {
  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=")));
    return typeof json.exp === "number" ? json.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export function tokenExpirado(sesion: Pick<SesionUsuario, "expiraEn">, margenMs = 0): boolean {
  return !sesion.expiraEn || Date.now() + margenMs >= sesion.expiraEn;
}

function emitirCambio() {
  window.dispatchEvent(new Event(EVENTO_SESION));
}

export function guardarSesion(sesion: SesionUsuario) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  emitirCambio();
}

/** Guarda la sesión a partir de la respuesta de /auth/login, /auth/registro o /auth/refresh. */
export function guardarSesionDesdeRespuesta(data: {
  token: string;
  expiraEn?: number;
  id?: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
}): SesionUsuario {
  const sesion: SesionUsuario = {
    id: data.id,
    nombre: data.nombre,
    email: data.email,
    rol: data.rol,
    token: data.token,
    expiraEn: data.expiraEn || leerExpiracionToken(data.token),
  };
  guardarSesion(sesion);
  return sesion;
}

export function obtenerSesion(): SesionUsuario | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(CLAVE_SESION);
  if (!raw) return null;
  try {
    const sesion = JSON.parse(raw) as SesionUsuario;
    if (!sesion.token || !sesion.rol || tokenExpirado(sesion)) {
      // Token vencido o datos corruptos: se descarta la sesión
      localStorage.removeItem(CLAVE_SESION);
      return null;
    }
    return sesion;
  } catch {
    localStorage.removeItem(CLAVE_SESION);
    return null;
  }
}

export function cerrarSesion() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CLAVE_SESION);
  emitirCambio();
}

/** Ruta de inicio según el rol del usuario. */
export function rutaInicioPorRol(rol: RolUsuario): string {
  if (rol === "ADMIN") return "/admin";
  if (rol === "VENDEDOR") return "/admin/productos";
  return "/productos";
}

export { CLAVE_SESION };
