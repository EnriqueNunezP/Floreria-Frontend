"use client";

import Link from "next/link";
import { useParametroUrl } from "../../../lib/useAlmacen";

export default function PagoErrorPage() {
  const motivo = useParametroUrl("motivo");

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-zinc-900 border border-red-500 rounded-lg p-6 text-center shadow-lg">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">✕</div>
        <h1 className="text-2xl font-bold mb-2">No se pudo completar la compra</h1>
        <p className="text-zinc-400 mb-4">{motivo || "Ocurrió un error al procesar el pago."}</p>
        <Link href="/carrito" className="inline-block bg-white text-black px-6 py-2 rounded-md font-medium">
          Volver al carrito
        </Link>
      </div>
    </div>
  );
}
