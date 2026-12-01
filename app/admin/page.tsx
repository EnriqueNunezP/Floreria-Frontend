"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RutaProtegida from "../../components/RutaProtegida";
import { apiFetch } from "../../lib/api";
import { Boleta, formatearFecha, formatearPrecio, Producto, Usuario } from "../../lib/tipos";

/** Dashboard con datos reales del backend (solo ADMIN). */
function Dashboard() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([apiFetch("/productos"), apiFetch("/boletas"), apiFetch("/usuarios")])
      .then(async ([p, b, u]) => {
        if (!p.ok || !b.ok || !u.ok) throw new Error();
        setProductos(await p.json());
        setBoletas(await b.json());
        setUsuarios(await u.json());
      })
      .catch(() => setError("No se pudieron cargar las estadísticas"));
  }, []);

  const vigentes = boletas.filter((b) => b.estado !== "ANULADA");
  const ventas = vigentes.reduce((acc, b) => acc + b.total, 0);
  const sinStock = productos.filter((p) => p.stock <= 0).length;

  const tarjetas = [
    { titulo: "Ventas", valor: formatearPrecio(ventas), nota: `${vigentes.length} boletas vigentes`, color: "bg-blue-600", href: "/admin/ordenes" },
    { titulo: "Productos", valor: productos.length, nota: `${sinStock} sin stock`, color: "bg-emerald-600", href: "/admin/productos" },
    { titulo: "Usuarios", valor: usuarios.length, nota: `${usuarios.filter((u) => u.rol === "CLIENTE").length} clientes`, color: "bg-amber-500", href: "/admin/usuarios" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="text-xs text-zinc-500 mb-6">Resumen en tiempo real desde la base de datos</p>
      {error && <p className="text-red-400 mb-4">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {tarjetas.map((t) => (
          <Link key={t.titulo} href={t.href} className={`p-6 ${t.color} text-white rounded-xl shadow-sm hover:opacity-90`}>
            <h3 className="text-lg font-semibold">{t.titulo}</h3>
            <p className="text-3xl font-bold mt-2">{t.valor}</p>
            <p className="text-xs mt-4 opacity-80">{t.nota}</p>
          </Link>
        ))}
      </div>

      <h2 className="text-lg font-semibold mb-3">Últimas órdenes</h2>
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-zinc-400 border-b border-zinc-800">
            <tr><th className="p-3 text-left">N°</th><th className="p-3 text-left">Cliente</th><th className="p-3 text-left">Fecha</th><th className="p-3 text-left">Estado</th><th className="p-3 text-right">Total</th></tr>
          </thead>
          <tbody>
            {boletas.slice(0, 5).map((b) => (
              <tr key={b.id} className="border-b border-zinc-800 last:border-0">
                <td className="p-3"><Link href={`/admin/ordenes/${b.id}`} className="text-blue-400 hover:underline">#{b.id}</Link></td>
                <td className="p-3">{b.usuario?.nombre ?? "—"}</td>
                <td className="p-3">{formatearFecha(b.fechaEmision)}</td>
                <td className="p-3">{b.estado}</td>
                <td className="p-3 text-right">{formatearPrecio(b.total)}</td>
              </tr>
            ))}
            {boletas.length === 0 && (
              <tr><td colSpan={5} className="p-4 text-center text-zinc-500">Aún no hay órdenes.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <RutaProtegida rolesPermitidos={["ADMIN"]}>
      <Dashboard />
    </RutaProtegida>
  );
}
