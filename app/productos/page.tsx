"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "../../lib/api";

interface CategoriaObj {
  nombre?: string;
}

interface ProductoType {
  id: string | number;
  nombre?: string;
  title?: string;
  name?: string;
  categoria?: string | CategoriaObj;
  category?: string;
  precio?: number;
  price?: number;
  imagen?: string;
  image?: string;
}

export default function ProductosPage() {
  const router = useRouter();
  const [productos, setProductos] = useState<ProductoType[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    apiFetch("/productos")
      .then((res) => {
        if (!res.ok) throw new Error("Error al consultar backend");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setProductos(data);
        }
        setCargando(false);
      })
      .catch(() => {
        fetch("http://localhost:8080/api/v1/productos")
          .then((res) => res.json())
          .then((data) => {
            if (Array.isArray(data)) {
              setProductos(data);
            }
            setCargando(false);
          })
          .catch((err) => {
            console.error("Error al cargar productos:", err);
            setCargando(false);
          });
      });
  }, []);

  const agregarAlCarrito = (prod: ProductoType) => {
    const titulo = prod.nombre || prod.title || prod.name || "Producto sin nombre";
    const precio = Number(prod.precio ?? prod.price ?? 0);
    const imagen = prod.imagen || prod.image || "";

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
      <div className="min-h-screen bg-black text-white p-8 flex items-center justify-center">
        <p className="text-zinc-400 text-lg">Cargando catálogo...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">Catálogo de Productos</h1>
            <p className="text-zinc-400">
              Hay {productos.length} productos disponibles en la florería.
            </p>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {productos.map((prod) => {
            const titulo = prod.nombre || prod.title || prod.name || "Producto sin nombre";
            const precio = Number(prod.precio ?? prod.price ?? 0);
            const categoriaNombre =
              typeof prod.categoria === "object" && prod.categoria !== null
                ? prod.categoria.nombre
                : prod.categoria;
            const categoria = categoriaNombre || prod.category || "General";
            const imagenUrl = prod.imagen || prod.image || "/logom.jpg";

            return (
              <div
                key={prod.id}
                className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="h-48 w-full bg-zinc-800 rounded-md overflow-hidden mb-4">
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
                  <span className="text-xs uppercase font-semibold text-emerald-400 tracking-wider">
                    {categoria}
                  </span>
                  <h2 className="text-lg font-bold text-white mt-1 mb-2">{titulo}</h2>
                  <p className="text-green-500 font-bold text-xl mb-4">
                    ${precio.toLocaleString("es-CL")}
                  </p>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => agregarAlCarrito(prod)}
                    type="button"
                    className="w-full bg-white hover:bg-zinc-200 text-black text-sm font-semibold py-2 rounded-md transition"
                  >
                    Añadir al Carrito
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}