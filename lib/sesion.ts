export type RolUsuario = "ADMIN" | "VENDEDOR" | "CLIENTE";

export interface SesionUsuario {
  nombre: string;
  correo: string;
  rol: RolUsuario;
  token?: string;
}

const CLAVE_SESION = "tienda_floreria_sesion";

export function guardarSesion(sesion: SesionUsuario) {
  if (typeof window !== "undefined") {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  }
}

export function obtenerSesion(): SesionUsuario | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(CLAVE_SESION);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SesionUsuario;
  } catch {
    return null;
  }
}

export function cerrarSesion() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(CLAVE_SESION);
  }
}