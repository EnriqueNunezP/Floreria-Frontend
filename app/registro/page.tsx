"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_BASE_URL, leerError } from "../../lib/api";
import { guardarSesionDesdeRespuesta } from "../../lib/sesion";

export default function RegistroPage() {
  const router = useRouter();
  const [form, setForm] = useState({ nombre: "", email: "", password: "", confirmar: "" });
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const cambiar = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  async function registrar(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    if (form.password !== form.confirmar) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setCargando(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: form.nombre.trim(), email: form.email.trim(), password: form.password }),
      });
      if (!res.ok) {
        setError(await leerError(res, "No se pudo crear la cuenta"));
        return;
      }
      guardarSesionDesdeRespuesta(await res.json());
      router.push("/productos");
    } catch {
      setError("No se pudo conectar con el servidor");
    } finally {
      setCargando(false);
    }
  }

  const input = "w-full p-2 border border-zinc-700 rounded-md bg-transparent";

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-lg p-6 shadow-md">
        <h1 className="text-2xl font-bold text-center mb-6">Crear Cuenta</h1>
        {error && (
          <p className="mb-4 text-sm text-red-300 bg-red-950/50 border border-red-800 p-2 rounded">{error}</p>
        )}
        <form onSubmit={registrar} className="space-y-4">
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium mb-1">Nombre completo</label>
            <input id="nombre" name="nombre" value={form.nombre} onChange={cambiar} required className={input} placeholder="Tu nombre" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1">Correo electrónico</label>
            <input id="email" name="email" type="email" value={form.email} onChange={cambiar} required className={input} placeholder="ejemplo@correo.cl" />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1">Contraseña (mínimo 8 caracteres)</label>
            <input id="password" name="password" type="password" value={form.password} onChange={cambiar} required minLength={8} className={input} />
          </div>
          <div>
            <label htmlFor="confirmar" className="block text-sm font-medium mb-1">Confirmar contraseña</label>
            <input id="confirmar" name="confirmar" type="password" value={form.confirmar} onChange={cambiar} required className={input} />
          </div>
          <button type="submit" disabled={cargando} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-2 rounded-md transition">
            {cargando ? "Creando cuenta..." : "Crear Cuenta"}
          </button>
        </form>
        <p className="text-center text-sm text-zinc-400 mt-4">
          ¿Ya tienes cuenta? <Link href="/login" className="text-blue-400 hover:underline">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
