"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "../../../lib/api";
import { agregarAlCarrito } from "../../../lib/carrito";
import { formatearPrecio, Producto } from "../../../lib/tipos";
import ImagenProducto from "../../../components/ImagenProducto";

export default function DetalleProducto() {
  const { slug } = useParams<{ slug: string }>();
  const [producto, setProducto] = useState<Producto | null>(null);
  const [estado, setEstado] = useState<"cargando" | "ok" | "no-existe" | "error">("cargando");
  const [cantidad, setCantidad] = useState(1);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    apiFetch(`/productos/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (res.status === 404 || res.status === 400) return setEstado("no-existe");
        if (!res.ok) return setEstado("error");
        setProducto(await res.json());
        setEstado("ok");
      })
      .catch(() => setEstado("error"));
  }, [slug]);

  if (estado === "cargando") return <p className="p-8 text-center text-zinc-400">Cargando producto...</p>;
  if (estado === "no-existe" || !producto) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold mb-2">Producto no encontrado</h1>
        <p className="text-zinc-400 mb-4">
          {estado === "error" ? "No se pudo conectar con el servidor." : "El producto que buscas no existe."}
        </p>
        <Link href="/productos" className="text-green-400 hover:underline">← Volver al catálogo</Link>
      </div>
    );
  }

  const sinStock = producto.stock <= 0;

  function agregar() {
    if (!producto) return;
    const ok = agregarAlCarrito(
      { id: producto.id, nombre: producto.nombre, precio: producto.precio, imagen: producto.imagen, stock: producto.stock },
      cantidad
    );
    setMensaje(ok ? "✓ Agregado al carrito" : "La cantidad supera el stock disponible");
  }

  return (
    <div className="p-8">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
        <ImagenProducto
          src={producto.imagen}
          alt={producto.nombre}
          className="w-full h-96 object-cover rounded-xl border border-zinc-800"
        />
        <div>
          <Link href="/productos" className="text-sm text-zinc-400 hover:text-white">← Volver al catálogo</Link>
          <p className="mt-4 text-xs uppercase font-semibold text-emerald-400 tracking-wider">
            {producto.categoria?.nombre ?? "General"}
          </p>
          <h1 className="text-3xl font-bold mt-1 mb-3">{producto.nombre}</h1>
          <p className="text-green-500 font-bold text-3xl mb-4">{formatearPrecio(producto.precio)}</p>
          <p className="text-zinc-300 mb-4">{producto.descripcion || "Sin descripción."}</p>
          <p className={`text-sm mb-6 ${sinStock ? "text-red-400" : "text-zinc-400"}`}>
            {sinStock ? "Producto agotado" : `${producto.stock} unidades disponibles`}
          </p>

          {!sinStock && (
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={producto.stock}
                value={cantidad}
                onChange={(e) => setCantidad(Math.max(1, Math.min(producto.stock, Number(e.target.value) || 1)))}
                className="w-20 p-2 rounded-md border border-zinc-700 bg-transparent"
                aria-label="Cantidad"
              />
              <button
                type="button"
                onClick={agregar}
                className="bg-white text-black font-semibold px-6 py-2 rounded-md hover:bg-zinc-200"
              >
                Añadir al carrito
              </button>
            </div>
          )}
          {mensaje && <p className="mt-3 text-sm text-emerald-400">{mensaje}</p>}
        </div>
      </div>
    </div>
  );
}
