import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ShoppingCart, ShieldCheck, Cpu, PackageCheck, Plus, Minus } from "lucide-react";
import { useApi } from "../hooks/useApi";

const imagenesLocales = import.meta.glob("../assets/images/*.{png,jpg,jpeg,webp}", {
  eager: true,
  import: "default",
});
const listaImgs = Object.values(imagenesLocales);
const imgPorDefecto = listaImgs[0] || "";

const formatoCOP = (n) => `$${Number(n).toLocaleString("es-CO")}`;

export default function ProductDetail({ onAgregarCarrito }) {
  const { id } = useParams();
  const { solicitar, cargando, error } = useApi();
  const [producto, setProducto] = useState(null);
  const [cantidad, setCantidad] = useState(1);

  useEffect(() => {
    solicitar(`/productos/${id}`)
      .then((data) => {
        setProducto(data);
        setCantidad(1);
      })
      .catch(() => {});
  }, [id, solicitar]);

  if (cargando) return <div className="pt-32 pb-20 text-center text-gray-400">Cargando detalles del producto...</div>;
  if (error || !producto) {
    return (
      <div className="pt-32 pb-20 text-center space-y-4">
        <p className="text-red-400">No se encontró el producto solicitado.</p>
        <Link to="/productos" className="text-bitnova-cyan underline text-sm">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const imgSrc =
    producto.imagen_url && !producto.imagen_url.includes("unsplash.com")
      ? producto.imagen_url
      : listaImgs[(Number(id) || 0) % listaImgs.length] || imgPorDefecto;

  return (
    <div className="pt-28 pb-20 px-6 max-w-6xl mx-auto space-y-8">
      <Link to="/productos" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-bitnova-cyan">
        <ArrowLeft className="w-4 h-4" /> Volver a Productos
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-bitnova-card p-8 sm:p-10 rounded-3xl border border-cyan-500/30 shadow-neon-cyan">
        <div className="lg:col-span-5 bg-bitnova-dark rounded-2xl p-6 flex items-center justify-center border border-gray-800">
          <img src={imgSrc} alt={producto.nombre} className="max-h-80 object-contain" />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-bold">
                {producto.categoria_nombre}
              </span>
              <span className="text-xs font-mono text-gray-400">SKU: {producto.codigo_sku}</span>
            </div>

            <h1 className="text-3xl font-extrabold text-white">{producto.nombre}</h1>
            <p className="text-sm text-purple-300 font-semibold">Marca: {producto.marca}</p>
            <p className="text-gray-300 text-sm leading-relaxed">{producto.descripcion}</p>

            {producto.especificaciones && (
              <div className="bg-bitnova-dark p-4 rounded-xl border border-gray-800 space-y-1.5">
                <p className="text-xs font-bold text-bitnova-cyan uppercase flex items-center gap-1.5">
                  <Cpu className="w-4 h-4" /> Especificaciones Técnicas
                </p>
                <p className="text-xs text-gray-300">{producto.especificaciones}</p>
              </div>
            )}
          </div>

          <div className="border-t border-gray-800 pt-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs text-gray-400 block">Precio unitario</span>
                <span className="text-3xl font-extrabold text-bitnova-cyan">{formatoCOP(producto.precio)}</span>
              </div>

              <div className="flex items-center gap-2 text-sm font-bold text-emerald-400 bg-emerald-500/10 px-3.5 py-2 rounded-xl">
                <PackageCheck className="w-4 h-4" />
                {producto.stock > 0 ? `${producto.stock} unidades disponibles` : "Sin existencias"}
              </div>
            </div>

            {producto.stock > 0 && (
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex items-center justify-between bg-bitnova-dark border border-gray-700 rounded-xl px-4 py-2.5 sm:w-40">
                  <button
                    onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                    className="text-gray-300 hover:text-white"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-extrabold text-white">{cantidad}</span>
                  <button
                    onClick={() => setCantidad((c) => Math.min(producto.stock, c + 1))}
                    className="text-gray-300 hover:text-white"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => onAgregarCarrito({ ...producto, imagen_url: imgSrc }, cantidad, "producto")}
                  className="flex-1 py-3 rounded-xl bg-bitnova-cyan hover:bg-cyan-300 text-bitnova-dark font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-neon-cyan"
                >
                  <ShoppingCart className="w-5 h-5" /> Agregar al carrito
                </button>
              </div>
            )}

            <p className="text-xs text-gray-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Garantía oficial Bitnova y envío asegurado a todo el
              país.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
