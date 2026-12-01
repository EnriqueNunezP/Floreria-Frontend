"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../../lib/api";
import { Categoria, Producto } from "../../lib/tipos";
import TarjetaProducto from "../../components/TarjetaProducto";

export default function ProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [filtro, setFiltro] = useState<number | "todas">("todas");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Ambas peticiones en paralelo: catálogo y categorías (GET públicos)
    Promise.all([apiFetch("/productos"), apiFetch("/categorias")])
      .then(async ([resProd, resCat]) => {
        if (!resProd.ok || !resCat.ok) throw new Error();
        setProductos(await resProd.json());
        setCategorias(await resCat.json());
      })
      .catch(() => setError("No se pudo cargar el catálogo. Verifica que el backend esté encendido."))
      .finally(() => setCargando(false));
  }, []);

  const visibles = useMemo(
    () => (filtro === "todas" ? productos : productos.filter((p) => p.categoria?.id === filtro)),
    [productos, filtro]
  );

  if (cargando) {
    return <p className="p-8 text-center text-zinc-400 text-lg">Cargando catálogo...</p>;
  }

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-1">Catálogo de Productos</h1>
            {error ? (
              <p className="text-red-400">{error}</p>
            ) : (
              <p className="text-zinc-400">Hay {visibles.length} productos disponibles en la florería.</p>
            )}
          </div>
          <div className="flex gap-3">
            <Link
              href="/productos/flores"
              className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-emerald-400 font-semibold px-4 py-2 rounded-lg text-sm transition"
            >
              Ver Solo Flores
            </Link>
            <Link
              href="/ofertas"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-lg text-sm transition"
            >
              Ver Ofertas con Bombones
            </Link>
          </div>
        </div>

        {categorias.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              type="button"
              onClick={() => setFiltro("todas")}
              className={`px-4 py-1.5 rounded-full text-sm border ${filtro === "todas" ? "bg-white text-black" : "border-zinc-700"}`}
            >
              Todas
            </button>
            {categorias.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setFiltro(c.id)}
                className={`px-4 py-1.5 rounded-full text-sm border ${filtro === c.id ? "bg-white text-black" : "border-zinc-700"}`}
              >
                {c.nombre}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {visibles.map((prod) => (
            <TarjetaProducto key={prod.id} producto={prod} />
          ))}
        </div>
      </div>
    </div>
  );
}
