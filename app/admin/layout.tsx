"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname, useRouter } from "next/navigation";
import RutaProtegida from "../../components/RutaProtegida";
import { cerrarSesion, RolUsuario } from "../../lib/sesion";
import { useSesion } from "../../lib/useSesion";

interface EnlaceMenu {
  href: string;
  texto: string;
  roles: RolUsuario[];
}

/** Cada opción del menú declara qué roles pueden verla. */
const ENLACES: EnlaceMenu[] = [
  { href: "/admin", texto: "📊 Dashboard", roles: ["ADMIN"] },
  { href: "/admin/productos", texto: "📦 Productos", roles: ["ADMIN", "VENDEDOR"] },
  { href: "/admin/categorias", texto: "📑 Categorías", roles: ["ADMIN"] },
  { href: "/admin/ordenes", texto: "🧾 Órdenes", roles: ["ADMIN", "VENDEDOR"] },
  { href: "/admin/usuarios", texto: "👥 Usuarios", roles: ["ADMIN"] },
];

function MenuLateral({ rol }: { rol: RolUsuario }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1 text-sm">
      {ENLACES.filter((e) => e.roles.includes(rol)).map((e) => {
        const activo = e.href === "/admin" ? pathname === "/admin" : pathname.startsWith(e.href);
        return (
          <Link
            key={e.href}
            href={e.href}
            className={`block px-3 py-2 rounded-lg transition ${
              activo ? "bg-blue-600 text-white font-medium" : "text-zinc-400 hover:bg-zinc-800"
            }`}
          >
            {e.texto}
          </Link>
        );
      })}
    </nav>
  );
}

function MenuLateralEstatico({ rol }: { rol: RolUsuario }) {
  return (
    <nav className="space-y-1 text-sm">
      {ENLACES.filter((e) => e.roles.includes(rol)).map((e) => (
        <Link key={e.href} href={e.href} className="block px-3 py-2 rounded-lg text-zinc-400">
          {e.texto}
        </Link>
      ))}
    </nav>
  );
}

function PanelAdmin({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { sesion } = useSesion();
  if (!sesion) return null;
  const esAdmin = sesion.rol === "ADMIN";

  return (
    <div className="flex min-h-[calc(100vh-57px)] bg-zinc-950 text-zinc-100">
      <aside className="w-60 shrink-0 bg-zinc-900 border-r border-zinc-800 flex flex-col justify-between p-4">
        <div>
          <div className="font-bold text-lg mb-1 px-3">Margarita {esAdmin ? "Admin" : "Vendedor"}</div>
          <p className="text-xs text-zinc-500 mb-6 px-3">{sesion.email}</p>
          <Suspense fallback={<MenuLateralEstatico rol={sesion.rol} />}>
            <MenuLateral rol={sesion.rol} />
          </Suspense>
        </div>
        <div className="space-y-2 pt-4 border-t border-zinc-800">
          {esAdmin && (
            <Link href="/productos" className="block text-center w-full bg-zinc-800 hover:bg-zinc-700 py-2 rounded-lg text-sm font-semibold">
              🏪 Ver tienda
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              cerrarSesion();
              router.push("/login");
            }}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-sm font-semibold"
          >
            🚪 Cerrar sesión
          </button>
        </div>
      </aside>
      <section className="flex-1 p-8 overflow-x-auto">{children}</section>
    </div>
  );
}

/** Todo /admin/* requiere ADMIN o VENDEDOR. Las páginas solo-ADMIN agregan su propia restricción. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RutaProtegida rolesPermitidos={["ADMIN", "VENDEDOR"]}>
      <PanelAdmin>{children}</PanelAdmin>
    </RutaProtegida>
  );
}
