import { Suspense } from "react";
import DetalleProducto from "./DetalleProducto";

/**
 * Detalle público de un producto (/productos/1).
 * El componente cliente lee el id con useParams; el Suspense es necesario
 * porque el id solo se conoce al momento de la petición (cacheComponents).
 */
export default function ProductoPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-zinc-400">Cargando producto...</p>}>
      <DetalleProducto />
    </Suspense>
  );
}
