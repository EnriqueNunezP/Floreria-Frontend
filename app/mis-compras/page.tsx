"use client";

import { useEffect, useState } from "react";
import RutaProtegida from "../../components/RutaProtegida";
import { apiFetch } from "../../lib/api";
import { Boleta, formatearFecha, formatearPrecio } from "../../lib/tipos";

function MisCompras() {
  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/boletas/mis-boletas")
      .then(async (res) => {
        if (!res.ok) throw new Error();
        setBoletas(await res.json());
      })
      .catch(() => setError("No se pudieron cargar tus compras"))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <p className="p-8 text-center text-zinc-400">Cargando tus compras...</p>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Mis compras</h1>
      {error && <p className="text-red-400">{error}</p>}
      {!error && boletas.length === 0 && <p className="text-zinc-400">Aún no has realizado compras.</p>}
      <div className="space-y-4">
        {boletas.map((b) => (
          <div key={b.id} className="bg-zinc-900 border border-zinc-800 rounded-lg p-5">
            <div className="flex flex-wrap justify-between gap-2 mb-3">
              <span className="font-bold">Boleta #{b.id}</span>
              <span className="text-sm text-zinc-400">{formatearFecha(b.fechaEmision)}</span>
              <span className="text-xs rounded bg-zinc-800 px-2 py-1">{b.estado}</span>
            </div>
            <ul className="text-sm text-zinc-300 space-y-1">
              {b.detalles.map((d) => (
                <li key={d.id} className="flex justify-between">
                  <span>{d.cantidad} × {d.producto?.nombre}</span>
                  <span>{formatearPrecio(d.subtotal)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 pt-3 border-t border-zinc-800 text-right font-bold">Total: {formatearPrecio(b.total)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MisComprasPage() {
  return (
    <RutaProtegida rolesPermitidos={["CLIENTE", "ADMIN"]}>
      <MisCompras />
    </RutaProtegida>
  );
}
