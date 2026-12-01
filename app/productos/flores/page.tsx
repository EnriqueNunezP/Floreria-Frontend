"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../../lib/api";

interface CategoriaObj {
  nombre?: string;
}

interface ProductoType {
  id: string | number;
  nombre?: string;
  name?: string;
  categoria?: string | CategoriaObj;
  category?: string;
  precio?: number;
  price?: number;
  imagen?: string;
  image?: string;
  descripcion?: string;
}

export default function FloresPage() {
  const router = useRouter();
  const [flores, setFlores] = useState<ProductoType[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    apiFetch("/productos")
      .then((res) => {
        if (!res.ok) throw new Error("Error al consultar productos");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          const listaFlores = data.filter((item) => {
            const cat =
              typeof item.categoria === "object" && item.categoria !== null
                ? item.categoria.nombre
                : item.categoria || item.category || "";
            return cat.toLowerCase() === "flores";
          });
          setFlores(listaFlores);
        }
        setCargando(false);
      })
      .catch((err) => {
        console.error("Error al obtener las flores:", err);
        setCargando(false);
      });
  }, []);

  const agregarAlCarrito = (flor: ProductoType) => {
    const titulo = flor.nombre || flor.name || "Flor";
    const precio = Number(flor.precio ?? flor.price ?? 0);
    const imagen = flor.imagen || flor.image || "";

    const carritoGuardado = JSON.parse(localStorage.getItem("carrito") || "[]");
    const existe = carritoGuardado.find((item: any) => String(item.id) === String(flor.id));

    const nuevoCarrito = existe
      ? carritoGuardado.map((item: any) =>
          String(item.id) === String(flor.id)
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      : [...carritoGuardado, { id: flor.id, nombre: titulo, precio, cantidad: 1, image: imagen }];

    localStorage.setItem("carrito", JSON.stringify(nuevoCarrito));
    window.dispatchEvent(new Event("carritoActualizado"));
    router.push("/carrito");
  };

  if (cargando) {
    return (
      <div className="min-h-screen bg-black text-white p-8 flex items-center justify-center font-sans">
        <p className="text-zinc-400 text-lg">Cargando flores...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">
            Nuestras <span className="text-emerald-500">Flores</span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-xl mx-auto">
            Catálogo exclusivo de flores frescas y ramos clásicos.
          </p>
        </div>

        {flores.length === 0 ? (
          <p className="text-center text-zinc-400">
            No hay flores disponibles por el momento.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {flores.map((flor) => {
              const titulo = flor.nombre || flor.name || "Flor";
              const precio = Number(flor.precio ?? flor.price ?? 0);
              const imagenUrl = flor.imagen || flor.image || "/logom.jpg";
              const descripcion =
                flor.descripcion ||
                "Hermosa flor de la mejor calidad para regalar en cualquier momento especial.";

              return (
                <div
                  key={flor.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col justify-between shadow-lg"
                >
                  <div>
                    <div className="h-56 w-full bg-zinc-800 overflow-hidden">
                      <img
                        src={imagenUrl}
                        alt={titulo}
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.src.endsWith("/logom.jpg")) img.src = "/logom.jpg";
                        }}
                        className="w-full h-full object-cover hover:scale-105 transition duration-300"
                      />
                    </div>
                    <div className="p-5">
                      <span className="text-xs uppercase font-semibold text-emerald-400 tracking-wider">
                        Solo Flores
                      </span>
                      <h2 className="text-xl font-bold text-white mt-1 mb-2">{titulo}</h2>
                      <p className="text-sm text-zinc-400 mb-4">{descripcion}</p>
                      <p className="text-emerald-400 font-bold text-xl">
                        ${precio.toLocaleString("es-CL")}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <button
                      type="button"
                      onClick={() => agregarAlCarrito(flor)}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold py-2.5 rounded-lg transition"
                    >
                      Añadir al Carrito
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