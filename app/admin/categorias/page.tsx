"use client";

import { useEffect, useState } from "react";
import RutaProtegida from "../../../components/RutaProtegida";
import { apiFetch, leerError } from "../../../lib/api";
import { Categoria } from "../../../lib/tipos";

/** CRUD de categorías (solo ADMIN). */
function Categorias() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [form, setForm] = useState({ nombre: "", descripcion: "" });
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  // Al incrementar "version" se vuelve a consultar el backend (después de crear/editar/eliminar)
  const [version, setVersion] = useState(0);
  const cargar = () => setVersion((v) => v + 1);

  useEffect(() => {
    apiFetch("/categorias")
      .then(async (res) => {
        if (res.ok) setCategorias(await res.json());
      })
      .catch(() => setMensaje({ tipo: "error", texto: "No se pudo conectar con el backend" }));
  }, [version]);

  function limpiar() {
    setForm({ nombre: "", descripcion: "" });
    setEditandoId(null);
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch(editandoId ? `/categorias/${editandoId}` : "/categorias", {
      method: editandoId ? "PUT" : "POST",
      body: JSON.stringify({ nombre: form.nombre, descripcion: form.descripcion || null }),
    });
    if (!res.ok) {
      setMensaje({ tipo: "error", texto: await leerError(res, "No se pudo guardar") });
      return;
    }
    setMensaje({ tipo: "ok", texto: editandoId ? "Categoría actualizada" : "Categoría creada" });
    limpiar();
    cargar();
  }

  async function eliminar(c: Categoria) {
    if (!window.confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return;
    const res = await apiFetch(`/categorias/${c.id}`, { method: "DELETE" });
    if (!res.ok) {
      setMensaje({ tipo: "error", texto: await leerError(res, "No se pudo eliminar") });
      return;
    }
    setMensaje({ tipo: "ok", texto: "Categoría eliminada" });
    cargar();
  }

  const input = "p-2 border border-zinc-700 rounded-md bg-zinc-950 text-sm";

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Categorías</h1>
      {mensaje && (
        <p className={`mb-4 p-2 rounded text-sm border ${mensaje.tipo === "ok" ? "border-emerald-700 bg-emerald-950/50 text-emerald-300" : "border-red-700 bg-red-950/50 text-red-300"}`}>
          {mensaje.texto}
        </p>
      )}

      <form onSubmit={guardar} className="flex flex-wrap gap-2 mb-6 bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <input required placeholder="Nombre*" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className={input} />
        <input placeholder="Descripción" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className={`${input} flex-1 min-w-60`} />
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md text-sm font-semibold">
          {editandoId ? "Guardar cambios" : "+ Agregar"}
        </button>
        {editandoId && <button type="button" onClick={limpiar} className="border border-zinc-700 px-4 py-2 rounded-md text-sm">Cancelar</button>}
      </form>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-zinc-400 border-b border-zinc-800">
            <tr><th className="p-3 text-left">ID</th><th className="p-3 text-left">Nombre</th><th className="p-3 text-left">Descripción</th><th className="p-3 text-right">Acciones</th></tr>
          </thead>
          <tbody>
            {categorias.map((c) => (
              <tr key={c.id} className="border-b border-zinc-800 last:border-0">
                <td className="p-3">{c.id}</td>
                <td className="p-3 font-medium">{c.nombre}</td>
                <td className="p-3 text-zinc-400">{c.descripcion || "—"}</td>
                <td className="p-3 text-right space-x-2">
                  <button type="button" onClick={() => { setEditandoId(c.id); setForm({ nombre: c.nombre, descripcion: c.descripcion ?? "" }); }} className="text-amber-400 hover:underline">Editar</button>
                  <button type="button" onClick={() => eliminar(c)} className="text-red-400 hover:underline">Eliminar</button>
                </td>
              </tr>
            ))}
            {categorias.length === 0 && <tr><td colSpan={4} className="p-4 text-center text-zinc-500">No hay categorías.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function CategoriasPage() {
  return (
    <RutaProtegida rolesPermitidos={["ADMIN"]}>
      <Categorias />
    </RutaProtegida>
  );
}
