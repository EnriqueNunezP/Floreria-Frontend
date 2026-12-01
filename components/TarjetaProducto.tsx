"use client";

import Link from "next/link";
import { useState } from "react";
import { agregarAlCarrito } from "../lib/carrito";
import { formatearPrecio, Producto } from "../lib/tipos";
import ImagenProducto from "./ImagenProducto";

export default function TarjetaProducto({ producto }: { producto: Producto }) {
  const [mensaje, setMensaje] = useState("");
  const sinStock = producto.stock <= 0;

  function agregar() {
    const ok = agregarAlCarrito({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      stock: producto.stock,
    });
    setMensaje(ok ? "✓ Agregado al carrito" : "No hay más stock disponible");
    setTimeout(() => setMensaje(""), 2000);
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex flex-col justify-between overflow-hidden">
      <Link href={`/productos/${producto.id}`}>
        <div className="h-48 w-full bg-zinc-800 rounded-md overflow-hidden mb-4">
          <ImagenProducto
            src={producto.imagen}
            alt={producto.nombre}
            className="w-full h-full object-cover hover:scale-105 transition duration-300"
          />
        </div>
        <span className="text-xs uppercase font-semibold text-emerald-400 tracking-wider">
          {producto.categoria?.nombre ?? "General"}
        </span>
        <h2 className="text-lg font-bold text-white mt-1 mb-1 hover:underline">{producto.nombre}</h2>
        <p className="text-green-500 font-bold text-xl">{formatearPrecio(producto.precio)}</p>
        <p className={`text-xs mb-4 ${sinStock ? "text-red-400" : "text-zinc-400"}`}>
          {sinStock ? "Sin stock" : `Stock: ${producto.stock}`}
        </p>
      </Link>

      <button
        onClick={agregar}
        type="button"
        disabled={sinStock}
        className="w-full bg-white hover:bg-zinc-200 disabled:bg-zinc-700 disabled:text-zinc-400 text-black text-sm font-semibold py-2 rounded-md transition"
      >
        {sinStock ? "Agotado" : "Añadir al Carrito"}
      </button>
      {mensaje && <p className="text-xs text-center mt-2 text-emerald-400">{mensaje}</p>}
    </div>
  );
}
