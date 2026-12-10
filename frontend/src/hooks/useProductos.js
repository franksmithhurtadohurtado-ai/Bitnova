import { useState, useEffect } from "react";
import { useApi } from "./useApi";

export function useProductos() {
  const { solicitar, cargando, error } = useApi();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);

  useEffect(() => {
    Promise.all([solicitar("/productos"), solicitar("/categorias")])
      .then(([dataP, dataC]) => {
        if (Array.isArray(dataP)) setProductos(dataP.filter((p) => p.estado));
        if (Array.isArray(dataC)) setCategorias(dataC);
      })
      .catch(() => console.log("Esperando conexión con el backend..."));
  }, [solicitar]);

  return { productos, categorias, cargando, error };
}
