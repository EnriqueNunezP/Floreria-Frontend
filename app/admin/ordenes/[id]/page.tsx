import { Suspense } from "react";
import DetalleOrden from "./DetalleOrden";

export default function DetalleOrdenPage() {
  return (
    <Suspense fallback={<p className="text-zinc-400">Cargando orden...</p>}>
      <DetalleOrden />
    </Suspense>
  );
}
