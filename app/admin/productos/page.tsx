"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch, leerError } from "../../../lib/api";
import { useSesion } from "../../../lib/useSesion";
import { Categoria, formatearPrecio, Producto } from "../../../lib/tipos";

interface FormProducto {
  nombre: string;
  descripcion: string;
  precio: string;
  stock: string;
  imagen: string;
  categoriaId: string;
}

const FORM_VACIO: FormProducto = { nombre: "", descripcion: "", precio: "", stock: "", imagen: "", categoriaId: "" };

/**
 * Lista de productos.
 *  - VENDEDOR: solo lectura (ver lista y detalle).
 *  - ADMIN: además puede crear, editar y eliminar.
 */
export default function ProductosAdminPage() {
  const { sesion } = useSesion();
  const esAdmin = sesion?.rol === "ADMIN";

  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [form, setForm] = useState<FormProducto>(FORM_VACIO);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [busqueda, setBusqueda] = useState("");

  const [version, setVersion] = useState(0);
  const cargar = () => setVersion((v) => v + 1);

  useEffect(() => {
    Promise.all([apiFetch("/productos"), apiFetch("/categorias")])
      .then(async ([p, c]) => {
        if (p.ok) setProductos(await p.json());
        if (c.ok) setCategorias(await c.json());
      })
      .catch(() => setMensaje({ tipo: "error", texto: "No se pudo conectar con el backend" }));
  }, [version]);

  function nuevo() {
    setForm(FORM_VACIO);
    setEditandoId(null);
    setMostrarForm(true);
  }

  function editar(p: Producto) {
    setForm({
      nombre: p.nombre,
      descripcion: p.descripcion ?? "",
      precio: String(p.precio),
      stock: String(p.stock),
      imagen: p.imagen ?? "",
      categoriaId: p.categoria ? String(p.categoria.id) : "",
    });
    setEditandoId(p.id);
    setMostrarForm(true);
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      nombre: form.nombre,
      descripcion: form.descripcion || null,
      precio: Number(form.precio),
      stock: Number(form.stock),
      imagen: form.imagen || null,
      categoria: form.categoriaId ? { id: Number(form.categoriaId) } : null,
    };
    const res = await apiFetch(editandoId ? `/productos/${editandoId}` : "/productos", {
      method: editandoId ? "PUT" : "POST",
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      setMensaje({ tipo: "error", texto: await leerError(res, "No se pudo guardar el producto") });
      return;
    }
    setMensaje({ tipo: "ok", texto: editandoId ? "Producto actualizado" : "Producto creado" });
    setMostrarForm(false);
    cargar();
  }

  async function eliminar(p: Producto) {
    if (!window.confirm(`¿Eliminar "${p.nombre}"?`)) return;
    const res = await apiFetch(`/productos/${p.id}`, { method: "DELETE" });
    if (!res.ok) {
      setMensaje({ tipo: "error", texto: await leerError(res, "No se pudo eliminar") });
      return;
    }
    setMensaje({ tipo: "ok", texto: "Producto eliminado" });
    cargar();
  }

  const input = "w-full p-2 border border-zinc-700 rounded-md bg-zinc-950";
  const filtrados = productos.filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase()));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Productos</h1>
          <p className="text-xs text-zinc-500">{esAdmin ? "Administración del catálogo" : "Consulta de productos (solo lectura)"}</p>
        </div>
        <div className="flex gap-2">
          <input placeholder="Buscar..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="p-2 border border-zinc-700 rounded-md bg-zinc-950 text-sm" />
          {esAdmin && (
            <button type="button" onClick={nuevo} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md text-sm font-semibold">
              + Nuevo producto
            </button>
          )}
        </div>
      </div>

      {mensaje && (
        <p className={`mb-4 p-2 rounded text-sm border ${mensaje.tipo === "ok" ? "border-emerald-700 bg-emerald-950/50 text-emerald-300" : "border-red-700 bg-red-950/50 text-red-300"}`}>
          {mensaje.texto}
        </p>
      )}

      {esAdmin && mostrarForm && (
        <form onSubmit={guardar} className="mb-6 grid md:grid-cols-2 gap-4 bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h2 className="md:col-span-2 font-semibold">{editandoId ? `Editar producto #${editandoId}` : "Nuevo producto"}</h2>
          <label className="text-sm">Nombre*<input required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className={input} /></label>
          <label className="text-sm">Categoría
            <select value={form.categoriaId} onChange={(e) => setForm({ ...form, categoriaId: e.target.value })} className={input}>
              <option value="">Sin categoría</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </label>
          <label className="text-sm">Precio*<input required type="number" min={1} value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} className={input} /></label>
          <label className="text-sm">Stock*<input required type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className={input} /></label>
          <label className="text-sm md:col-span-2">URL de imagen<input value={form.imagen} onChange={(e) => setForm({ ...form, imagen: e.target.value })} className={input} placeholder="https://..." /></label>
          <label className="text-sm md:col-span-2">Descripción<textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className={input} rows={3} /></label>
          <div className="md:col-span-2 flex gap-2">
            <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-md text-sm font-semibold">Guardar</button>
            <button type="button" onClick={() => setMostrarForm(false)} className="border border-zinc-700 px-4 py-2 rounded-md text-sm">Cancelar</button>
          </div>
        </form>
      )}

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-zinc-400 border-b border-zinc-800">
            <tr>
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">Nombre</th>
              <th className="p-3 text-left">Categoría</th>
              <th className="p-3 text-right">Precio</th>
              <th className="p-3 text-right">Stock</th>
              <th className="p-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((p) => (
              <tr key={p.id} className="border-b border-zinc-800 last:border-0">
                <td className="p-3">{p.id}</td>
                <td className="p-3 font-medium">{p.nombre}</td>
                <td className="p-3">{p.categoria?.nombre ?? "—"}</td>
                <td className="p-3 text-right">{formatearPrecio(p.precio)}</td>
                <td className={`p-3 text-right ${p.stock <= 0 ? "text-red-400" : ""}`}>{p.stock}</td>
                <td className="p-3 text-right space-x-2 whitespace-nowrap">
                  <Link href={`/admin/productos/${p.id}`} className="text-blue-400 hover:underline">Ver</Link>
                  {esAdmin && (
                    <>
                      <button type="button" onClick={() => editar(p)} className="text-amber-400 hover:underline">Editar</button>
                      <button type="button" onClick={() => eliminar(p)} className="text-red-400 hover:underline">Eliminar</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {filtrados.length === 0 && (
              <tr><td colSpan={6} className="p-4 text-center text-zinc-500">No hay productos.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
