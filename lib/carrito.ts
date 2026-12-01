/** Carrito de compras guardado en localStorage (persiste al recargar). */

export interface ItemCarrito {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  imagen?: string | null;
  stock?: number;
}

const CLAVE_CARRITO = "carrito";
export const EVENTO_CARRITO = "carritoActualizado";

export function obtenerCarrito(): ItemCarrito[] {
  if (typeof window === "undefined") return [];
  try {
    const items = JSON.parse(localStorage.getItem(CLAVE_CARRITO) || "[]");
    return Array.isArray(items)
      ? items.map((i: ItemCarrito) => ({ ...i, id: Number(i.id), precio: Number(i.precio), cantidad: Number(i.cantidad) }))
      : [];
  } catch {
    return [];
  }
}

export function guardarCarrito(items: ItemCarrito[]) {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENTO_CARRITO));
}

export function agregarAlCarrito(item: Omit<ItemCarrito, "cantidad">, cantidad = 1): boolean {
  const carrito = obtenerCarrito();
  const existente = carrito.find((i) => i.id === item.id);
  const nuevaCantidad = (existente?.cantidad ?? 0) + cantidad;
  if (item.stock !== undefined && nuevaCantidad > item.stock) {
    return false;
  }
  const nuevo = existente
    ? carrito.map((i) => (i.id === item.id ? { ...i, ...item, cantidad: nuevaCantidad } : i))
    : [...carrito, { ...item, cantidad }];
  guardarCarrito(nuevo);
  return true;
}

export function vaciarCarrito() {
  guardarCarrito([]);
}

export function totalCarrito(items: ItemCarrito[]): number {
  return items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
}
