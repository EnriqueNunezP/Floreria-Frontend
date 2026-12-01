"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api";
import { agregarAlCarrito } from "../../lib/carrito";
import { formatearPrecio, Producto } from "../../lib/tipos";
import ImagenProducto from "../../components/ImagenProducto";

/** Packs de flores + bombones: productos de la categoría "Ofertas" (GET /productos). */
export default function OfertasPage() {
  const router = useRouter();
  const [ofertas, setOfertas] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    apiFetch("/productos")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data: Producto[]) =>
        setOfertas(
          data.filter(
            (p) =>
              (p.categoria?.nombre ?? "").toLowerCase() === "ofertas" ||
              p.nombre.toLowerCase().includes("bombones")
          )
        )
      )
      .catch(() => setOfertas([]))
      .finally(() => setCargando(false));
  }, []);

  function seleccionar(p: Producto) {
    const ok = agregarAlCarrito({ id: p.id, nombre: p.nombre, precio: p.precio, imagen: p.imagen, stock: p.stock });
    if (ok) router.push("/carrito");
    else setMensaje(`No hay más stock disponible de "${p.nombre}"`);
  }

  if (cargando) {
    return <p className="p-8 text-center text-zinc-400 text-lg">Cargando ofertas especiales...</p>;
  }

  return (
    <div className="p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">
            Ofertas: Flores con <span className="text-emerald-500">Bombones</span>
          </h1>
          <p className="text-zinc-400 text-lg">
            Packs promocionales que combinan flores frescas con bombones artesanales.
          </p>
        </div>

        {mensaje && <p className="mb-6 text-center text-sm text-amber-300">{mensaje}</p>}

        {ofertas.length === 0 ? (
          <div className="text-center py-16 bg-zinc-950 border border-zinc-800 rounded-xl">
            <p className="text-zinc-400 text-lg mb-4">Por el momento no hay packs en oferta disponibles.</p>
            <Link href="/productos" className="inline-block bg-white text-black font-semibold px-6 py-2.5 rounded-lg hover:bg-zinc-200 transition">
              Ver todos los productos
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ofertas.map((of) => {
              const sinStock = of.stock <= 0;
              return (
                <div
                  key={of.id}
                  className="bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 rounded-xl overflow-hidden flex flex-col justify-between transition shadow-lg"
                >
                  <Link href={`/productos/${of.id}`}>
                    <div className="h-56 w-full bg-zinc-800 overflow-hidden">
                      <ImagenProducto
                        src={of.imagen}
                        alt={of.nombre}
                        className="w-full h-full object-cover hover:scale-105 transition duration-300"
                      />
                    </div>
                    <div className="p-6">
                      <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold text-xs uppercase px-3 py-1 rounded-full">
                        Promo Flores + Bombones
                      </span>
                      <h2 className="text-2xl font-bold text-white mt-3 mb-2 hover:underline">{of.nombre}</h2>
                      <p className="text-sm text-zinc-400 mb-4">{of.descripcion || "Ramo seleccionado con agregado de bombones."}</p>
                      <p className="text-2xl font-extrabold text-emerald-400">{formatearPrecio(of.precio)}</p>
                      <p className={`text-xs mt-1 ${sinStock ? "text-red-400" : "text-zinc-500"}`}>
                        {sinStock ? "Agotado" : `Stock: ${of.stock}`}
                      </p>
                    </div>
                  </Link>
                  <div className="px-6 pb-6">
                    <button
                      type="button"
                      disabled={sinStock}
                      onClick={() => seleccionar(of)}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-700 disabled:text-zinc-400 text-black font-semibold py-2.5 rounded-lg transition"
                    >
                      {sinStock ? "Agotado" : "Seleccionar Oferta"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
