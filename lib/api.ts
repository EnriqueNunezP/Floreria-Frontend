import { obtenerSesion } from "./sesion";

const API_BASE_URL = "http://localhost:8080/api/v1";

export async function apiFetch(ruta: string, opciones: RequestInit = {}) {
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

  return respuesta;
}