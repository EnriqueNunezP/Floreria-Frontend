import {
  cerrarSesion,
  guardarSesionDesdeRespuesta,
  obtenerSesion,
  tokenExpirado,
} from "./sesion";

/**
 * Cliente HTTP central del frontend. Todas las llamadas al backend pasan por aquí:
 *  - Agrega automáticamente "Authorization: Bearer <token>" si hay sesión.
 *  - Si al token le quedan menos de 10 minutos, lo renueva con /auth/refresh
 *    antes de hacer la petición (sesión deslizante, el usuario no se desconecta
 *    mientras está activo).
 *  - Si el backend responde 401 (token inválido/expirado), cierra la sesión y
 *    envía al usuario al login.
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

const MARGEN_RENOVACION_MS = 10 * 60 * 1000;
let renovacionEnCurso: Promise<void> | null = null;

async function renovarTokenSiCorresponde() {
  const sesion = obtenerSesion();
  if (!sesion || !tokenExpirado(sesion, MARGEN_RENOVACION_MS)) return;

  if (!renovacionEnCurso) {
    renovacionEnCurso = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { Authorization: `Bearer ${sesion.token}` },
    })
      .then(async (res) => {
        if (res.ok) {
          guardarSesionDesdeRespuesta(await res.json());
        }
      })
      .catch(() => {
        /* si falla la renovación, se sigue usando el token actual mientras sea válido */
      })
      .finally(() => {
        renovacionEnCurso = null;
      });
  }
  await renovacionEnCurso;
}

export async function apiFetch(ruta: string, opciones: RequestInit = {}) {
  await renovarTokenSiCorresponde();
  const sesion = obtenerSesion();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opciones.headers as Record<string, string> | undefined),
  };

  if (sesion?.token) {
    headers["Authorization"] = `Bearer ${sesion.token}`;
  }

  const respuesta = await fetch(`${API_BASE_URL}${ruta}`, {
    ...opciones,
    headers,
    cache: "no-store",
  });

  if (respuesta.status === 401 && sesion) {
    cerrarSesion();
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      window.location.href = "/login?expirada=1";
    }
  }

  return respuesta;
}

/** Extrae un mensaje de error legible desde la respuesta JSON del backend. */
export async function leerError(respuesta: Response, porDefecto = "Ocurrió un error"): Promise<string> {
  try {
    const data = await respuesta.json();
    if (data?.detalles && typeof data.detalles === "object") {
      const campos = Object.values(data.detalles as Record<string, string>);
      if (campos.length > 0) return `${data.error ?? porDefecto}: ${campos.join(", ")}`;
    }
    return data?.error || porDefecto;
  } catch {
    return porDefecto;
  }
}
