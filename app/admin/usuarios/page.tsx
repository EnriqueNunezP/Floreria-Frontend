"use client";

import { useEffect, useState } from "react";
import RutaProtegida from "../../../components/RutaProtegida";
import { apiFetch, leerError } from "../../../lib/api";
import { RolUsuario } from "../../../lib/sesion";
import { useSesion } from "../../../lib/useSesion";
import { Usuario } from "../../../lib/tipos";

const FORM_VACIO = { nombre: "", email: "", password: "", rol: "CLIENTE" as RolUsuario };

/** Gestión de usuarios y asignación de roles (solo ADMIN). */
function Usuarios() {
  const { sesion } = useSesion();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [form, setForm] = useState(FORM_VACIO);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  const [version, setVersion] = useState(0);
  const cargar = () => setVersion((v) => v + 1);

  useEffect(() => {
    apiFetch("/usuarios")
      .then(async (res) => {
        if (res.ok) setUsuarios(await res.json());
      })
      .catch(() => setMensaje({ tipo: "error", texto: "No se pudo conectar con el backend" }));
  }, [version]);

  function limpiar() {
    setForm(FORM_VACIO);
    setEditandoId(null);
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch(editandoId ? `/usuarios/${editandoId}` : "/usuarios", {
      method: editandoId ? "PUT" : "POST",
      // En edición, si la contraseña va vacía se envía null para mantener la actual
      body: JSON.stringify({ ...form, password: form.password || null }),
    });
    if (!res.ok) {
      setMensaje({ tipo: "error", texto: await leerError(res, "No se pudo guardar") });
      return;
    }
    setMensaje({ tipo: "ok", texto: editandoId ? "Usuario actualizado" : "Usuario creado" });
    limpiar();
    cargar();
  }

  async function eliminar(u: Usuario) {
    if (!window.confirm(`¿Eliminar a ${u.nombre}?`)) return;
    const res = await apiFetch(`/usuarios/${u.id}`, { method: "DELETE" });
    if (!res.ok) {
      setMensaje({ tipo: "error", texto: await leerError(res, "No se pudo eliminar") });
      return;
    }
    setMensaje({ tipo: "ok", texto: "Usuario eliminado" });
    cargar();
  }

  const input = "p-2 border border-zinc-700 rounded-md bg-zinc-950 text-sm";

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Usuarios</h1>
      {mensaje && (
        <p className={`mb-4 p-2 rounded text-sm border ${mensaje.tipo === "ok" ? "border-emerald-700 bg-emerald-950/50 text-emerald-300" : "border-red-700 bg-red-950/50 text-red-300"}`}>
          {mensaje.texto}
        </p>
      )}

      <form onSubmit={guardar} className="grid md:grid-cols-5 gap-2 mb-6 bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <input required placeholder="Nombre*" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className={input} />
        <input required type="email" placeholder="Email*" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={input} />
        <input
          type="password"
          required={!editandoId}
          minLength={8}
          placeholder={editandoId ? "Nueva contraseña (opcional)" : "Contraseña*"}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className={input}
        />
        <select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value as RolUsuario })} className={input}>
          <option value="CLIENTE">CLIENTE</option>
          <option value="VENDEDOR">VENDEDOR</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        <div className="flex gap-2">
          <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-md text-sm font-semibold">
            {editandoId ? "Guardar" : "+ Crear"}
          </button>
          {editandoId && <button type="button" onClick={limpiar} className="border border-zinc-700 px-3 py-2 rounded-md text-sm">✕</button>}
        </div>
      </form>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-zinc-400 border-b border-zinc-800">
            <tr><th className="p-3 text-left">ID</th><th className="p-3 text-left">Nombre</th><th className="p-3 text-left">Email</th><th className="p-3 text-left">Rol</th><th className="p-3 text-right">Acciones</th></tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className="border-b border-zinc-800 last:border-0">
                <td className="p-3">{u.id}</td>
                <td className="p-3 font-medium">{u.nombre}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3"><span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-xs">{u.rol}</span></td>
                <td className="p-3 text-right space-x-2">
                  <button type="button" onClick={() => { setEditandoId(u.id); setForm({ nombre: u.nombre, email: u.email, password: "", rol: u.rol }); }} className="text-amber-400 hover:underline">Editar</button>
                  {u.email !== sesion?.email && (
                    <button type="button" onClick={() => eliminar(u)} className="text-red-400 hover:underline">Eliminar</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function UsuariosPage() {
  return (
    <RutaProtegida rolesPermitidos={["ADMIN"]}>
      <Usuarios />
    </RutaProtegida>
  );
}
