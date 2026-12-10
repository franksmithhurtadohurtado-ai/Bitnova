import { useState, useCallback } from "react";

const API_BASE = import.meta.env.VITE_API_URL || ["http:/", "127.0.0.1:8000", "api"].join("/");



export function useApi() {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const solicitar = useCallback(async (endpoint, metodo = "GET", cuerpo = null) => {
    setCargando(true);
    setError(null);

    try {
      const opciones = {
        method: metodo,
        headers: { "Content-Type": "application/json" },
      };

      if (cuerpo) {
        opciones.body = JSON.stringify(cuerpo);
      }

      const respuesta = await fetch(`${API_BASE}${endpoint}`, opciones);
      const datos = await respuesta.json();

      if (!respuesta.ok) {
        const mensaje = Array.isArray(datos.detail) ? datos.detail[0]?.msg : datos.detail;
        throw new Error(mensaje || "Error al comunicarse con el servidor.");
      }

      return datos;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  return { solicitar, cargando, error };
}
