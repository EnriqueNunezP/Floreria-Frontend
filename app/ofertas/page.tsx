"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "../../lib/api";

interface CategoriaObj {
  nombre?: string;
}

interface ProductoOferta {
  id: string | number;
  nombre?: string;
  descripcion?: string;
  precio?: number;
  imagen?: string;
  categoria?: string | CategoriaObj;
}

export default function OfertasPage() {
  const router = useRouter();
  const [ofertas, setOfertas] = useState<ProductoOferta[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    apiFetch("/productos")
      .then((res) => {
        if (!res.ok) throw new Error("Error al consultar ofertas");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          const listaOfertas = data.filter((item) => {
            const cat =
              typeof item.categoria === "object" && item.categoria !== null
                ? item.categoria.nombre
                : item.categoria || "";
            return (
              cat.toLowerCase() === "ofertas" ||
              (item.nombre || "").toLowerCase().includes("bombones")
            );
          });
          setOfertas(listaOfertas);
        }
        setCargando(false);
      })
      .catch((err) => {
        console.error("Error al cargar las ofertas:", err);
        setCargando(false);
      });
  }, []);

  const agregarAlCarrito = (prod: ProductoOferta) => {
    const titulo = prod.nombre || "Pack Oferta";
    const precio = Number(prod.precio ?? 0);
    const imagen = prod.imagen || "";

    const carritoGuardado = JSON.parse(localStorage.getItem("carrito") || "[]");
    const existe = carritoGuardado.find((item: any) => String(item.id) === String(prod.id));

    const nuevoCarrito = existe
      ? carritoGuardado.map((item: any) =>
          String(item.id) === String(prod.id)
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      : [...carritoGuardado, { id: prod.id, nombre: titulo, precio, cantidad: 1, image: imagen }];

    localStorage.setItem("carrito", JSON.stringify(nuevoCarrito));
    window.dispatchEvent(new Event("carritoActualizado"));
    router.push("/carrito");
  };

  if (cargando) {
    return (
      <div className="min-h-screen bg-black text-white p-8 flex items-center justify-center font-sans">
        <p className="text-zinc-400 text-lg">Cargando ofertas especiales...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">
            Ofertas: Flores con <span className="text-emerald-500">Bombones</span>
          </h1>
          <p className="text-zinc-400 text-lg">
            Packs promocionales que combinan flores frescas con bombones artesanales.
          </p>
        </div>

        {ofertas.length === 0 ? (
          <div className="text-center py-16 bg-zinc-950 border border-zinc-800 rounded-xl">
            <p className="text-zinc-400 text-lg mb-4">
              Por el momento no hay packs en oferta disponibles.
            </p>
            <Link
              href="/productos"
              className="inline-block bg-white text-black font-semibold px-6 py-2.5 rounded-lg hover:bg-zinc-200 transition"
            >
              Ver todos los productos
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ofertas.map((of) => (
              <div
                key={of.id}
                className="bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 rounded-xl overflow-hidden flex flex-col justify-between transition shadow-lg"
              >
                <div>
                  <div className="h-56 w-full bg-zinc-800 overflow-hidden">
                    <img
                      src={of.imagen || "/logom.jpg"}
                      alt={of.nombre || "Oferta floral"}
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.src.endsWith("/logom.jpg")) img.src = "/logom.jpg";
                      }}
                      className="w-full h-full object-cover hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="p-6">
                    <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold text-xs uppercase px-3 py-1 rounded-full">
                      Promo Flores + Bombones
                    </span>
                    <h2 className="text-2xl font-bold text-white mt-3 mb-2">
                      {of.nombre}
                    </h2>
                    <p className="text-sm text-zinc-400 mb-4">
                      {of.descripcion || "Ramo seleccionado con agregado de bombones."}
                    </p>
                    <p className="text-2xl font-extrabold text-emerald-400">
                      ${Number(of.precio ?? 0).toLocaleString("es-CL")}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => agregarAlCarrito(of)}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold py-2.5 rounded-lg transition"
                  >
                    Seleccionar Oferta
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}