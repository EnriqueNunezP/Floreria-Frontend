"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { RolUsuario } from "../lib/sesion";
import { useSesion } from "../lib/useSesion";

interface RutaProtegidaProps {
  rolesPermitidos: RolUsuario[];
  children: React.ReactNode;
}

/**
 * Envuelve páginas que requieren sesión y/o un rol específico.
 *  - Sin sesión (o token expirado)  -> redirige a /login?next=<ruta actual>
 *  - Con sesión pero rol no permitido -> redirige a /no-autorizado
 * El contenido protegido no se renderiza hasta confirmar el permiso.
 * (La seguridad real la aplica el backend: aunque alguien manipule el
 *  frontend, sin el rol correcto la API responde 403.)
 */
export default function RutaProtegida({ rolesPermitidos, children }: RutaProtegidaProps) {
  const router = useRouter();
  const { sesion, cargada } = useSesion();
  const permitido = !!sesion && rolesPermitidos.includes(sesion.rol);

  useEffect(() => {
    if (!cargada) return;
    if (!sesion) {
      const actual = window.location.pathname + window.location.search;
      router.replace(`/login?next=${encodeURIComponent(actual)}`);
    } else if (!rolesPermitidos.includes(sesion.rol)) {
      router.replace("/no-autorizado");
    }
  }, [cargada, sesion, rolesPermitidos, router]);

  if (!cargada || !permitido) {
    return <p className="p-6 text-center text-zinc-500">Verificando permisos...</p>;
  }

  return <>{children}</>;
}
