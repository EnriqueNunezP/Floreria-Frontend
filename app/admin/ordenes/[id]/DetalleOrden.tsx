"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch, leerError } from "../../../../lib/api";
import { useSesion } from "../../../../lib/useSesion";
import { Boleta, EstadoBoleta, formatearFecha, formatearPrecio } from "../../../../lib/tipos";

/**
 * Detalle de una orden. ADMIN y VENDEDOR pueden verla;
 * solo ADMIN ve los botones para cambiar el estado o eliminarla.
 */
export default function DetalleOrden() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { sesion } = useSesion();
  const esAdmin = sesion?.rol === "ADMIN";
  const [boleta, setBoleta] = useState<Boleta | null>(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [version, setVersion] = useState(0);
  const cargar = () => setVersion((v) => v + 1);

  useEffect(() => {
    apiFetch(`/boletas/${encodeURIComponent(id)}`)
      .then(async (res) => {
        if (!res.ok) {
          setError(res.status === 404 ? "La orden no existe" : "Error al cargar la orden");
          return;
        }
        setBoleta(await res.json());
      })
      .catch(() => setError("No se pudo conectar con el backend"));
  }, [id, version]);

  async function cambiarEstado(estado: EstadoBoleta) {
    if (estado === "ANULADA" && !window.confirm("Al anular, el stock vuelve a los productos. ¿Continuar?")) return;
    const res = await apiFetch(`/boletas/${id}/estado`, { method: "PUT", body: JSON.stringify({ estado }) });
    setMensaje(res.ok ? `Estado cambiado a ${estado}` : await leerError(res));
    if (res.ok) cargar();
  }

  async function eliminar() {
    if (!window.confirm("¿Eliminar definitivamente esta orden?")) return;
    const res = await apiFetch(`/boletas/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/admin/ordenes");
    else setMensaje(await leerError(res));
  }

  if (error) return <p className="text-red-400">{error}</p>;
  if (!boleta) return <p className="text-zinc-400">Cargando orden...</p>;

  return (
    <div>
      <Link href="/admin/ordenes" className="text-sm text-zinc-400 hover:text-white">← Volver a órdenes</Link>
      <div className="flex flex-wrap items-center justify-between gap-4 mt-2 mb-6">
        <h1 className="text-2xl font-bold">Orden #{boleta.id}</h1>
        {esAdmin && boleta.estado !== "ANULADA" && (
          <div className="flex gap-2 text-sm">
            {boleta.estado !== "ENVIADA" && (
              <button type="button" onClick={() => cambiarEstado("ENVIADA")} className="bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded">Marcar enviada</button>
            )}
            <button type="button" onClick={() => cambiarEstado("ANULADA")} className="bg-amber-600 hover:bg-amber-700 px-3 py-1.5 rounded">Anular</button>
            <button type="button" onClick={eliminar} className="bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded">Eliminar</button>
          </div>
        )}
      </div>
      {mensaje && <p className="mb-4 text-sm text-amber-300">{mensaje}</p>}

      <div className="grid md:grid-cols-3 gap-4 mb-6 text-sm">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4"><p className="text-zinc-400">Fecha</p><p className="font-semibold">{formatearFecha(boleta.fechaEmision)}</p></div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4"><p className="text-zinc-400">Cliente</p><p className="font-semibold">{boleta.usuario?.nombre ?? "—"}</p><p className="text-zinc-500">{boleta.usuario?.email}</p></div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4"><p className="text-zinc-400">Estado</p><p className="font-semibold">{boleta.estado}</p></div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-zinc-400 border-b border-zinc-800">
            <tr><th className="p-3 text-left">Producto</th><th className="p-3 text-right">Precio unitario</th><th className="p-3 text-right">Cantidad</th><th className="p-3 text-right">Subtotal</th></tr>
          </thead>
          <tbody>
            {boleta.detalles.map((d) => (
              <tr key={d.id} className="border-b border-zinc-800">
                <td className="p-3">{d.producto?.nombre}</td>
                <td className="p-3 text-right">{formatearPrecio(d.precioUnitario)}</td>
                <td className="p-3 text-right">{d.cantidad}</td>
                <td className="p-3 text-right">{formatearPrecio(d.subtotal)}</td>
              </tr>
            ))}
            <tr><td colSpan={3} className="p-3 text-right font-bold">Total</td><td className="p-3 text-right font-bold">{formatearPrecio(boleta.total)}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
