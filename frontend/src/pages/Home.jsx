import { useState, useEffect } from "react";
import Carousel from "../components/Carousel";
import { Cpu, ShoppingBag, Sparkles, Search, ShoppingCart, Plus, Minus, Trash2, X } from "lucide-react";

import prodLaptop from "../assets/images/asus1.png";
import prodTeclado from "../assets/images/teclado6.png";
import prodGpu from "../assets/images/nvidia5.png";
import prodMonitor from "../assets/images/monitor3.png";
import prodMouse from "../assets/images/mouse4.png";
import prodHeadset from "../assets/images/headset2.png";

const API = ["http:/", "127.0.0.1:8000", "api"].join("/");
const WHATSAPP_NUMERO = "573001234567";

const FOTOS_PRODUCTOS = {
  "BN-LAP-001": prodLaptop,
  "BN-PER-002": prodTeclado,
  "BN-GPU-003": prodGpu,
  "BN-MON-004": prodMonitor,
  "BN-PER-005": prodMouse,
  "BN-PER-006": prodHeadset,
};

const formatoCOP = (valor) => `$${Number(valor).toLocaleString("es-CO")}`;
const obtenerImagen = (prod) => FOTOS_PRODUCTOS[prod.codigo_sku] || prod.imagen_url || prodLaptop;

export default function Home() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("Todas");
  const [carrito, setCarrito] = useState([]);
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  useEffect(() => {
    Promise.all([fetch(`${API}/productos`), fetch(`${API}/categorias`)])
      .then(async ([resP, resC]) => {
        const dataP = await resP.json();
        const dataC = await resC.json();
        if (Array.isArray(dataP)) setProductos(dataP.filter((p) => p.estado));
        if (Array.isArray(dataC)) setCategorias(dataC);
      })
      .catch(() => console.log("Esperando conexión con el backend..."));
  }, []);

  const agregarAlCarrito = (producto) => {
    setCarrito((prev) => {
      const existe = prev.find((item) => item.id === producto.id);
      if (existe) {
        if (existe.cantidad >= producto.stock) return prev;
        return prev.map((item) =>
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });
    setCarritoAbierto(true);
  };

  const cambiarCantidad = (id, delta) => {
    setCarrito((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const nuevaCant = item.cantidad + delta;
          if (nuevaCant > item.stock) return item;
          return { ...item, cantidad: nuevaCant };
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  const totalCarrito = carrito.reduce((acc, item) => acc + Number(item.precio) * item.cantidad, 0);
  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);

  const finalizarCompraWhatsApp = () => {
    const detalle = carrito
      .map((i) => `• ${i.cantidad}x ${i.nombre} (${formatoCOP(Number(i.precio) * i.cantidad)})`)
      .join("\n");
    const texto = encodeURIComponent(
      `Hola Bitnova, quiero realizar el siguiente pedido:\n\n${detalle}\n\n*Total: ${formatoCOP(totalCarrito)}*`
    );
    const url = ["https:/", "wa.me", `${WHATSAPP_NUMERO}?text=${texto}`].join("/");
    window.open(url, "_blank");
  };

  const termino = busqueda.toLowerCase();
  const productosFiltrados = productos.filter((p) => {
    const coincideTexto =
      (p.nombre || "").toLowerCase().includes(termino) ||
      (p.marca || "").toLowerCase().includes(termino) ||
      (p.especificaciones || "").toLowerCase().includes(termino);
    const coincideCat =
      categoriaSeleccionada === "Todas" || p.categoria_nombre === categoriaSeleccionada;
    return coincideTexto && coincideCat;
  });

  return (
    <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/40 text-bitnova-cyan text-xs font-bold mb-3">
          <Sparkles className="w-3.5 h-3.5" /> TECNOLOGÍA DE PRÓXIMA GENERACIÓN
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          Potencia tu mundo con{" "}
          <span className="bg-gradient-to-r from-bitnova-cyan to-bitnova-purple bg-clip-text text-transparent">
            Bitnova
          </span>
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto mt-3 text-sm sm:text-base">
          Hardware de alto rendimiento, equipos gaming, periféricos profesionales y componentes certificados.
        </p>
      </div>

      <Carousel />

      <section className="mt-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
            <Cpu className="w-7 h-7 text-bitnova-cyan" /> Tienda Tecnológica
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar GPU, laptop, marca..."
                className="pl-9 pr-4 py-2 bg-bitnova-card border border-gray-700 rounded-lg text-sm text-white focus:border-bitnova-cyan focus:outline-none"
              />
            </div>

            <button
              onClick={() => setCarritoAbierto(true)}
              className="relative flex items-center gap-2 px-4 py-2 rounded-lg bg-bitnova-purple text-white font-bold text-sm shadow-neon-purple hover:bg-purple-500 transition"
            >
              <ShoppingCart className="w-4 h-4" /> Carrito
              {totalItems > 0 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-bitnova-cyan text-bitnova-dark font-extrabold">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setCategoriaSeleccionada("Todas")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
              categoriaSeleccionada === "Todas"
                ? "bg-bitnova-cyan text-bitnova-dark shadow-neon-cyan"
                : "bg-bitnova-card text-gray-400 border border-gray-800 hover:text-white"
            }`}
          >
            Todas
          </button>
          {categorias.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoriaSeleccionada(cat.nombre)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                categoriaSeleccionada === cat.nombre
                  ? "bg-bitnova-cyan text-bitnova-dark shadow-neon-cyan"
                  : "bg-bitnova-card text-gray-400 border border-gray-800 hover:text-white"
              }`}
            >
              {cat.nombre}
            </button>
          ))}
        </div>

        {productosFiltrados.length === 0 ? (
          <div className="bg-bitnova-card border border-gray-800 rounded-xl p-8 text-center text-gray-400">
            No se encontraron productos con ese criterio de búsqueda.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {productosFiltrados.map((prod) => (
              <div
                key={prod.id}
                className="bg-bitnova-card border border-cyan-500/20 hover:border-bitnova-cyan rounded-2xl overflow-hidden transition group flex flex-col justify-between"
              >
                <div>
                  <div className="h-52 bg-bitnova-dark overflow-hidden relative">
                    <img
                      src={obtenerImagen(prod)}
                      alt={prod.nombre}
                      className="w-full h-full object-contain bg-bitnova-dark group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-bitnova-dark/85 text-bitnova-cyan text-xs font-bold border border-cyan-500/30">
                      {prod.categoria_nombre}
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-purple-400 font-semibold uppercase">{prod.marca}</span>
                      <span className="text-xs text-gray-500 font-mono">{prod.codigo_sku}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white mt-1">{prod.nombre}</h3>
                    <p className="text-xs text-gray-400 mt-2 line-clamp-2">{prod.especificaciones || prod.descripcion}</p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-500 block">Precio</span>
                      <span className="text-xl font-extrabold text-bitnova-cyan">{formatoCOP(prod.precio)}</span>
                    </div>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <ShoppingBag className="w-4 h-4 text-emerald-400" /> Stock: {prod.stock}
                    </span>
                  </div>
                                    <button
                    onClick={() => agregarAlCarrito(prod)}
                    disabled={prod.stock <= 0}
                    className="w-full py-2.5 rounded-xl bg-bitnova-cyan hover:bg-cyan-300 text-bitnova-dark font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-neon-cyan disabled:opacity-40"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    {prod.stock > 0 ? "Agregar al carrito" : "Agotado"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {carritoAbierto && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-bitnova-card h-full border-l border-cyan-500/40 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-gray-800 pb-4 mb-4">
                <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-bitnova-cyan" /> Tu Carrito Bitnova
                </h3>
                <button onClick={() => setCarritoAbierto(false)} className="text-gray-400 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {carrito.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-12">
                  Tu carrito está vacío. Agrega productos del catálogo.
                </p>
              ) : (
                <div className="space-y-4 max-h-[62vh] overflow-y-auto pr-1">
                  {carrito.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between bg-bitnova-dark p-3 rounded-xl border border-gray-800"
                    >
                      <div className="pr-2">
                        <h4 className="text-sm font-bold text-white">{item.nombre}</h4>
                        <span className="text-xs text-bitnova-cyan font-semibold">
                          {formatoCOP(Number(item.precio) * item.cantidad)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-white">
                        <button
                          onClick={() => cambiarCantidad(item.id, -1)}
                          className="p-1 bg-gray-800 rounded hover:bg-gray-700"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm font-bold w-5 text-center">{item.cantidad}</span>
                        <button
                          onClick={() => cambiarCantidad(item.id, 1)}
                          className="p-1 bg-gray-800 rounded hover:bg-gray-700"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => cambiarCantidad(item.id, -item.cantidad)}
                          className="p-1 text-red-400 hover:bg-red-500/10 rounded ml-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {carrito.length > 0 && (
              <div className="border-t border-gray-800 pt-4 space-y-3">
                <div className="flex justify-between text-base font-bold">
                  <span className="text-gray-300">Total a pagar:</span>
                  <span className="text-bitnova-cyan text-xl">{formatoCOP(totalCarrito)}</span>
                </div>
                <button
                  onClick={finalizarCompraWhatsApp}
                  className="w-full py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 font-extrabold text-sm transition"
                >
                  Confirmar Pedido por WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

