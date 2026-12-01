"use client";

import Link from "next/link";
import { useParametroUrl } from "../../../lib/useAlmacen";
import { formatearPrecio } from "../../../lib/tipos";

export default function PagoExitosoPage() {
  const datos = { id: useParametroUrl("id"), total: useParametroUrl("total") };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-zinc-900 border border-green-500 rounded-lg p-6 text-center shadow-lg">
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">✓</div>
        <h1 className="text-2xl font-bold mb-2">¡Compra realizada con éxito!</h1>
        {datos.id && (
          <p className="text-zinc-400 mb-1">
            N° de boleta: <span className="font-mono font-bold text-white">#{datos.id}</span>
          </p>
        )}
        {datos.total && <p className="text-zinc-400 mb-4">Total pagado: <strong className="text-white">{formatearPrecio(Number(datos.total))}</strong></p>}
        <div className="flex gap-3 justify-center mt-4">
          <Link href="/mis-compras" className="bg-white text-black px-4 py-2 rounded-md font-medium">Ver mis compras</Link>
          <Link href="/productos" className="border border-zinc-700 px-4 py-2 rounded-md font-medium">Seguir comprando</Link>
        </div>
      </div>
    </div>
  );
}
