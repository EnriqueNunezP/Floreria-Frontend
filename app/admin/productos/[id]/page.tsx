import { Suspense } from "react";
import DetalleProductoAdmin from "./DetalleProductoAdmin";

export default function DetalleProductoAdminPage() {
  return (
    <Suspense fallback={<p className="text-zinc-400">Cargando producto...</p>}>
      <DetalleProductoAdmin />
    </Suspense>
  );
}
