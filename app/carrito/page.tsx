"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { guardarCarrito, ItemCarrito, totalCarrito } from "../../lib/carrito";
import { useCarrito } from "../../lib/useAlmacen";
import { formatearPrecio } from "../../lib/tipos";
import { useSesion } from "../../lib/useSesion";
import ImagenProducto from "../../components/ImagenProducto";

export default function CarritoPage() {
  const router = useRouter();
  const { sesion } = useSesion();
  const carrito = useCarrito();

  // Guardar emite un evento y useCarrito vuelve a leer el carrito actualizado
  const actualizar = (nuevo: ItemCarrito[]) => guardarCarrito(nuevo);

  const cambiarCantidad = (id: number, cantidad: number) => {
    actualizar(
      carrito.map((i) =>
        i.id === id ? { ...i, cantidad: Math.max(1, Math.min(i.stock ?? Infinity, cantidad)) } : i
      )
    );
  };

  const eliminarItem = (id: number) => actualizar(carrito.filter((i) => i.id !== id));

  const total = totalCarrito(carrito);
  const puedeComprar = !sesion || sesion.rol === "CLIENTE" || sesion.rol === "ADMIN";

  return (
    <div className="p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Carrito de Compras</h1>

        {carrito.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center">
            <p className="text-zinc-400 text-lg mb-4">Tu carrito está vacío.</p>
            <Link href="/productos" className="inline-block bg-white text-black font-semibold px-6 py-2 rounded-lg hover:bg-zinc-200 transition">
              Explorar Productos
            </Link>
          </div>
        ) : (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400 text-sm">
                    <th className="py-3 px-2">Imagen</th>
                    <th className="py-3 px-2">Nombre</th>
                    <th className="py-3 px-2">Precio</th>
                    <th className="py-3 px-2">Cantidad</th>
                    <th className="py-3 px-2">Subtotal</th>
                    <th className="py-3 px-2 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {carrito.map((item) => (
                    <tr key={item.id} className="text-sm">
                      <td className="py-4 px-2">
                        <div className="w-12 h-12 bg-zinc-800 rounded overflow-hidden">
                          <ImagenProducto src={item.imagen} alt={item.nombre} className="w-full h-full object-cover" />
                        </div>
                      </td>
                      <td className="py-4 px-2 font-semibold text-white">{item.nombre}</td>
                      <td className="py-4 px-2 text-zinc-300">{formatearPrecio(item.precio)}</td>
                      <td className="py-4 px-2">
                        <input
                          type="number"
                          min={1}
                          max={item.stock}
                          value={item.cantidad}
                          onChange={(e) => cambiarCantidad(item.id, Number(e.target.value) || 1)}
                          className="w-16 p-1 rounded border border-zinc-700 bg-transparent"
                          aria-label={`Cantidad de ${item.nombre}`}
                        />
                      </td>
                      <td className="py-4 px-2 font-bold text-white">{formatearPrecio(item.precio * item.cantidad)}</td>
                      <td className="py-4 px-2 text-right">
                        <button
                          onClick={() => eliminarItem(item.id)}
                          type="button"
                          className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-1.5 rounded transition"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 pt-6 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <Link href="/productos" className="text-zinc-400 hover:text-white text-sm transition">← Seguir Comprando</Link>

              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-6">
                  <span className="text-lg">
                    Total: <strong className="text-2xl text-white">{formatearPrecio(total)}</strong>
                  </span>
                  <button
                    onClick={() => router.push("/checkout")}
                    type="button"
                    disabled={!puedeComprar}
                    className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-black font-bold px-6 py-3 rounded-lg transition"
                  >
                    Proceder al Pago
                  </button>
                </div>
                {!sesion && <p className="text-xs text-zinc-400">Deberás iniciar sesión para finalizar la compra.</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
