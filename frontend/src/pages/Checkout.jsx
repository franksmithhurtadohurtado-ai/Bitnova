import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck, CreditCard, CheckCircle2, XCircle, Clock, Ban, ArrowLeft, Lock, Package
} from "lucide-react";
import { useApi } from "../hooks/useApi";

const formatoCOP = (n) => `$${Number(n).toLocaleString("es-CO")}`;

export default function Checkout({ usuario, items, subtotal, costoEnvio, total, onVaciarCarrito }) {
  const { solicitar, cargando } = useApi();

  const [form, setForm] = useState({
    nombre_cliente: [usuario?.nombre, usuario?.apellido].filter(Boolean).join(" "),
    correo_cliente: usuario?.correo || "",
    telefono_contacto: "",
    direccion_entrega: "",
    ciudad: "Bello",
    departamento: "Antioquia",
    metodo_pago: "CARD",
  });

  const [errorForm, setErrorForm] = useState("");
  const [pedidoCreado, setPedidoCreado] = useState(null);
  const [datosWompi, setDatosWompi] = useState(null);
  const [resultadoPago, setResultadoPago] = useState(null);

  if (items.length === 0 && !pedidoCreado) {
    return (
      <div className="pt-32 pb-20 px-4 text-center max-w-lg mx-auto space-y-4">
        <Package className="w-12 h-12 text-gray-500 mx-auto" />
        <h2 className="text-2xl font-bold text-white">No hay productos en tu orden</h2>
        <p className="text-sm text-gray-400">Agrega productos o servicios al carrito antes de ir al pago.</p>
        <Link
          to="/productos"
          className="inline-block px-6 py-2.5 rounded-xl bg-bitnova-cyan text-bitnova-dark font-extrabold text-sm"
        >
          Explorar Catálogo
        </Link>
      </div>
    );
  }

  const crearOrdenEIniciarWompi = async (e) => {
    e.preventDefault();
    if (cargando) return;
    setErrorForm("");

    try {
      // 1. Crear el pedido SOLO si aún no existe. Si el paso 2 falló antes,
      //    al reintentar se reutiliza el pedido y no se descuenta el stock otra vez.
      let pedido = pedidoCreado;
      if (!pedido) {
        const resPedido = await solicitar("/pedidos", "POST", {
          usuario_id: usuario?.id || null,
          nombre_cliente: form.nombre_cliente,
          correo_cliente: form.correo_cliente,
          telefono_contacto: form.telefono_contacto,
          direccion_entrega: form.direccion_entrega,
          ciudad: form.ciudad,
          departamento: form.departamento,
          costo_envio: costoEnvio,
          items: items.map((i) => ({
            id: i.id,
            tipo_item: i.tipo_item,
            cantidad: i.cantidad,
          })),
        });
        pedido = resPedido.pedido;
        setPedidoCreado(pedido);
      }

      // 2. Iniciar transacción en Wompi Sandbox (firma SHA-256 desde el backend)
      const resPago = await solicitar("/pagos/iniciar", "POST", {
        pedido_id: pedido.id,
        metodo_pago: form.metodo_pago,
      });

      setDatosWompi(resPago);
      onVaciarCarrito();
    } catch (err) {
      setErrorForm(err.message);
    }
  };

  const simularRespuestaWompi = async (estadoTransaccion) => {
    if (!datosWompi || cargando) return;
    setErrorForm("");
    try {
      const res = await solicitar("/pagos/webhook", "POST", {
        referencia_pago: datosWompi.referencia_pago,
        estado_transaccion: estadoTransaccion,
      });
      setResultadoPago(res);
    } catch (err) {
      setErrorForm(err.message);
    }
  };

  const claseInput =
    "w-full px-4 py-2.5 bg-bitnova-dark border border-gray-700 rounded-xl text-sm text-white focus:border-bitnova-cyan focus:outline-none";

  const claseBotonSim =
    "py-3 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50";

  return (
    <div className="pt-28 pb-20 px-6 max-w-6xl mx-auto space-y-8">
      <Link to="/productos" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-bitnova-cyan">
        <ArrowLeft className="w-4 h-4" /> Volver a la tienda
      </Link>

      <h1 className="text-3xl font-extrabold text-white">Finalizar Compra (Checkout)</h1>

      {errorForm && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500 text-red-300 text-sm">{errorForm}</div>
      )}

      {/* PASO 1: FORMULARIO DE DATOS Y RESUMEN */}
      {!datosWompi && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={crearOrdenEIniciarWompi}
            className="lg:col-span-7 bg-bitnova-card p-6 sm:p-8 rounded-2xl border border-gray-800 space-y-4"
          >
            <h2 className="text-xl font-bold text-bitnova-cyan mb-2">1. Información de Envío y Facturación</h2>

            <div>
              <label className="block text-xs text-gray-400 mb-1">Nombre completo del cliente *</label>
              <input
                type="text"
                required
                value={form.nombre_cliente}
                onChange={(e) => setForm({ ...form, nombre_cliente: e.target.value })}
                className={claseInput}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Correo electrónico *</label>
                <input
                  type="email"
                  required
                  value={form.correo_cliente}
                  onChange={(e) => setForm({ ...form, correo_cliente: e.target.value })}
                  className={claseInput}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Número de contacto *</label>
                <input
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  title="Ingresa 10 dígitos, sin espacios (ej: 3001234567)"
                  placeholder="Ej: 3001234567"
                  value={form.telefono_contacto}
                  onChange={(e) => setForm({ ...form, telefono_contacto: e.target.value })}
                  className={claseInput}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1">Dirección de entrega *</label>
              <input
                type="text"
                required
                placeholder="Ej: Calle 50 # 45-20 Apto 301"
                value={form.direccion_entrega}
                onChange={(e) => setForm({ ...form, direccion_entrega: e.target.value })}
                className={claseInput}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Ciudad *</label>
                <input
                  type="text"
                  required
                  value={form.ciudad}
                  onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
                  className={claseInput}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Departamento *</label>
                <input
                  type="text"
                  required
                  value={form.departamento}
                  onChange={(e) => setForm({ ...form, departamento: e.target.value })}
                  className={claseInput}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1">Método de pago (Wompi Sandbox)</label>
              <select
                value={form.metodo_pago}
                onChange={(e) => setForm({ ...form, metodo_pago: e.target.value })}
                className={claseInput}
              >
                <option value="CARD">Tarjeta de Crédito / Débito (Visa, Mastercard)</option>
                <option value="PSE">Transferencia Bancaria PSE</option>
                <option value="NEQUI">Nequi</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full py-3.5 rounded-xl bg-bitnova-cyan hover:bg-cyan-300 text-bitnova-dark font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-neon-cyan disabled:opacity-60"
            >
              <Lock className="w-4 h-4" />
              {cargando ? "Generando orden..." : "Continuar a Pasarela de Pagos Wompi"}
            </button>
          </form>

          {/* Resumen de la Compra */}
          <div className="lg:col-span-5 bg-bitnova-card p-6 sm:p-8 rounded-2xl border border-cyan-500/30 space-y-5 h-fit">
            <h2 className="text-xl font-bold text-white">Resumen del Pedido</h2>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.clave} className="flex justify-between text-sm border-b border-gray-800 pb-2">
                  <div>
                    <p className="font-semibold text-white">{item.nombre}</p>
                    <span className="text-xs text-gray-400">
                      {item.cantidad} x {formatoCOP(item.precio)}
                    </span>
                  </div>
                  <span className="font-bold text-bitnova-cyan">{formatoCOP(item.precio * item.cantidad)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-2">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal:</span>
                <span className="text-white">{formatoCOP(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Costo de envío:</span>
                <span className="text-white">{costoEnvio > 0 ? formatoCOP(costoEnvio) : "Gratis"}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold border-t border-gray-800 pt-3">
                <span className="text-white">Total a Pagar:</span>
                <span className="text-bitnova-cyan">{formatoCOP(total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PASO 2: PASARELA WOMPI SANDBOX (AMBIENTE DE PRUEBAS) */}
      {datosWompi && !resultadoPago && (
        <div className="max-w-2xl mx-auto bg-bitnova-card border border-purple-500/40 rounded-3xl p-8 space-y-6 shadow-neon-purple">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/40 text-purple-300">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-white">Pasarela Wompi — Modo Sandbox</h2>
                <p className="text-xs text-gray-400">
                  Ambiente de pruebas seguro • Pedido {pedidoCreado?.numero_pedido}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold">
              TEST MODE
            </span>
          </div>

          <div className="bg-bitnova-dark rounded-xl border border-gray-800 p-4 space-y-3 text-sm">
            <div>
              <span className="block text-xs text-gray-400">Referencia de pago</span>
              <span className="font-mono text-bitnova-cyan break-all">{datosWompi.referencia_pago}</span>
            </div>
            <div>
              <span className="block text-xs text-gray-400">Monto a pagar</span>
              <span className="font-extrabold text-white">
                {formatoCOP(datosWompi.monto)} ({datosWompi.moneda})
              </span>
            </div>
            <div>
              <span className="block text-xs text-gray-400">Firma de integridad (SHA-256)</span>
              <span className="font-mono text-[11px] text-gray-300 break-all">{datosWompi.firma_integridad}</span>
            </div>
          </div>

          <p className="text-sm text-gray-300">
            Selecciona el resultado de la transacción de prueba para enviar el Webhook al Backend:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => simularRespuestaWompi("Aprobada")}
              disabled={cargando}
              className={`${claseBotonSim} bg-emerald-600 hover:bg-emerald-500`}
            >
              <CheckCircle2 className="w-4 h-4" /> Simular Pago Aprobado
            </button>
            <button
              onClick={() => simularRespuestaWompi("Rechazada")}
              disabled={cargando}
              className={`${claseBotonSim} bg-red-600 hover:bg-red-500`}
            >
              <XCircle className="w-4 h-4" /> Simular Pago Rechazado
            </button>
            <button
              onClick={() => simularRespuestaWompi("Pendiente")}
              disabled={cargando}
              className={`${claseBotonSim} bg-amber-600 hover:bg-amber-500`}
            >
              <Clock className="w-4 h-4" /> Simular Pago Pendiente
            </button>
            <button
              onClick={() => simularRespuestaWompi("Cancelada")}
              disabled={cargando}
              className={`${claseBotonSim} bg-gray-700 hover:bg-gray-600`}
            >
              <Ban className="w-4 h-4" /> Cancelar Transacción
            </button>
          </div>
        </div>
      )}

      {/* PASO 3: COMPROBANTE DEL ESTADO DE TRANSACCIÓN */}
      {resultadoPago && (
        <div className="max-w-xl mx-auto bg-bitnova-card border border-gray-800 rounded-3xl p-8 text-center space-y-5">
          {resultadoPago.estado_transaccion === "Aprobada" && (
            <>
              <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
              <h2 className="text-2xl font-extrabold text-white">¡Pago Aprobado con Éxito!</h2>
              <p className="text-sm text-gray-300">
                Tu pedido <strong className="text-bitnova-cyan">{pedidoCreado?.numero_pedido}</strong> ya está en
                preparación.
              </p>
            </>
          )}

          {resultadoPago.estado_transaccion === "Pendiente" && (
            <>
              <Clock className="w-16 h-16 text-amber-400 mx-auto" />
              <h2 className="text-2xl font-extrabold text-white">Transacción Pendiente de Confirmación</h2>
              <p className="text-sm text-gray-300">
                Estamos esperando la validación de la entidad bancaria para la referencia{" "}
                <span className="font-mono text-bitnova-cyan">{resultadoPago.referencia_pago}</span>.
              </p>
              <button
                onClick={() => setResultadoPago(null)}
                className="px-5 py-2.5 rounded-xl border border-gray-600 text-gray-200 text-sm font-bold hover:border-bitnova-cyan"
              >
                Volver a la pasarela
              </button>
            </>
          )}

          {(resultadoPago.estado_transaccion === "Rechazada" ||
            resultadoPago.estado_transaccion === "Cancelada") && (
            <>
              <XCircle className="w-16 h-16 text-red-400 mx-auto" />
              <h2 className="text-2xl font-extrabold text-white">
                Transacción {resultadoPago.estado_transaccion}
              </h2>
              <p className="text-sm text-gray-300">
                El pago no fue completado y el inventario reservado fue liberado automáticamente.
              </p>
            </>
          )}

          <div className="bg-bitnova-dark rounded-xl border border-gray-800 p-4 text-left text-sm space-y-1.5">
            <p className="text-gray-400">
              Referencia Wompi:{" "}
              <span className="font-mono text-white break-all">{resultadoPago.referencia_pago}</span>
            </p>
            <p className="text-gray-400">
              Estado del Pedido: <span className="font-bold text-white">{resultadoPago.estado_pedido}</span>
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {usuario && (
              <Link
                to="/mis-pedidos"
                className="px-5 py-2.5 rounded-xl bg-bitnova-cyan text-bitnova-dark font-extrabold text-sm flex items-center gap-2"
              >
                <CreditCard className="w-4 h-4" /> Ver Mis Pedidos
              </Link>
            )}
            <Link
              to="/productos"
              className="px-5 py-2.5 rounded-xl border border-gray-600 text-gray-200 font-bold text-sm hover:border-bitnova-cyan"
            >
              Seguir Comprando
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}