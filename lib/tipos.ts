import type { RolUsuario } from "./sesion";

export interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string | null;
}

export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string | null;
  precio: number;
  stock: number;
  imagen?: string | null;
  categoria?: Categoria | null;
}

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
}

export interface DetalleBoleta {
  id: number;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  producto: Producto;
}

export type EstadoBoleta = "COMPLETADA" | "ENVIADA" | "ANULADA";

export const COLOR_ESTADO: Record<EstadoBoleta, string> = {
  COMPLETADA: "bg-emerald-900 text-emerald-300",
  ENVIADA: "bg-blue-900 text-blue-300",
  ANULADA: "bg-red-900 text-red-300",
};

export interface Boleta {
  id: number;
  fechaEmision: string | number[];
  total: number;
  estado: EstadoBoleta;
  usuario?: Usuario | null;
  detalles: DetalleBoleta[];
}

/** Logo de la florería (public/logom.jpg), se usa cuando un producto no tiene imagen. */
export const IMAGEN_POR_DEFECTO = "/logom.jpg";

export function formatearPrecio(valor: number): string {
  return "$" + Number(valor || 0).toLocaleString("es-CL");
}

/** El backend puede enviar la fecha como texto ISO o como arreglo [año, mes, día, hora, min, seg]. */
export function formatearFecha(fecha: string | number[]): string {
  let d: Date;
  if (Array.isArray(fecha)) {
    const [anio, mes, dia, hora = 0, min = 0, seg = 0] = fecha;
    d = new Date(anio, mes - 1, dia, hora, min, seg);
  } else {
    d = new Date(fecha);
  }
  return isNaN(d.getTime()) ? String(fecha) : d.toLocaleString("es-CL");
}
