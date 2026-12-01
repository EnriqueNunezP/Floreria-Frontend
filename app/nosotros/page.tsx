import Link from "next/link";

export default function Nosotros() {
  return (
    <div className="min-h-screen bg-black text-white px-6 py-16 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
            Sobre Nosotros
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold mt-2 mb-4">
            Pasión por las <span className="text-emerald-500">Flores</span> y los Detalles
          </h1>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
            Somos una florería dedicada a crear arreglos frescos y combinaciones especiales
            con bombones para acompañar cada momento importante de nuestros clientes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <h2 className="text-xl font-bold text-emerald-400 mb-2">Flores Frescas</h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Seleccionamos flores del día para asegurar aroma, color y durabilidad en cada
              ramo que entregamos.
            </p>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <h2 className="text-xl font-bold text-emerald-400 mb-2">Packs con Bombones</h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Complementamos nuestros arreglos florales con bombones seleccionados para
              regalos completos y memorables.
            </p>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <h2 className="text-xl font-bold text-emerald-400 mb-2">Atención Cercana</h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Brindamos una experiencia de compra rápida, transparente y segura desde la
              selección hasta la entrega.
            </p>
          </div>
        </div>

        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-bold mb-1">¿Buscas el detalle ideal?</h3>
            <p className="text-zinc-400 text-sm">
              Explora nuestras flores individuales o aprovecha los packs con bombones.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/productos/flores"
              className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold px-5 py-2.5 rounded-lg transition"
            >
              Ver Flores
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