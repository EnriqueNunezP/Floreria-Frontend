import Link from "next/link";

export default function Contacto() {
  const correo = "tienda@mitienda.cl";
  const direccion = "Esquina Blanca con Primera Transversal, Maipú";
  const mapaUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`;

  return (
    <div className="min-h-screen bg-black text-white px-6 py-16 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Encabezado */}
        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Contacto
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold mt-2 mb-4">
            Estamos para <span className="text-emerald-500">ayudarte</span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-xl mx-auto">
            Escríbenos o visítanos en nuestro local. Con gusto te ayudamos a elegir el
            detalle perfecto.
          </p>
        </div>

        {/* Tarjetas de contacto */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 rounded-xl p-6 transition shadow-lg">
            <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-2xl mb-4">
              ✉️
            </div>
            <h2 className="text-xl font-bold text-white mb-1">Escríbenos</h2>
            <p className="text-sm text-zinc-400 mb-4">
              Resolvemos tus dudas sobre pedidos, ramos y packs con bombones.
            </p>
            <a
              href={`mailto:${correo}`}
              className="text-emerald-400 font-semibold hover:underline break-all"
            >
              {correo}
            </a>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 rounded-xl p-6 transition shadow-lg">
            <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-2xl mb-4">
              📍
            </div>
            <h2 className="text-xl font-bold text-white mb-1">Visítanos</h2>
            <p className="text-sm text-zinc-400 mb-4">
              Pasa por nuestro local y elige tus flores en persona.
            </p>
            <p className="text-white font-semibold mb-3">{direccion}</p>
            <a
              href={mapaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-emerald-400 text-sm font-semibold hover:underline"
            >
              Ver en el mapa →
            </a>
          </div>
        </div>

        {/* Llamado a la acción */}
        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-bold mb-1">¿Ya sabes qué quieres regalar?</h3>
            <p className="text-zinc-400 text-sm">
              Revisa nuestro catálogo y compra en pocos pasos.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/productos"
              className="bg-white hover:bg-zinc-200 text-black font-semibold px-5 py-2.5 rounded-lg transition"
            >
              Ver Catálogo
            </Link>
            <Link
              href="/ofertas"
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold px-5 py-2.5 rounded-lg transition"
            >
              Ver Ofertas
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}