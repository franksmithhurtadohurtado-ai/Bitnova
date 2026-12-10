import { useState, useEffect } from "react";

const STORAGE_KEY = "bitnova_carrito_v3";

export function useCart() {
  const [items, setItems] = useState(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY);
      return guardado ? JSON.parse(guardado) : [];
    } catch {
      return [];
    }
  });
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const agregarItem = (item, cantidad = 1, tipo = "producto") => {
    setItems((prev) => {
      const clave = `${tipo}-${item.id}`;
      const existe = prev.find((i) => i.clave === clave);
      const stockMax = tipo === "producto" ? Number(item.stock || 0) : 99;

      if (existe) {
        const nuevaCant = Math.min(existe.cantidad + cantidad, stockMax);
        return prev.map((i) => (i.clave === clave ? { ...i, cantidad: nuevaCant } : i));
      }

      if (tipo === "producto" && stockMax <= 0) return prev;

      return [
        ...prev,
        {
          clave,
          id: item.id,
          tipo_item: tipo,
          nombre: item.nombre,
          precio: Number(item.precio),
          imagen_url: item.imagen_url || "",
          stock: stockMax,
          cantidad: Math.min(cantidad, stockMax),
        },
      ];
    });
    setCarritoAbierto(true);
  };

  const cambiarCantidad = (clave, delta) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.clave !== clave) return i;
          const nueva = i.cantidad + delta;
          if (nueva > i.stock) return i;
          return { ...i, cantidad: nueva };
        })
        .filter((i) => i.cantidad > 0)
    );
  };

  const eliminarItem = (clave) => {
    setItems((prev) => prev.filter((i) => i.clave !== clave));
  };

  const vaciarCarrito = () => setItems([]);

  const subtotal = items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  const tieneProductosFisicos = items.some((i) => i.tipo_item === "producto");
  const costoEnvio = items.length > 0 && tieneProductosFisicos ? 15000 : 0;
  const total = subtotal + costoEnvio;
  const totalUnidades = items.reduce((acc, i) => acc + i.cantidad, 0);

  return {
    items,
    carritoAbierto,
    setCarritoAbierto,
    agregarItem,
    cambiarCantidad,
    eliminarItem,
    vaciarCarrito,
    subtotal,
    costoEnvio,
    total,
    totalUnidades,
  };
}
