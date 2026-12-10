import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, ShoppingCart, Eye, Package } from "lucide-react";
import { useProductos } from "../hooks/useProductos";

const imagenesLocales = import.meta.glob("../assets/images/*.{png,jpg,jpeg,webp}", {
  eager: true,
  import: "default",
});
const listaImgs = Object.values(imagenesLocales);
const imgPorDefecto = listaImgs[0] || "";

const formatoCOP = (n) => `$${Number(n).toLocaleString("es-CO")}`;

export default function Products({ onAgregarCarrito }) {
  const { productos, categorias, cargando } = useProductos();
  const [busqueda, setBusqueda] = useState("");
  const [catActiva, setCatActiva] = useState("Todas");

  const filtrados = productos.filter((p) => {
    const t = busqueda.toLowerCase();
    const coincideTexto =
      p.nombre.toLowerCase().includes(t) ||
      p.marca.toLowerCase().includes(t) ||
      (p.especificaciones || "").toLowerCase().includes(t);
    const nombreCat = p.categoria_nombre || p.categoria || "";
    const coincideCat = catActiva === "Todas" || nombreCat === catActiva;
    return coincideTexto && coincideCat;
  });

  const obtenerImagen = (prod, index = 0) => {
    if (prod.imagen_url && !prod.imagen_url.includes("unsplash.com")) return prod.imagen_url;
    return listaImgs[index % listaImgs.length] || imgPorDefecto;
  };

  return (
    <div className="pt-28 pb-20 px-6 max-w-7xl mx-auto space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-bitnova-cyan text-xs font-bold uppercase">
          <Package className="w-3.5 h-3.5" /> Catálogo Oficial
        </span>
        <h1 className="text-4xl font-extrabold text-white">Productos Tecnológicos</h1>
        <p className="text-sm text-gray-400">
          Explora hardware de alto rendimiento, equipos gaming y periféricos con garantía certificada.
        </p>
      </div>

      {/* Buscador y Filtros */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-bitnova-card p-4 rounded-2xl border border-gray-800">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-bitnova-cyan absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Buscar por nombre, marca o especificación..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-bitnova-dark border border-gray-700 rounded-xl text-sm text-white focus:border-bitnova-cyan focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCatActiva("Todas")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              catActiva === "Todas"
                ? "bg-bitnova-cyan text-bitnova-dark"
                : "bg-bitnova-dark text-gray-300 border border-gray-700 hover:border-bitnova-cyan"
            }`}
          >
            Todas
          </button>
          {categorias.map((c) => (
            <button
              key={c.id}
              onClick={() => setCatActiva(c.nombre)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                catActiva === c.nombre
                  ? "bg-bitnova-cyan text-bitnova-dark"
                  : "bg-bitnova-dark text-gray-300 border border-gray-700 hover:border-bitnova-cyan"
              }`}
            >
              {c.nombre}
            </button>
          ))}
        </div>
      </div>

      {cargando ? (
        <p className="text-center text-gray-400 py-12">Cargando catálogo desde Neon...</p>
      ) : filtrados.length === 0 ? (
        <p className="text-center text-gray-400 py-12">No se encontraron productos con ese filtro.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtrados.map((prod, index) => {
            const imgSrc = obtenerImagen(prod, index);
            return (
              <div
                key={prod.id}
                className="bg-bitnova-card rounded-2xl border border-gray-800 hover:border-bitnova-cyan/60 overflow-hidden flex flex-col justify-between transition group"
              >
                <div>
                  <div className="relative h-56 bg-bitnova-dark p-4 flex items-center justify-center overflow-hidden">
                    <img
                      src={imgSrc}
                      alt={prod.nombre}
                      className="max-h-48 object-contain group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-gray-900/90 border border-cyan-500/30 text-bitnova-cyan text-[11px] font-bold">
                      {prod.categoria_nombre || prod.categoria || "Hardware"}
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex justify-between text-xs text-gray-400">
                      <span className="font-bold text-purple-300 uppercase">{prod.marca}</span>
                      <span className="font-mono">{prod.codigo_sku}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white">{prod.nombre}</h3>
                    <p className="text-xs text-gray-400 line-clamp-2">{prod.descripcion || prod.especificaciones}</p>
                  </div>
                </div>

                <div className="p-5 pt-0 space-y-3">
                  <div className="flex items-center justify-between border-t border-gray-800 pt-3">
                    <div>
                      <span className="text-[11px] text-gray-400 block">Precio</span>
                      <span className="text-xl font-extrabold text-bitnova-cyan">{formatoCOP(prod.precio)}</span>
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                        prod.stock > 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      {prod.stock > 0 ? `Stock: ${prod.stock}` : "Agotado"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to={`/productos/${prod.id}`}
                      className="py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      <Eye className="w-4 h-4 text-bitnova-cyan" /> Ver detalle
                    </Link>
                    <button
                      onClick={() => onAgregarCarrito({ ...prod, imagen_url: imgSrc }, 1, "producto")}
                      disabled={prod.stock <= 0}
                      className="py-2.5 rounded-xl bg-bitnova-cyan hover:bg-cyan-300 text-bitnova-dark font-extrabold text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-40"
                    >
                      <ShoppingCart className="w-4 h-4" /> Agregar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
