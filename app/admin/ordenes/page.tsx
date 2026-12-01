"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "../../../lib/api";
import { Boleta, COLOR_ESTADO, formatearFecha, formatearPrecio } from "../../../lib/tipos";

/** Lista de órdenes (boletas). Visible para ADMIN y VENDEDOR. */
export default function OrdenesPage() {
  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/boletas")
      .then(async (res) => {
        if (!res.ok) throw new Error();
        setBoletas(await res.json());
      })
      .catch(() => setError("No se pudieron cargar las órdenes"))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">Órdenes</h1>
      <p className="text-xs text-zinc-500 mb-6">Boletas emitidas en la tienda, de la más reciente a la más antigua</p>
      {error && <p className="text-red-400 mb-4">{error}</p>}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-zinc-400 border-b border-zinc-800">
            <tr>
              <th className="p-3 text-left">N°</th>
              <th className="p-3 text-left">Fecha</th>
              <th className="p-3 text-left">Cliente</th>
              <th className="p-3 text-right">Productos</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3 text-left">Estado</th>
              <th className="p-3 text-right"></th>
            </tr>
          </thead>
          <tbody>
            {boletas.map((b) => (
              <tr key={b.id} className="border-b border-zinc-800 last:border-0">
                <td className="p-3 font-mono">#{b.id}</td>
                <td className="p-3">{formatearFecha(b.fechaEmision)}</td>
                <td className="p-3">{b.usuario ? `${b.usuario.nombre} (${b.usuario.email})` : "—"}</td>
                <td className="p-3 text-right">{b.detalles.reduce((acc, d) => acc + d.cantidad, 0)}</td>
                <td className="p-3 text-right">{formatearPrecio(b.total)}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-xs ${COLOR_ESTADO[b.estado]}`}>{b.estado}</span></td>
                <td className="p-3 text-right"><Link href={`/admin/ordenes/${b.id}`} className="text-blue-400 hover:underline">Ver detalle</Link></td>
              </tr>
            ))}
            {!cargando && boletas.length === 0 && (
              <tr><td colSpan={7} className="p-4 text-center text-zinc-500">Aún no hay órdenes.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
