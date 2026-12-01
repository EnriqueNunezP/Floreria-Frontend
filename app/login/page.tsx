"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { guardarSesion, RolUsuario } from "../../lib/sesion";

export default function LoginPage() {
  const router = useRouter();
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function manejarLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      // Este URL con backend Spring Boot
      const res = await fetch("http://localhost:8080/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: correo, password }),
      });

      if (!res.ok) {
        setError("Correo o contraseña incorrectos");
        setCargando(false);
        return;
      }

      const data = await res.json();
      // Se espera que el backend responda algo como: { nombre, correo, rol, token }
      const rol: RolUsuario = data.rol || "CLIENTE";

      guardarSesion({
        nombre: data.nombre || "Usuario Florería",
        correo: data.email || correo,
        rol,
        token: data.token,
      });

      if (rol === "ADMIN") {
        router.push("/admin");
      } else if (rol === "VENDEDOR") {
        router.push("/productos");
      } else {
        router.push("/productos");
      }
    } catch {
      setError("No se pudo conectar con el servidor del backend");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black p-4">
      <form
        onSubmit={manejarLogin}
        className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-6 space-y-4 shadow"
      >
        <h1 className="text-2xl font-bold text-center">Iniciar Sesión - Florería</h1>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 p-2 rounded">
            {error}
          </p>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Correo electrónico</label>
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
            className="w-full p-2 border rounded-md bg-transparent"
            placeholder="correo@floreria.cl"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-2 border rounded-md bg-transparent"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={cargando}
          className="w-full bg-pink-600 hover:bg-pink-700 text-white font-medium py-2 rounded-md transition"
        >
          {cargando ? "Ingresando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}