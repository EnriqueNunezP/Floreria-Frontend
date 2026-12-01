"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { obtenerSesion, cerrarSesion, SesionUsuario } from "../lib/sesion";

export default function MenuPorRol() {
  const router = useRouter();
  const [sesion, setSesion] = useState<SesionUsuario | null>(null);

  useEffect(() => {
    setSesion(obtenerSesion());
  }, []);

  function handleLogout() {
    cerrarSesion();
    setSesion(null);
    router.push("/login");
  }

  if (!sesion) {
    return (
      <nav className="flex items-center gap-4 px-6 py-3 border-b bg-white dark:bg-zinc-900">
        <Link href="/productos" className="hover:underline">Tienda</Link>
        <Link href="/login" className="ml-auto font-medium text-pink-600 hover:underline">
          Iniciar Sesión
        </Link>
      </nav>
    );
  }

  return (
    <nav className="flex items-center gap-4 px-6 py-3 border-b bg-white dark:bg-zinc-900">
      <span className="text-sm font-semibold">
        {sesion.nombre} ({sesion.rol})
      </span>

      {sesion.rol === "CLIENTE" && (
        <>
          <Link href="/productos" className="hover:underline">Tienda</Link>
          <Link href="/carrito" className="hover:underline">Carrito</Link>
        </>
      )}

      {sesion.rol === "VENDEDOR" && (
        <>
          <Link href="/productos" className="hover:underline">Productos</Link>
          <Link href="/admin#ordenes" className="hover:underline">Órdenes</Link>
        </>
      )}

      {sesion.rol === "ADMIN" && (
        <>
          <Link href="/productos" className="hover:underline">Tienda</Link>
          <Link href="/admin" className="hover:underline">Panel Admin</Link>
          <Link href="/carrito" className="hover:underline">Carrito</Link>
        </>
      )}

      <button
        type="button"
        onClick={handleLogout}
        className="ml-auto text-sm text-red-600 hover:underline"
      >
        Cerrar sesión
      </button>
    </nav>
  );
}