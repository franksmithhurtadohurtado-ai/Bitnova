import { ShoppingCart as CartIcon, X, Plus, Minus, Trash2, ArrowRight, PackageCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import imgFallback from "../assets/images/asus1.png";

const formatoCOP = (n) => `$${Number(n).toLocaleString("es-CO")}`;

export default function ShoppingCart({
  items,
  abierto,
  onCerrar,
  onCambiarCantidad,
  onEliminar,
  subtotal,
  costoEnvio,
  total,
}) {
  const navigate = useNavigate();

  if (!abierto) return null;

  const irACheckout = () => {
    onCerrar();
    navigate("/checkout");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs">
      <div className="w-full max-w-md bg-bitnova-card h-full border-l border-cyan-500/40 p-6 flex flex-col justify-between shadow-2xl">
        <div>
          <div className="flex items-center justify-between border-b border-gray-800 pb-4 mb-4">
            <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
              <CartIcon className="w-5 h-5 text-bitnova-cyan" /> Carrito de Compras
            </h3>
            <button onClick={onCerrar} className="text-gray-400 hover:text-white transition">
              <X className="w-6 h-6" />
            </button>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <CartIcon className="w-12 h-12 text-gray-600 mx-auto" />
              <p className="text-sm text-gray-400">Tu carrito está vacío.</p>
              <p className="text-xs text-gray-500">Agrega productos o servicios tecnológicos para continuar.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[56vh] overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.clave}
                  className="flex items-center gap-3 bg-bitnova-dark p-3 rounded-xl border border-gray-800"
                >
                  <img
                    src={item.imagen_url || imgFallback}
                    onError={(e) => {
                      e.currentTarget.src = imgFallback;
                    }}
                    alt={item.nombre}
                    className="w-14 h-14 object-contain bg-gray-900 rounded-lg p-1 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] uppercase font-bold text-purple-400">
                      {item.tipo_item === "servicio" ? "Servicio Técnico" : "Producto"}
                    </span>
                    <h4 className="text-sm font-bold text-white truncate">{item.nombre}</h4>
                    <p className="text-xs text-bitnova-cyan font-semibold">
                      {formatoCOP(item.precio * item.cantidad)}
                    </p>
                    {item.tipo_item === "producto" && (
                      <p className="text-[11px] text-emerald-400 flex items-center gap-1 mt-0.5">
                        <PackageCheck className="w-3 h-3" /> Disponible: {item.stock}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <button
                      onClick={() => onEliminar(item.clave)}
                      className="text-red-400 hover:text-red-300"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-1.5 text-white">
                      <button
                        onClick={() => onCambiarCantidad(item.clave, -1)}
                        className="p-1 bg-gray-800 rounded hover:bg-gray-700"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold w-5 text-center">{item.cantidad}</span>
                      <button
                        onClick={() => onCambiarCantidad(item.clave, 1)}
                        disabled={item.cantidad >= item.stock}
                        className="p-1 bg-gray-800 rounded hover:bg-gray-700 disabled:opacity-30"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-gray-800 pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-gray-400">
              <span>Subtotal:</span>
              <span className="text-white font-semibold">{formatoCOP(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>Envío asegurado:</span>
              <span className="text-white font-semibold">
                {costoEnvio > 0 ? formatoCOP(costoEnvio) : "Gratis (Servicio digital/taller)"}
              </span>
            </div>
            <div className="flex justify-between text-base font-extrabold pt-2 border-t border-gray-800">
              <span className="text-gray-200">Total a pagar:</span>
              <span className="text-bitnova-cyan text-xl">{formatoCOP(total)}</span>
            </div>

            <button
              onClick={irACheckout}
              className="w-full mt-2 py-3 rounded-xl bg-bitnova-cyan hover:bg-cyan-300 text-bitnova-dark font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-neon-cyan"
            >
              Finalizar compra <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onCerrar}
              className="w-full py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold transition"
            >
              Seguir explorando
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
