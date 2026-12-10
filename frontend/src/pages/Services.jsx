import { useState, useEffect } from "react";
import { Wrench, CheckCircle2, ShoppingCart, Info, X, FileCheck2 } from "lucide-react";
import { useApi } from "../hooks/useApi";
import imgServicio from "../assets/images/nvidia5.png";

const formatoCOP = (n) => `$${Number(n).toLocaleString("es-CO")}`;

export default function Services({ onAgregarCarrito }) {
  const { solicitar, cargando } = useApi();
  const [servicios, setServicios] = useState([]);
  const [servicioDetalle, setServicioDetalle] = useState(null);

  useEffect(() => {
    solicitar("/servicios")
      .then((data) => {
        if (Array.isArray(data)) setServicios(data.filter((s) => s.estado));
      })
      .catch(() => {});
  }, [solicitar]);

  return (
    <div className="pt-28 pb-20 px-6 max-w-7xl mx-auto space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-bold uppercase">
          <Wrench className="w-3.5 h-3.5" /> Laboratorio Técnico Certificado
        </span>
        <h1 className="text-4xl font-extrabold text-white">Servicios Tecnológicos</h1>
        <p className="text-sm text-gray-400">
          Ensamble profesional, mantenimiento preventivo, redes empresariales y diagnóstico especializado.
        </p>
      </div>

      {cargando ? (
        <p className="text-center text-gray-400 py-12">Cargando servicios disponibles...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {servicios.map((srv) => {
            const listaCaract = (srv.caracteristicas || "").split("|").map((c) => c.trim()).filter(Boolean);
            return (
              <div
                key={srv.id}
                className="bg-bitnova-card rounded-2xl border border-purple-500/20 hover:border-bitnova-purple p-7 flex flex-col justify-between space-y-6 transition"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-xs font-mono text-bitnova-cyan">{srv.codigo_sku}</span>
                      <h3 className="text-xl font-extrabold text-white mt-1">{srv.nombre}</h3>
                    </div>
                    <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 text-bitnova-purple shrink-0">
                      <Wrench className="w-6 h-6" />
                    </div>
                  </div>

                  <p className="text-sm text-gray-300 leading-relaxed">{srv.descripcion}</p>

                  {listaCaract.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-xs font-bold uppercase text-gray-400">Incluye:</p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {listaCaract.map((item, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-xs text-gray-300">
                            <CheckCircle2 className="w-4 h-4 text-bitnova-cyan shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {srv.condiciones && (
                    <div className="bg-bitnova-dark p-3.5 rounded-xl border border-gray-800 text-xs text-gray-400">
                      <strong className="text-gray-200">Condiciones:</strong> {srv.condiciones}
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-800 pt-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs text-gray-400 block">Tarifa del servicio</span>
                    <span className="text-2xl font-extrabold text-bitnova-cyan">{formatoCOP(srv.precio)}</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setServicioDetalle(srv)}
                      className="px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold text-xs flex items-center gap-1.5 transition"
                    >
                      <Info className="w-4 h-4 text-bitnova-purple" /> Detalles
                    </button>
                    <button
                      onClick={() => onAgregarCarrito({ ...srv, imagen_url: imgServicio }, 1, "servicio")}
                      className="px-4 py-2.5 rounded-xl bg-bitnova-purple hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-neon-purple"
                    >
                      <ShoppingCart className="w-4 h-4" /> Contratar servicio
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Detalle del Servicio */}
      {servicioDetalle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-bitnova-card border border-purple-500/40 rounded-2xl p-6 w-full max-w-lg space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-mono text-bitnova-cyan">{servicioDetalle.codigo_sku}</span>
                <h2 className="text-xl font-bold text-white mt-1">{servicioDetalle.nombre}</h2>
              </div>
              <button onClick={() => setServicioDetalle(null)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-gray-300 leading-relaxed">{servicioDetalle.descripcion}</p>

            <div className="bg-bitnova-dark p-4 rounded-xl border border-gray-800 space-y-2 text-xs text-gray-300">
              <p className="font-bold text-purple-300 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4" /> Condiciones de Prestación
              </p>
              <p>{servicioDetalle.condiciones || "Sujeto a disponibilidad de agenda en laboratorio técnico Bitnova."}</p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xl font-extrabold text-bitnova-cyan">{formatoCOP(servicioDetalle.precio)}</span>
              <button
                onClick={() => {
                  onAgregarCarrito({ ...servicioDetalle, imagen_url: imgServicio }, 1, "servicio");
                  setServicioDetalle(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-bitnova-purple hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" /> Agregar al carrito
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
