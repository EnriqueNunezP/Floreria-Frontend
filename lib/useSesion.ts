"use client";

import { useEffect, useState } from "react";
import { CLAVE_SESION, EVENTO_SESION, obtenerSesion, SesionUsuario } from "./sesion";

/**
 * Hook React que entrega la sesión actual y se actualiza solo cuando
 * alguien inicia/cierra sesión (en esta u otra pestaña).
 * "cargada" indica si ya se leyó localStorage (evita parpadeos al recargar).
 */
export function useSesion() {
  const [sesion, setSesion] = useState<SesionUsuario | null>(null);
  const [cargada, setCargada] = useState(false);

  useEffect(() => {
    const actualizar = () => {
      setSesion(obtenerSesion());
      setCargada(true);
    };
    const alCambiarStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === CLAVE_SESION) actualizar();
    };

    actualizar();
    window.addEventListener(EVENTO_SESION, actualizar);
    window.addEventListener("storage", alCambiarStorage);
    // Revisa cada minuto si el token expiró para cerrar la sesión automáticamente
    const intervalo = window.setInterval(actualizar, 60 * 1000);

    return () => {
      window.removeEventListener(EVENTO_SESION, actualizar);
      window.removeEventListener("storage", alCambiarStorage);
      window.clearInterval(intervalo);
    };
  }, []);

  return { sesion, cargada };
}
