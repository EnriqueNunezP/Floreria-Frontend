"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { obtenerSesion, RolUsuario } from "../lib/sesion";

interface RutaProtegidaProps {
  rolesPermitidos: RolUsuario[];
  children: React.ReactNode;
}

export default function RutaProtegida({
  rolesPermitidos,
  children,
}: RutaProtegidaProps) {
  const router = useRouter();
  const [autorizado, setAutorizado] = useState(false);

  useEffect(() => {
    const sesion = obtenerSesion();

    if (!sesion) {
      router.replace("/login");
      return;
    }

    if (!rolesPermitidos.includes(sesion.rol)) {
      router.replace("/productos");
      return;
    }

    setAutorizado(true);
  }, [rolesPermitidos, router]);

  if (!autorizado) {
    return <p className="p-6 text-center">Verificando permisos...</p>;
  }

  return <>{children}</>;
}