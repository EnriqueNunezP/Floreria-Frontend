"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import RutaProtegida from "../../components/RutaProtegida";
import { apiFetch, leerError } from "../../lib/api";
import { totalCarrito, vaciarCarrito } from "../../lib/carrito";
import { useCarrito } from "../../lib/useAlmacen";
import { Boleta, formatearPrecio } from "../../lib/tipos";

function Checkout() {
  const router = useRouter();
  const carrito = useCarrito();
  const [enviando, setEnviando] = useState(false);
  const [formData, setFormData] = useState({ nombre: "", apellidos: "", direccion: "", region: "", comuna: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  /**
   * Envía la compra al backend (POST /api/v1/boletas) con el token JWT.
   * Solo se envían id y cantidad: el backend calcula precios, total y descuenta stock.
   */
  async function confirmarCompra(e: React.FormEvent) {
    e.preventDefault();
    if (carrito.length === 0) return;
    setEnviando(true);
    try {
      const res = await apiFetch("/boletas", {
        method: "POST",
        body: JSON.stringify({
          items: carrito.map((i) => ({ productoId: i.id, cantidad: i.cantidad })),
        }),
      });
      if (!res.ok) {
        const mensaje = await leerError(res, "No se pudo procesar la compra");
        router.push(`/checkout/error?motivo=${encodeURIComponent(mensaje)}`);
        return;
      }
      const boleta: Boleta = await res.json();
      vaciarCarrito();
      router.push(`/checkout/exito?id=${boleta.id}&total=${boleta.total}`);
    } catch {
      router.push(`/checkout/error?motivo=${encodeURIComponent("No se pudo conectar con el servidor")}`);
    } finally {
      setEnviando(false);
    }
  }

  const input = "p-2 border border-zinc-700 rounded-md bg-transparent";

  if (carrito.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-zinc-400 mb-4">No hay productos en el carrito.</p>
        <Link href="/productos" className="text-green-400 hover:underline">Ir al catálogo</Link>
      </div>
    );
  }

  return (
    <div className="p-8">
      <main className="max-w-4xl mx-auto grid md:grid-cols-[1fr_320px] gap-6">
        <form onSubmit={confirmarCompra} className="space-y-4 bg-zinc-900 p-6 rounded-lg border border-zinc-800">
          <h1 className="text-2xl font-bold mb-2">Finalizar Compra</h1>
          <h2 className="text-lg font-semibold border-b border-zinc-800 pb-2">Información de Envío</h2>

          <div className="grid grid-cols-2 gap-4">
            <input type="text" name="nombre" placeholder="Nombre" value={formData.nombre} onChange={handleChange} className={input} required />
            <input type="text" name="apellidos" placeholder="Apellidos" value={formData.apellidos} onChange={handleChange} className={input} required />
          </div>
          <input type="text" name="direccion" placeholder="Dirección / Calle y Número" value={formData.direccion} onChange={handleChange} className={`w-full ${input}`} required />
          <div className="grid grid-cols-2 gap-4">
            <input type="text" name="region" placeholder="Región" value={formData.region} onChange={handleChange} className={input} required />
            <input type="text" name="comuna" placeholder="Comuna" value={formData.comuna} onChange={handleChange} className={input} required />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-medium py-3 rounded-md transition"
          >
            {enviando ? "Procesando compra..." : `Pagar ${formatearPrecio(totalCarrito(carrito))}`}
          </button>
        </form>

        <aside className="bg-zinc-900 p-6 rounded-lg border border-zinc-800 h-fit">
          <h2 className="font-semibold mb-4">Resumen</h2>
          <ul className="space-y-2 text-sm">
            {carrito.map((i) => (
              <li key={i.id} className="flex justify-between gap-2">
                <span>{i.cantidad} × {i.nombre}</span>
                <span>{formatearPrecio(i.precio * i.cantidad)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 pt-4 border-t border-zinc-800 flex justify-between font-bold">
            <span>Total</span>
            <span>{formatearPrecio(totalCarrito(carrito))}</span>
          </p>
        </aside>
      </main>
    </div>
  );
}

export default function CheckoutPage() {
  // Comprar requiere sesión: CLIENTE o ADMIN (el VENDEDOR no compra)
  return (
    <RutaProtegida rolesPermitidos={["CLIENTE", "ADMIN"]}>
      <Checkout />
    </RutaProtegida>
  );
}
