"use client";

import { useMemo, useSyncExternalStore } from "react";
import { EVENTO_CARRITO, ItemCarrito, obtenerCarrito } from "./carrito";

/**
 * Hooks que leen datos del navegador (localStorage y URL) usando
 * useSyncExternalStore: React se suscribe a los cambios y el valor
 * siempre está sincronizado, también después de recargar la página.
 */

function suscribirCarrito(callback: () => void) {
  window.addEventListener(EVENTO_CARRITO, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENTO_CARRITO, callback);
    window.removeEventListener("storage", callback);
  };
}

/** Devuelve los ítems del carrito y se actualiza cuando cambian. */
export function useCarrito(): ItemCarrito[] {
  const raw = useSyncExternalStore(
    suscribirCarrito,
    () => localStorage.getItem("carrito") ?? "[]",
    () => "[]"
  );
  // obtenerCarrito normaliza los datos; raw solo se usa para saber cuándo recalcular
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => (typeof window === "undefined" ? [] : obtenerCarrito()), [raw]);
}

const sinSuscripcion = () => () => {};

/** Lee un parámetro de la URL (?nombre=valor) en el cliente. */
export function useParametroUrl(nombre: string): string | null {
  return useSyncExternalStore(
    sinSuscripcion,
    () => new URLSearchParams(window.location.search).get(nombre),
    () => null
  );
}
