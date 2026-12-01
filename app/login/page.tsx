"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_BASE_URL, leerError } from "../../lib/api";
import { guardarSesionDesdeRespuesta, obtenerSesion, rutaInicioPorRol } from "../../lib/sesion";
import { useParametroUrl } from "../../lib/useAlmacen";

/** Solo se permite volver a rutas internas (evita redirecciones a sitios externos). */
function rutaSiguienteSegura(): string | null {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const aviso = useParametroUrl("expirada") ? "Tu sesión expiró. Vuelve a iniciar sesión." : "";
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    // Si ya hay sesión válida, no tiene sentido mostrar el login
    const sesion = obtenerSesion();
    if (sesion) {
      router.replace(rutaInicioPorRol(sesion.rol));
    }
  }, [router]);

  async function manejarLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (!res.ok) {
        setError(res.status === 401 ? "Correo o contraseña incorrectos" : await leerError(res));
        return;
      }

      const sesion = guardarSesionDesdeRespuesta(await res.json());
      router.push(rutaSiguienteSegura() ?? rutaInicioPorRol(sesion.rol));
    } catch {
      setError("No se pudo conectar con el servidor. ¿Está corriendo el backend en el puerto 8080?");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <form
        onSubmit={manejarLogin}
        className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-4 shadow"
      >
        <h1 className="text-2xl font-bold text-center">Iniciar Sesión</h1>

        {aviso && (
          <p className="text-sm text-amber-300 bg-amber-950/50 border border-amber-800 p-2 rounded">{aviso}</p>
        )}
        {error && (
          <p className="text-sm text-red-300 bg-red-950/50 border border-red-800 p-2 rounded">{error}</p>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">Correo electrónico</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
            className="w-full p-2 border border-zinc-700 rounded-md bg-transparent"
            placeholder="correo@floreria.cl"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-1">Contraseña</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            className="w-full p-2 border border-zinc-700 rounded-md bg-transparent"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={cargando}
          className="w-full bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white font-medium py-2 rounded-md transition"
        >
          {cargando ? "Ingresando..." : "Entrar"}
        </button>

        <p className="text-center text-sm text-zinc-400">
          ¿No tienes cuenta? <Link href="/registro" className="text-pink-400 hover:underline">Regístrate</Link>
        </p>
      </form>
    </div>
  );
}
