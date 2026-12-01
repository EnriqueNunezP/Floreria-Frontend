import Link from "next/link";

export default function NoAutorizadoPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
      <p className="text-6xl mb-4">🔒</p>
      <h1 className="text-2xl font-bold mb-2">Acceso no autorizado</h1>
      <p className="text-zinc-400 mb-6 max-w-md">
        Tu rol no tiene permisos para ver esta sección. Si crees que es un error, contacta a la administradora.
      </p>
      <Link href="/" className="bg-white text-black font-semibold px-6 py-2 rounded-lg hover:bg-zinc-200">
        Volver al inicio
      </Link>
    </div>
  );
}
