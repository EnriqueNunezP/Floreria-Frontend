"use client";

import { IMAGEN_POR_DEFECTO } from "../lib/tipos";

/**
 * Imagen de producto con respaldo: si la URL no existe o falla,
 * muestra el logo de la florería en su lugar.
 */
export default function ImagenProducto({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src || IMAGEN_POR_DEFECTO}
      alt={alt}
      className={className}
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.src.endsWith(IMAGEN_POR_DEFECTO)) img.src = IMAGEN_POR_DEFECTO;
      }}
    />
  );
}
