"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "../../../lib/api";
import { Producto } from "../../../lib/tipos";
import TarjetaProducto from "../../../components/TarjetaProducto";

export default function FloresPage() {
  const [flores, setFlores] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    apiFetch("/productos")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Producto[]) =>
        setFlores(data.filter((p) => (p.categoria?.nombre ?? "").toLowerCase() === "flores"))
      )
      .catch(() => setFlores([]))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) {
    return <p className="p-8 text-center text-zinc-400 text-lg">Cargando flores...</p>;
  }

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">
            Nuestras <span className="text-green-500">Flores</span>
          </h1>
          <p className="text-zinc-400">Catálogo exclusivo de flores frescas y ramos clásicos.</p>
        </div>
        {flores.length === 0 ? (
          <p className="text-center text-zinc-400">No hay flores disponibles en este momento.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {flores.map((p) => (
              <TarjetaProducto key={p.id} producto={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
