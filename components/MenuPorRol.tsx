"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { cerrarSesion } from "../lib/sesion";
import { useSesion } from "../lib/useSesion";
import { EVENTO_CARRITO, obtenerCarrito } from "../lib/carrito";

/**
 * Menú principal. Los enlaces visibles dependen del rol:
 *  - Visitante: tienda + iniciar sesión / registrarse
 *  - CLIENTE:   tienda, carrito y "mis compras"
 *  - VENDEDOR:  solo Productos y Órdenes (no ve el resto de la tienda)
 *  - ADMIN:     tienda + panel de administración
 */
export default function MenuPorRol() {
  const router = useRouter();
  const { sesion, cargada } = useSesion();
  const [cantidadCarrito, setCantidadCarrito] = useState(0);

  useEffect(() => {
    const actualizar = () =>
      setCantidadCarrito(obtenerCarrito().reduce((acc, i) => acc + i.cantidad, 0));
    actualizar();
    window.addEventListener(EVENTO_CARRITO, actualizar);
    return () => window.removeEventListener(EVENTO_CARRITO, actualizar);
  }, []);

  function handleLogout() {
    cerrarSesion();
    router.push("/login");
  }

  const rol = sesion?.rol;
  const enlace = "hover:text-green-400 transition";

  const enlacesTienda = (
    <>
      <Link href="/" className={enlace}>Inicio</Link>
      <Link href="/productos" className={enlace}>Productos</Link>
      <Link href="/productos/flores" className={enlace}>Flores</Link>
      <Link href="/ofertas" className={enlace}>Ofertas</Link>
      <Link href="/blogs" className={enlace}>Blog</Link>
      <Link href="/nosotros" className={enlace}>Nosotros</Link>
      <Link href="/contacto" className={enlace}>Contacto</Link>
    </>
  );

  const enlaceCarrito = (
    <Link href="/carrito" className={enlace}>
      🛒 Carrito{cantidadCarrito > 0 && <span className="ml-1 rounded-full bg-green-600 px-2 text-xs text-white">{cantidadCarrito}</span>}
    </Link>
  );

  return (
    <header className="border-b border-zinc-800 bg-zinc-950 text-zinc-200">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3 text-sm font-medium">
        <Link href={rol === "VENDEDOR" ? "/admin/productos" : "/"} className="mr-2 text-base font-bold text-white">
          🌼 Margarita <span className="text-green-500">Florería</span>
        </Link>

        {cargada && rol !== "VENDEDOR" && enlacesTienda}

        {cargada && rol === "VENDEDOR" && (
          <>
            <Link href="/admin/productos" className={enlace}>📦 Productos</Link>
            <Link href="/admin/ordenes" className={enlace}>🧾 Órdenes</Link>
          </>
        )}

        <div className="ml-auto flex items-center gap-4">
          {cargada && !sesion && (
            <>
              {enlaceCarrito}
              <Link href="/registro" className={enlace}>Registrarse</Link>
              <Link href="/login" className="rounded-md bg-pink-600 px-3 py-1.5 text-white hover:bg-pink-700">
                Iniciar sesión
              </Link>
            </>
          )}

          {cargada && sesion && (
            <>
              {rol === "CLIENTE" && (
                <>
                  {enlaceCarrito}
                  <Link href="/mis-compras" className={enlace}>Mis compras</Link>
                </>
              )}
              {rol === "ADMIN" && (
                <>
                  {enlaceCarrito}
                  <Link href="/admin" className="rounded-md bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700">
                    Panel Admin
                  </Link>
                </>
              )}
              <span className="text-xs text-zinc-400">
                {sesion.nombre} <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono">{sesion.rol}</span>
              </span>
              <button type="button" onClick={handleLogout} className="text-red-400 hover:underline">
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
