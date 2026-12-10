import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Package, Calendar, CreditCard, ShoppingBag } from "lucide-react";
import { useApi } from "../hooks/useApi";

const formatoCOP = (n) => `$${Number(n).toLocaleString("es-CO")}`;

const colorPago = (estado) => {
  if (estado === "Aprobada") return "bg-emerald-500/20 text-emerald-300";
  if (estado === "Rechazada" || estado === "Cancelada") return "bg-red-500/20 text-red-300";
  return "bg-amber-500/20 text-amber-300";
};

export default function MyOrders({ usuario }) {
  const { solicitar } = useApi();
  const [pedidos, setPedidos] = useState([]);
  const [cargado, setCargado] = useState(false); // evita mostrar "sin compras" antes de terminar la carga
  const [error, setError] = useState("");

  useEffect(() => {
    if (!usuario?.id) return;
    let activo = true; // evita actualizar estado si el componente ya se desmontó
    setCargado(false);
    setError("");

    solicitar(`/pedidos/mis-pedidos/${usuario.id}`)
      .then((data) => {
        if (activo && Array.isArray(data)) setPedidos(data);
      })
      .catch((err) => {
        if (activo) setError(err.message || "No se pudo cargar tu historial.");
      })
      .finally(() => {
        if (activo) setCargado(true);
      });

    return () => {
      activo = false;
    };
    // `solicitar` se omite a propósito: si useApi no lo memoiza con useCallback,
    // incluirlo provoca un bucle infinito de peticiones.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario?.id]);

  if (!usuario) {
    return (
      <div className="pt-32 pb-20 text-center space-y-4">
        <p className="text-gray-300">Debes iniciar sesión para consultar tu historial de compras.</p>
        <Link to="/login" className="inline-block px-5 py-2.5 rounded-xl bg-bitnova-cyan text-bitnova-dark font-bold text-sm">
          Iniciar Sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 px-6 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
          <ShoppingBag className="w-8 h-8 text-bitnova-cyan" /> Mis Pedidos y Compras
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Historial de órdenes y estado de pagos de <strong className="text-white">{usuario.nombre}</strong>.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500 text-red-300 text-sm">{error}</div>
      )}

      {!cargado ? (
        <p className="text-center text-gray-400 py-10">Cargando tu historial...</p>
      ) : pedidos.length === 0 && !error ? (
        <div className="bg-bitnova-card p-10 rounded-2xl border border-gray-800 text-center space-y-4">
          <Package className="w-12 h-12 text-gray-600 mx-auto" />
          <p className="text-gray-300">Aún no has realizado compras en Bitnova.</p>
          <Link
            to="/productos"
            className="inline-block px-5 py-2.5 rounded-xl bg-bitnova-cyan text-bitnova-dark font-bold text-sm"
          >
            Ir al Catálogo
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {pedidos.map((p) => {
            const estadoPago = p.transaccion?.estado_transaccion || "Pendiente";
            return (
              <div key={p.id} className="bg-bitnova-card rounded-2xl border border-cyan-500/20 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
                  <div>
                    <span className="text-xs text-gray-400">Número de Pedido</span>
                    <h3 className="text-lg font-extrabold text-bitnova-cyan font-mono">{p.numero_pedido}</h3>
                    <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {p.fecha_creacion ? new Date(p.fecha_creacion).toLocaleString("es-CO") : "Reciente"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs font-bold">
                    <span className="px-3 py-1.5 rounded-full bg-purple-500/20 text-purple-300">
                      Pedido: {p.estado_pedido}
                    </span>
                    <span className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 ${colorPago(estadoPago)}`}>
                      <CreditCard className="w-3.5 h-3.5" />
                      Pago: {estadoPago}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {p.detalles.map((d) => (
                    <div key={d.id} className="flex justify-between text-sm text-gray-300">
                      <span>
                        {d.cantidad}x {d.nombre_item}{" "}
                        <span className="text-xs text-gray-500">({d.tipo_item})</span>
                      </span>
                      <span className="font-semibold text-white">{formatoCOP(d.subtotal)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-800 pt-3 flex flex-wrap justify-between items-center gap-2 text-sm">
                  <span className="text-gray-400">
                    Entrega: {p.direccion_entrega}, {p.ciudad}
                  </span>
                  <span className="text-lg font-extrabold text-bitnova-cyan">Total: {formatoCOP(p.total)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}