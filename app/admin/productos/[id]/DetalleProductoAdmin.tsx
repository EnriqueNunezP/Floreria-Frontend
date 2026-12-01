"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "../../../../lib/api";
import { formatearPrecio, Producto } from "../../../../lib/tipos";
import ImagenProducto from "../../../../components/ImagenProducto";

/** Detalle de producto para ADMIN y VENDEDOR. */
export default function DetalleProductoAdmin() {
  const { id } = useParams<{ id: string }>();
  const [producto, setProducto] = useState<Producto | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch(`/productos/${encodeURIComponent(id)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(res.status === 404 ? "El producto no existe" : "Error al cargar");
        setProducto(await res.json());
      })
      .catch((e: Error) => setError(e.message));
  }, [id]);

  if (error) return <p className="text-red-400">{error}</p>;
  if (!producto) return <p className="text-zinc-400">Cargando producto...</p>;

  const filas: [string, React.ReactNode][] = [
    ["ID", producto.id],
    ["Nombre", producto.nombre],
    ["Categoría", producto.categoria?.nombre ?? "—"],
    ["Precio", formatearPrecio(producto.precio)],
    ["Stock", producto.stock],
    ["Descripción", producto.descripcion || "—"],
  ];

  return (
    <div>
      <Link href="/admin/productos" className="text-sm text-zinc-400 hover:text-white">← Volver a productos</Link>
      <h1 className="text-2xl font-bold mt-2 mb-6">Detalle del producto</h1>
      <div className="grid md:grid-cols-[280px_1fr] gap-6 bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <ImagenProducto src={producto.imagen} alt={producto.nombre} className="w-full h-64 object-cover rounded-lg" />
        <dl className="grid grid-cols-[120px_1fr] gap-y-3 text-sm">
          {filas.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-zinc-400">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
