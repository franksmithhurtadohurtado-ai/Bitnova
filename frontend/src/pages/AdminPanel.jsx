import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Package,
  Users,
  Shield,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  AlertCircle,
  LogOut,
  Home,
  DollarSign,
  AlertTriangle,
  Layers,
  Wrench,
  ShoppingBag,
  Eye,
  CreditCard,
} from "lucide-react";
import { Link } from "react-router-dom";

const URL_LOCAL = ["http:/", "127.0.0.1:8000", "api"].join("/");
const API = import.meta.env.VITE_API_URL || URL_LOCAL;

const FORM_PROD_VACIO = {
  codigo_sku: "",
  nombre: "",
  marca: "",
  descripcion: "",
  especificaciones: "",
  precio: "",
  stock: "",
  imagen_url: "",
  categoria_id: 1,
  estado: true,
};

const FORM_SRV_VACIO = {
  codigo_sku: "",
  nombre: "",
  descripcion: "",
  caracteristicas: "",
  condiciones: "",
  precio: "",
  estado: true,
};

export default function AdminPanel({ usuario, onLogout }) {
  // --- NAVEGACIÓN Y DATOS GENERALES ---
  const [moduloActivo, setModuloActivo] = useState("dashboard");
  const [productos, setProductos] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permisos, setPermisos] = useState([]);
  const [alerta, setAlerta] = useState({ tipo: "", texto: "" });

  // --- ROLES Y CONFIRMACIÓN DE ELIMINACIÓN ---
  const [nuevoRol, setNuevoRol] = useState({ nombre: "", descripcion: "" });
  const [confirmacionEliminar, setConfirmacionEliminar] = useState(null);

  // --- EDICIÓN DE USUARIO ---
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [formUsuario, setFormUsuario] = useState({
    nombre: "",
    apellido: "",
    correo: "",
    rol_id: 1,
    estado: true,
    password: "",
  });

  // --- MODALES DE PRODUCTOS Y SERVICIOS ---
  const [modalProducto, setModalProducto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formProd, setFormProd] = useState(FORM_PROD_VACIO);

  const [modalServicio, setModalServicio] = useState(false);
  const [editandoServicioId, setEditandoServicioId] = useState(null);
  const [formServicio, setFormServicio] = useState(FORM_SRV_VACIO);

  // --- FILTROS Y DETALLE DE PEDIDOS ---
  const [filtroEstadoPedido, setFiltroEstadoPedido] = useState("Todos");
  const [busquedaPedido, setBusquedaPedido] = useState("");
  const [pedidoDetalle, setPedidoDetalle] = useState(null);

  const esAdmin = usuario?.rol === "Administrador";
  const puedeGestionarUsuarios = ["Administrador", "Supervisor", "Empleado"].includes(usuario?.rol);

  // --- HELPERS Y CARGA DE DATOS ---
  const mostrarAlerta = (tipo, texto) => {
    setAlerta({ tipo, texto });
    setTimeout(() => setAlerta({ tipo: "", texto: "" }), 4000);
  };

  const cargarDatos = async () => {
    try {
      const respuestas = await Promise.all([
        fetch(`${API}/productos`),
        fetch(`${API}/categorias`),
        fetch(`${API}/usuarios`),
        fetch(`${API}/roles`),
        fetch(`${API}/permisos`),
        fetch(`${API}/servicios`),
        fetch(`${API}/pedidos`),
      ]);
      const [dProd, dCat, dUsers, dRoles, dPerm, dServ, dPed] = await Promise.all(
        respuestas.map((r) => r.json())
      );
      setProductos(Array.isArray(dProd) ? dProd : []);
      setCategorias(Array.isArray(dCat) ? dCat : []);
      setUsuarios(Array.isArray(dUsers) ? dUsers : []);
      setRoles(Array.isArray(dRoles) ? dRoles : []);
      setPermisos(Array.isArray(dPerm) ? dPerm : []);
      setServicios(Array.isArray(dServ) ? dServ : []);
      setPedidos(Array.isArray(dPed) ? dPed : []);
    } catch {
      mostrarAlerta("error", "No se pudo conectar con el servidor FastAPI.");
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // --- MÉTRICAS DEL DASHBOARD ---
  const valorInventario = productos.reduce(
    (acc, p) => acc + Number(p.precio) * Number(p.stock),
    0
  );
  const unidadesTotales = productos.reduce((acc, p) => acc + Number(p.stock), 0);
  const productosBajoStock = productos.filter((p) => Number(p.stock) <= 5);
  const ventasAprobadas = pedidos
    .filter((p) => p.transaccion?.estado_transaccion === "Aprobada")
    .reduce((acc, p) => acc + Number(p.total), 0);

  // --- ELIMINACIÓN CON MODAL PERSONALIZADO ---
  const solicitarEliminacion = (tipo, id, nombre) => {
    setConfirmacionEliminar({ tipo, id, nombre });
  };

  const ejecutarEliminacion = async () => {
    if (!confirmacionEliminar) return;
    const { tipo, id } = confirmacionEliminar;
    const rutas = {
      producto: `${API}/productos/${id}`,
      usuario: `${API}/usuarios/${id}`,
      servicio: `${API}/servicios/${id}`,
    };

    try {
      const res = await fetch(rutas[tipo], { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `Error al eliminar ${tipo}.`);
      mostrarAlerta("exito", data.mensaje || "Registro eliminado correctamente.");
      cargarDatos();
    } catch (err) {
      mostrarAlerta("error", err.message);
    } finally {
      setConfirmacionEliminar(null);
    }
  };

  // --- CRUD PRODUCTOS ---
  const abrirCrearProducto = () => {
    setEditandoId(null);
    setFormProd({ ...FORM_PROD_VACIO, categoria_id: categorias[0]?.id || 1 });
    setModalProducto(true);
  };

  const abrirEditarProducto = (prod) => {
    setEditandoId(prod.id);
    setFormProd({
      codigo_sku: prod.codigo_sku,
      nombre: prod.nombre,
      marca: prod.marca,
      descripcion: prod.descripcion || "",
      especificaciones: prod.especificaciones || "",
      precio: prod.precio,
      stock: prod.stock,
      imagen_url: prod.imagen_url || "",
      categoria_id: prod.categoria_id,
      estado: prod.estado,
    });
    setModalProducto(true);
  };

  const guardarProducto = async (e) => {
    e.preventDefault();
    const url = editandoId ? `${API}/productos/${editandoId}` : `${API}/productos`;
    const method = editandoId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formProd,
          precio: parseFloat(formProd.precio),
          stock: parseInt(formProd.stock, 10),
          categoria_id: parseInt(formProd.categoria_id, 10),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Error al guardar producto");

      mostrarAlerta("exito", editandoId ? "Producto actualizado." : "Producto creado.");
      setModalProducto(false);
      cargarDatos();
    } catch (err) {
      mostrarAlerta("error", err.message);
    }
  };

  // --- CRUD SERVICIOS ---
  const abrirCrearServicio = () => {
    setEditandoServicioId(null);
    setFormServicio(FORM_SRV_VACIO);
    setModalServicio(true);
  };

  const abrirEditarServicio = (srv) => {
    setEditandoServicioId(srv.id);
    setFormServicio({
      codigo_sku: srv.codigo_sku,
      nombre: srv.nombre,
      descripcion: srv.descripcion || "",
      caracteristicas: srv.caracteristicas || "",
      condiciones: srv.condiciones || "",
      precio: srv.precio,
      estado: srv.estado,
    });
    setModalServicio(true);
  };

  const guardarServicio = async (e) => {
    e.preventDefault();
    const url = editandoServicioId ? `${API}/servicios/${editandoServicioId}` : `${API}/servicios`;
    const method = editandoServicioId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formServicio,
          precio: parseFloat(formServicio.precio),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Error al guardar servicio");

      mostrarAlerta("exito", editandoServicioId ? "Servicio actualizado." : "Servicio creado.");
      setModalServicio(false);
      cargarDatos();
    } catch (err) {
      mostrarAlerta("error", err.message);
    }
  };

  // --- GESTIÓN DE PEDIDOS ---
  const cambiarEstadoPedido = async (pedidoId, nuevoEstado) => {
    try {
      const res = await fetch(`${API}/pedidos/${pedidoId}/estado`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado_pedido: nuevoEstado }),
      });
      if (!res.ok) throw new Error("No se pudo actualizar el estado del pedido.");
      mostrarAlerta("exito", `Pedido actualizado a ${nuevoEstado}.`);
      cargarDatos();
    } catch (err) {
      mostrarAlerta("error", err.message);
    }
  };

  const pedidosFiltrados = pedidos.filter((p) => {
    const coincideEstado = filtroEstadoPedido === "Todos" || p.estado_pedido === filtroEstadoPedido;
    const t = busquedaPedido.toLowerCase();
    const coincideTexto =
      p.numero_pedido.toLowerCase().includes(t) ||
      p.nombre_cliente.toLowerCase().includes(t) ||
      p.correo_cliente.toLowerCase().includes(t);
    return coincideEstado && coincideTexto;
  });

  // --- CRUD USUARIOS ---
  const actualizarUsuario = async (id, cuerpo, mensajeOk, mensajeError) => {
    try {
      const res = await fetch(`${API}/usuarios/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpo),
      });
      const data = await res.json();
      if (!res.ok) {
        const detalle = Array.isArray(data.detail) ? data.detail[0].msg : data.detail;
        throw new Error(detalle || mensajeError);
      }
      mostrarAlerta("exito", mensajeOk);
      cargarDatos();
    } catch (err) {
      mostrarAlerta("error", err.message || mensajeError);
    }
  };

  const abrirEditarUsuario = (u) => {
    setUsuarioEditando(u);
    setFormUsuario({
      nombre: u.nombre,
      apellido: u.apellido,
      correo: u.correo,
      rol_id: u.rol_id,
      estado: u.estado,
      password: "",
    });
  };

  const guardarEdicionUsuario = async (e) => {
    e.preventDefault();
    if (!usuarioEditando) return;

    const payload = {
      nombre: formUsuario.nombre,
      apellido: formUsuario.apellido,
      correo: formUsuario.correo,
      rol_id: parseInt(formUsuario.rol_id, 10),
      estado: formUsuario.estado,
    };

    if (formUsuario.password.trim()) {
      if (formUsuario.password.trim().length < 8) {
        mostrarAlerta("error", "La nueva contraseña debe tener al menos 8 caracteres.");
        return;
      }
      payload.password = formUsuario.password.trim();
    }

    await actualizarUsuario(
      usuarioEditando.id,
      payload,
      `Datos de ${formUsuario.nombre} actualizados.`,
      "Error al actualizar el usuario."
    );
    setUsuarioEditando(null);
  };

  const cambiarEstadoUsuario = (user) =>
    actualizarUsuario(
      user.id,
      { estado: !user.estado },
      `Estado de ${user.nombre} actualizado.`,
      "Error al cambiar estado."
    );

  const cambiarRolUsuario = (userId, nuevoRolId) =>
    actualizarUsuario(
      userId,
      { rol_id: parseInt(nuevoRolId, 10) },
      "Rol asignado al usuario.",
      "Error al actualizar rol."
    );

  // --- ROLES Y PERMISOS ---
  const crearNuevoRol = async (e) => {
    e.preventDefault();
    if (!nuevoRol.nombre.trim()) return;
    try {
      const res = await fetch(`${API}/roles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoRol),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Error al crear rol");
      setNuevoRol({ nombre: "", descripcion: "" });
      mostrarAlerta("exito", "Nuevo rol creado.");
      cargarDatos();
    } catch (err) {
      mostrarAlerta("error", err.message);
    }
  };

  const togglePermisoRol = async (rol, permisoId) => {
    const actuales = rol.permisos_ids || [];
    const nuevos = actuales.includes(permisoId)
      ? actuales.filter((id) => id !== permisoId)
      : [...actuales, permisoId];
    try {
      const res = await fetch(`${API}/roles/${rol.id}/permisos`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permisos_ids: nuevos }),
      });
      if (!res.ok) throw new Error();
      mostrarAlerta("exito", `Permisos actualizados para ${rol.nombre}.`);
      cargarDatos();
    } catch {
      mostrarAlerta("error", "Error al actualizar permisos.");
    }
  };

  // --- ESTILOS COMPARTIDOS ---
  const claseNav = (modulo, activo) =>
    `w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
      moduloActivo === modulo ? activo : "text-gray-300 hover:bg-gray-800"
    }`;

  const claseInput =
    "w-full px-3 py-2 bg-bitnova-dark border border-gray-700 rounded-lg text-sm text-white focus:border-bitnova-cyan focus:outline-none";

  return (
    <div className="min-h-screen bg-bitnova-dark text-white flex">
      {/* SIDEBAR */}
      <aside className="w-64 bg-bitnova-card border-r border-gray-800 flex flex-col justify-between p-4 shrink-0">
        <div>
          <div className="mb-8 px-2">
            <h2 className="text-xl font-extrabold tracking-wider text-bitnova-cyan">BITNOVA ADMIN</h2>
            <p className="text-xs text-gray-400 mt-1">Rol: {usuario?.rol || "Invitado"}</p>
          </div>

          <nav className="space-y-1.5">
            <button
              onClick={() => setModuloActivo("dashboard")}
              className={claseNav(
                "dashboard",
                "bg-gradient-to-r from-bitnova-cyan to-cyan-400 text-bitnova-dark font-bold shadow-neon-cyan"
              )}
            >
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </button>

            <button
              onClick={() => setModuloActivo("productos")}
              className={claseNav("productos", "bg-bitnova-cyan text-bitnova-dark font-bold shadow-neon-cyan")}
            >
              <Package className="w-4 h-4" /> Productos Tech
            </button>

            <button
              onClick={() => setModuloActivo("servicios")}
              className={claseNav("servicios", "bg-bitnova-cyan text-bitnova-dark font-bold shadow-neon-cyan")}
            >
              <Wrench className="w-4 h-4" /> Servicios Tech
            </button>

            <button
              onClick={() => setModuloActivo("pedidos")}
              className={claseNav("pedidos", "bg-bitnova-purple text-white font-bold shadow-neon-purple")}
            >
              <ShoppingBag className="w-4 h-4" /> Pedidos y Pagos
            </button>

            {puedeGestionarUsuarios && (
              <button
                onClick={() => setModuloActivo("usuarios")}
                className={claseNav("usuarios", "bg-bitnova-purple text-white font-bold shadow-neon-purple")}
              >
                <Users className="w-4 h-4" /> Usuarios
              </button>
            )}

            {esAdmin && (
              <button
                onClick={() => setModuloActivo("roles")}
                className={claseNav("roles", "bg-bitnova-purple text-white font-bold shadow-neon-purple")}
              >
                <Shield className="w-4 h-4" /> Roles y Permisos
              </button>
            )}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-gray-800">
          <Link
            to="/"
            className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-gray-300 hover:bg-gray-800 transition"
          >
            <Home className="w-4 h-4" /> Ver Tienda Pública
          </Link>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition"
          >
            <LogOut className="w-4 h-4" /> Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {alerta.texto && (
          <div
            className={`mb-6 p-4 rounded-xl border flex items-center gap-2 text-sm ${
              alerta.tipo === "exito"
                ? "bg-emerald-500/10 border-emerald-500 text-emerald-300"
                : "bg-red-500/10 border-red-500 text-red-300"
            }`}
          >
            {alerta.tipo === "exito" ? (
              <CheckCircle className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{alerta.texto}</span>
          </div>
        )}

        {/* MÓDULO DASHBOARD */}
        {moduloActivo === "dashboard" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-white">Panel General — Bitnova</h1>
              <p className="text-xs text-gray-400 mt-1">
                Resumen en tiempo real del inventario tecnológico, ventas y usuarios registrados.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-bitnova-card p-5 rounded-xl border border-gray-800">
                <div className="flex items-center justify-between text-gray-400 text-xs mb-2">
                  <span>Ventas Aprobadas</span>
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-2xl font-bold text-emerald-400">
                  ${ventasAprobadas.toLocaleString("es-CO")}
                </p>
                <p className="text-xs text-gray-400 mt-1">{pedidos.length} pedidos registrados</p>
              </div>

              <div className="bg-bitnova-card p-5 rounded-xl border border-gray-800">
                <div className="flex items-center justify-between text-gray-400 text-xs mb-2">
                  <span>Valor Inventario</span>
                  <Layers className="w-4 h-4 text-bitnova-cyan" />
                </div>
                <p className="text-2xl font-bold text-bitnova-cyan">
                  ${valorInventario.toLocaleString("es-CO")}
                </p>
                <p className="text-xs text-gray-400 mt-1">{unidadesTotales} unidades en bodega</p>
              </div>

              <div className="bg-bitnova-card p-5 rounded-xl border border-gray-800">
                <div className="flex items-center justify-between text-gray-400 text-xs mb-2">
                  <span>Catálogo Activo</span>
                  <Package className="w-4 h-4 text-bitnova-purple" />
                </div>
                <p className="text-2xl font-bold text-white">
                  {productos.length} Prod. / {servicios.length} Serv.
                </p>
                <p className="text-xs text-gray-400 mt-1">{usuarios.length} usuarios registrados</p>
              </div>

              <div className="bg-bitnova-card p-5 rounded-xl border border-gray-800">
                <div className="flex items-center justify-between text-gray-400 text-xs mb-2">
                  <span>Stock Bajo (≤ 5)</span>
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-2xl font-bold text-amber-400">{productosBajoStock.length}</p>
                <p className="text-xs text-gray-400 mt-1">Productos por reabastecer</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-bitnova-card p-6 rounded-xl border border-gray-800 space-y-4">
                <h2 className="text-base font-bold text-white">Inventario por Categoría</h2>
                {categorias.map((cat) => {
                  const count = productos.filter((p) => p.categoria_id === cat.id).length;
                  const porcentaje = productos.length
                    ? Math.round((count / productos.length) * 100)
                    : 0;
                  return (
                    <div key={cat.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-200 font-medium">{cat.nombre}</span>
                        <span className="text-gray-400">
                          {count} productos ({porcentaje}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-bitnova-cyan to-bitnova-purple rounded-full"
                          style={{ width: `${porcentaje}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-bitnova-card p-6 rounded-xl border border-gray-800 space-y-4">
                <h2 className="text-base font-bold text-white">Productos Críticos (Stock Bajo)</h2>
                {productosBajoStock.length === 0 ? (
                  <p className="text-xs text-gray-400">
                    Todo el inventario tiene existencias suficientes.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {productosBajoStock.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-gray-900/70 border border-gray-800"
                      >
                        <div>
                          <p className="text-sm font-semibold text-white">{p.nombre}</p>
                          <p className="text-xs text-gray-400">
                            {p.marca} • {p.codigo_sku}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300">
                          Quedan {p.stock}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MÓDULO PRODUCTOS TECH */}
        {moduloActivo === "productos" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold text-white">Gestión de Productos Tecnológicos</h1>
              <button
                onClick={abrirCrearProducto}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-bitnova-cyan text-bitnova-dark font-bold text-sm hover:bg-cyan-300 shadow-neon-cyan transition"
              >
                <Plus className="w-4 h-4" /> Nuevo Producto
              </button>
            </div>

            <div className="bg-bitnova-card rounded-xl border border-gray-800 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-900 text-gray-400 uppercase text-xs">
                  <tr>
                    <th className="p-4">SKU</th>
                    <th className="p-4">Producto</th>
                    <th className="p-4">Marca</th>
                    <th className="p-4">Precio</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {productos.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-800/40">
                      <td className="p-4 font-mono text-xs text-bitnova-cyan">{p.codigo_sku}</td>
                      <td className="p-4 font-semibold text-white">{p.nombre}</td>
                      <td className="p-4 text-gray-400">{p.marca}</td>
                      <td className="p-4 text-emerald-400 font-bold">
                        ${Number(p.precio).toLocaleString("es-CO")}
                      </td>
                      <td className="p-4">{p.stock}</td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            p.estado
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-red-500/20 text-red-300"
                          }`}
                        >
                          {p.estado ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => abrirEditarProducto(p)}
                          className="p-1.5 rounded bg-cyan-500/10 text-bitnova-cyan hover:bg-cyan-500/30"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {esAdmin && (
                          <button
                            onClick={() => solicitarEliminacion("producto", p.id, p.nombre)}
                            className="p-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/30"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MÓDULO SERVICIOS TECH */}
        {moduloActivo === "servicios" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold text-white">Gestión de Servicios Tecnológicos</h1>
              <button
                onClick={abrirCrearServicio}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-bitnova-cyan text-bitnova-dark font-bold text-sm hover:bg-cyan-300 shadow-neon-cyan transition"
              >
                <Plus className="w-4 h-4" /> Nuevo Servicio
              </button>
            </div>

            <div className="bg-bitnova-card rounded-xl border border-gray-800 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-900 text-gray-400 uppercase text-xs">
                  <tr>
                    <th className="p-4">SKU</th>
                    <th className="p-4">Servicio</th>
                    <th className="p-4">Tarifa</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {servicios.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-800/40">
                      <td className="p-4 font-mono text-xs text-bitnova-cyan">{s.codigo_sku}</td>
                      <td className="p-4 font-semibold text-white">{s.nombre}</td>
                      <td className="p-4 text-emerald-400 font-bold">
                        ${Number(s.precio).toLocaleString("es-CO")}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            s.estado
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-red-500/20 text-red-300"
                          }`}
                        >
                          {s.estado ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => abrirEditarServicio(s)}
                          className="p-1.5 rounded bg-cyan-500/10 text-bitnova-cyan hover:bg-cyan-500/30"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {esAdmin && (
                          <button
                            onClick={() => solicitarEliminacion("servicio", s.id, s.nombre)}
                            className="p-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/30"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MÓDULO HISTORIAL DE PEDIDOS Y PAGOS WOMPI */}
        {moduloActivo === "pedidos" && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Historial de Compras y Pagos (Wompi)
                </h1>
                <p className="text-xs text-gray-400 mt-1">
                  Ingresos aprobados:{" "}
                  <strong className="text-emerald-400">
                    ${ventasAprobadas.toLocaleString("es-CO")} COP
                  </strong>{" "}
                  • Total órdenes:{" "}
                  <strong className="text-bitnova-cyan">{pedidos.length}</strong>
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <input
                  type="text"
                  placeholder="Buscar por # pedido o cliente..."
                  value={busquedaPedido}
                  onChange={(e) => setBusquedaPedido(e.target.value)}
                  className="px-3 py-2 bg-bitnova-card border border-gray-700 rounded-lg text-xs text-white focus:border-bitnova-cyan focus:outline-none"
                />
                <select
                  value={filtroEstadoPedido}
                  onChange={(e) => setFiltroEstadoPedido(e.target.value)}
                  className="px-3 py-2 bg-bitnova-card border border-gray-700 rounded-lg text-xs text-white"
                >
                  <option value="Todos">Todos los estados</option>
                  <option value="Pendiente">Pendiente</option>
                  <option value="Procesando">Procesando</option>
                  <option value="Enviado">Enviado</option>
                  <option value="Entregado">Entregado</option>
                  <option value="Cancelado">Cancelado</option>
                </select>
              </div>
            </div>

            <div className="bg-bitnova-card rounded-xl border border-gray-800 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-900 text-gray-400 uppercase text-xs">
                  <tr>
                    <th className="p-4"># Pedido / Fecha</th>
                    <th className="p-4">Cliente</th>
                    <th className="p-4">Ref. Pago / Método</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Estado Pago</th>
                    <th className="p-4">Estado Compra</th>
                    <th className="p-4 text-right">Detalle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {pedidosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="p-8 text-center text-gray-400 text-xs">
                        No hay compras o pagos registrados aún.
                      </td>
                    </tr>
                  ) : (
                    pedidosFiltrados.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-800/40">
                        <td className="p-4">
                          <span className="font-mono text-xs text-bitnova-cyan font-bold block">
                            {p.numero_pedido}
                          </span>
                          <span className="text-[11px] text-gray-400">
                            {p.fecha_creacion
                              ? new Date(p.fecha_creacion).toLocaleDateString("es-CO")
                              : "—"}
                          </span>
                        </td>
                        <td className="p-4">
                          <p className="font-semibold text-white">{p.nombre_cliente}</p>
                          <p className="text-xs text-gray-400">{p.correo_cliente}</p>
                        </td>
                        <td className="p-4 text-xs">
                          <span className="font-mono text-gray-300 block">
                            {p.transaccion?.referencia_wompi || "—"}
                          </span>
                          <span className="text-gray-400">
                            {p.transaccion?.metodo_pago || "Wompi"}
                          </span>
                        </td>
                        <td className="p-4 text-emerald-400 font-bold">
                          ${Number(p.total).toLocaleString("es-CO")}
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 text-bitnova-cyan">
                            {p.transaccion?.estado_transaccion || "Pendiente"}
                          </span>
                        </td>
                        <td className="p-4">
                          <select
                            value={p.estado_pedido}
                            onChange={(e) => cambiarEstadoPedido(p.id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg bg-bitnova-dark border border-gray-700 text-xs text-white"
                          >
                            <option value="Pendiente">Pendiente</option>
                            <option value="Procesando">Procesando</option>
                            <option value="Enviado">Enviado</option>
                            <option value="Entregado">Entregado</option>
                            <option value="Cancelado">Cancelado</option>
                          </select>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => setPedidoDetalle(p)}
                            className="p-1.5 rounded bg-purple-500/15 text-purple-300 hover:bg-purple-500/30"
                            title="Ver detalle"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MÓDULO USUARIOS */}
        {moduloActivo === "usuarios" && puedeGestionarUsuarios && (
          <div>
            <h1 className="text-2xl font-bold text-white mb-6">
              Gestión de Usuarios, Claves y Estados
            </h1>

            <div className="bg-bitnova-card rounded-xl border border-gray-800 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-900 text-gray-400 uppercase text-xs">
                  <tr>
                    <th className="p-4">Nombre Completo</th>
                    <th className="p-4">Correo Electrónico</th>
                    <th className="p-4">Rol Asignado</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {usuarios.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-800/40">
                      <td className="p-4 font-semibold text-white">
                        {u.nombre} {u.apellido}
                      </td>
                      <td className="p-4 text-gray-300">{u.correo}</td>
                      <td className="p-4">
                        {esAdmin ? (
                          <select
                            value={u.rol_id}
                            onChange={(e) => cambiarRolUsuario(u.id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg bg-bitnova-dark border border-gray-700 text-xs text-white"
                          >
                            {roles.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.nombre}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs text-gray-300">
                            {roles.find((r) => r.id === u.rol_id)?.nombre || "Usuario"}
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => cambiarEstadoUsuario(u)}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            u.estado
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-red-500/20 text-red-300"
                          }`}
                        >
                          {u.estado ? "Activo" : "Inactivo"}
                        </button>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => abrirEditarUsuario(u)}
                          className="p-1.5 rounded bg-cyan-500/10 text-bitnova-cyan hover:bg-cyan-500/30"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {esAdmin && (
                          <button
                            onClick={() =>
                              solicitarEliminacion("usuario", u.id, `${u.nombre} ${u.apellido}`)
                            }
                            className="p-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/30"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MÓDULO ROLES Y PERMISOS */}
        {moduloActivo === "roles" && esAdmin && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">Configuración de Roles y Permisos</h1>

            <form
              onSubmit={crearNuevoRol}
              className="bg-bitnova-card p-5 rounded-xl border border-gray-800 grid grid-cols-1 md:grid-cols-12 gap-3"
            >
              <input
                type="text"
                required
                maxLength={30}
                placeholder="Nombre del nuevo rol (ej: Supervisor)"
                value={nuevoRol.nombre}
                onChange={(e) => setNuevoRol({ ...nuevoRol, nombre: e.target.value })}
                className={`${claseInput} md:col-span-4 min-w-0`}
              />
              <input
                type="text"
                maxLength={80}
                placeholder="Descripción breve (máx. 80 caracteres)"
                value={nuevoRol.descripcion}
                onChange={(e) => setNuevoRol({ ...nuevoRol, descripcion: e.target.value })}
                className={`${claseInput} md:col-span-6 min-w-0`}
              />
              <button
                type="submit"
                className="md:col-span-2 px-4 py-2 rounded-lg bg-bitnova-cyan text-bitnova-dark font-bold text-sm hover:bg-cyan-300 transition"
              >
                + Crear Rol
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {roles.map((rol) => (
                <div
                  key={rol.id}
                  className="bg-bitnova-card p-6 rounded-2xl border border-cyan-500/20 space-y-4"
                >
                  <div className="border-b border-gray-800 pb-3">
                    <h3 className="text-lg font-extrabold text-bitnova-cyan">{rol.nombre}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {rol.descripcion || "Sin descripción"}
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold uppercase text-gray-400">Permisos Habilitados:</p>
                    {permisos.map((perm) => {
                      const activo = (rol.permisos_ids || []).includes(perm.id);
                      return (
                        <label
                          key={perm.id}
                          className="flex items-center gap-2.5 text-sm text-gray-300 cursor-pointer hover:text-white"
                        >
                          <input
                            type="checkbox"
                            checked={activo}
                            onChange={() => togglePermisoRol(rol, perm.id)}
                            className="accent-bitnova-cyan w-4 h-4 rounded"
                          />
                          <span>{perm.nombre}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODAL PRODUCTO */}
        {modalProducto && (
          <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
            <form
              onSubmit={guardarProducto}
              className="bg-bitnova-card border border-gray-800 rounded-2xl p-6 w-full max-w-lg space-y-4"
            >
              <h2 className="text-lg font-bold text-white">
                {editandoId ? "Editar Producto Tecnológico" : "Nuevo Producto Tecnológico"}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  disabled={!!editandoId}
                  placeholder="Código SKU"
                  value={formProd.codigo_sku}
                  onChange={(e) => setFormProd({ ...formProd, codigo_sku: e.target.value })}
                  className={claseInput}
                />
                <input
                  type="text"
                  required
                  placeholder="Marca"
                  value={formProd.marca}
                  onChange={(e) => setFormProd({ ...formProd, marca: e.target.value })}
                  className={claseInput}
                />
              </div>

              <input
                type="text"
                required
                placeholder="Nombre del producto"
                value={formProd.nombre}
                onChange={(e) => setFormProd({ ...formProd, nombre: e.target.value })}
                className={claseInput}
              />

              <input
                type="text"
                placeholder="Especificaciones"
                value={formProd.especificaciones}
                onChange={(e) => setFormProd({ ...formProd, especificaciones: e.target.value })}
                className={claseInput}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  placeholder="Precio"
                  value={formProd.precio}
                  onChange={(e) => setFormProd({ ...formProd, precio: e.target.value })}
                  className={claseInput}
                />
                <input
                  type="number"
                  required
                  placeholder="Stock"
                  value={formProd.stock}
                  onChange={(e) => setFormProd({ ...formProd, stock: e.target.value })}
                  className={claseInput}
                />
              </div>

              <select
                value={formProd.categoria_id}
                onChange={(e) => setFormProd({ ...formProd, categoria_id: e.target.value })}
                className={claseInput}
              >
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>

              <input
                type="url"
                placeholder="URL de la imagen del producto"
                value={formProd.imagen_url}
                onChange={(e) => setFormProd({ ...formProd, imagen_url: e.target.value })}
                className={claseInput}
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalProducto(false)}
                  className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-bitnova-cyan text-bitnova-dark font-bold text-sm"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MODAL SERVICIO */}
        {modalServicio && (
          <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
            <form
              onSubmit={guardarServicio}
              className="bg-bitnova-card border border-gray-800 rounded-2xl p-6 w-full max-w-lg space-y-4"
            >
              <h2 className="text-lg font-bold text-white">
                {editandoServicioId ? "Editar Servicio Tecnológico" : "Nuevo Servicio Tecnológico"}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  disabled={!!editandoServicioId}
                  placeholder="SKU (ej: SRV-005)"
                  value={formServicio.codigo_sku}
                  onChange={(e) => setFormServicio({ ...formServicio, codigo_sku: e.target.value })}
                  className={claseInput}
                />
                <input
                  type="number"
                  required
                  placeholder="Tarifa COP"
                  value={formServicio.precio}
                  onChange={(e) => setFormServicio({ ...formServicio, precio: e.target.value })}
                  className={claseInput}
                />
              </div>

              <input
                type="text"
                required
                placeholder="Nombre del servicio"
                value={formServicio.nombre}
                onChange={(e) => setFormServicio({ ...formServicio, nombre: e.target.value })}
                className={claseInput}
              />

              <textarea
                rows="2"
                required
                placeholder="Descripción del servicio"
                value={formServicio.descripcion}
                onChange={(e) => setFormServicio({ ...formServicio, descripcion: e.target.value })}
                className={claseInput}
              />

              <input
                type="text"
                placeholder="Características separadas por |"
                value={formServicio.caracteristicas}
                onChange={(e) =>
                  setFormServicio({ ...formServicio, caracteristicas: e.target.value })
                }
                className={claseInput}
              />

              <input
                type="text"
                placeholder="Condiciones de prestación"
                value={formServicio.condiciones}
                onChange={(e) => setFormServicio({ ...formServicio, condiciones: e.target.value })}
                className={claseInput}
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalServicio(false)}
                  className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-bitnova-cyan text-bitnova-dark font-bold text-sm"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MODAL DETALLE DE PEDIDO Y TRANSACCIÓN WOMPI */}
        {pedidoDetalle && (
          <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
            <div className="bg-bitnova-card border border-gray-800 rounded-2xl p-6 w-full max-w-lg space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">
                  Detalle de Compra {pedidoDetalle.numero_pedido}
                </h2>
                <CreditCard className="w-5 h-5 text-bitnova-cyan" />
              </div>

              <div className="text-xs text-gray-300 space-y-1 bg-gray-900/70 p-3.5 rounded-xl border border-gray-800">
                <p className="font-semibold text-white">
                  {pedidoDetalle.nombre_cliente} ({pedidoDetalle.telefono_contacto})
                </p>
                <p>{pedidoDetalle.correo_cliente}</p>
                <p className="text-gray-400">
                  {pedidoDetalle.direccion_entrega}, {pedidoDetalle.ciudad} -{" "}
                  {pedidoDetalle.departamento}
                </p>
                {pedidoDetalle.transaccion && (
                  <p className="pt-1 text-bitnova-cyan font-mono">
                    Wompi: {pedidoDetalle.transaccion.referencia_wompi} (
                    {pedidoDetalle.transaccion.estado_transaccion})
                  </p>
                )}
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {pedidoDetalle.detalles?.map((d, idx) => (
                  <div
                    key={d.id || idx}
                    className="flex justify-between text-xs py-2 border-b border-gray-800"
                  >
                    <span className="text-gray-200">
                      {d.cantidad}x {d.nombre_item} ({d.tipo_item})
                    </span>
                    <span className="text-emerald-400 font-semibold">
                      ${Number(d.subtotal).toLocaleString("es-CO")}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-sm font-bold text-emerald-400">
                  Total: ${Number(pedidoDetalle.total).toLocaleString("es-CO")}
                </span>
                <button
                  onClick={() => setPedidoDetalle(null)}
                  className="px-4 py-2 rounded-lg bg-gray-800 text-gray-200 text-xs font-bold"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL EDITAR USUARIO */}
        {usuarioEditando && (
          <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
            <form
              onSubmit={guardarEdicionUsuario}
              className="bg-bitnova-card border border-gray-800 rounded-2xl p-6 w-full max-w-md space-y-4"
            >
              <h2 className="text-lg font-bold text-white">Editar Usuario</h2>

              <div className="space-y-1">
                <label className="text-xs text-gray-400">Nombre *</label>
                <input
                  type="text"
                  required
                  value={formUsuario.nombre}
                  onChange={(e) => setFormUsuario({ ...formUsuario, nombre: e.target.value })}
                  className={claseInput}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400">Apellido *</label>
                <input
                  type="text"
                  required
                  value={formUsuario.apellido}
                  onChange={(e) => setFormUsuario({ ...formUsuario, apellido: e.target.value })}
                  className={claseInput}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400">Correo electrónico *</label>
                <input
                  type="email"
                  required
                  value={formUsuario.correo}
                  onChange={(e) => setFormUsuario({ ...formUsuario, correo: e.target.value })}
                  className={claseInput}
                />
              </div>

              {esAdmin && (
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Rol asignado</label>
                  <select
                    value={formUsuario.rol_id}
                    onChange={(e) => setFormUsuario({ ...formUsuario, rol_id: e.target.value })}
                    className={claseInput}
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs text-gray-400">Estado de la cuenta</label>
                <select
                  value={formUsuario.estado ? "true" : "false"}
                  onChange={(e) =>
                    setFormUsuario({ ...formUsuario, estado: e.target.value === "true" })
                  }
                  className={claseInput}
                >
                  <option value="true">Activo</option>
                  <option value="false">Inactivo</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400">
                  Nueva contraseña (dejar vacío para mantener la actual)
                </label>
                <input
                  type="password"
                  placeholder="Mínimo 8 caracteres..."
                  value={formUsuario.password}
                  onChange={(e) => setFormUsuario({ ...formUsuario, password: e.target.value })}
                  className={claseInput}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUsuarioEditando(null)}
                  className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-bitnova-cyan text-bitnova-dark font-bold text-sm"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MODAL CONFIRMACIÓN DE ELIMINACIÓN (DISEÑO BITNOVA) */}
        {confirmacionEliminar && (
          <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
            <div className="bg-bitnova-card border border-gray-800 rounded-2xl p-6 w-full max-w-md space-y-4">
              <h2 className="text-lg font-bold text-white">Confirmar Eliminación</h2>
              <p className="text-sm text-gray-300">
                ¿Estás seguro de que deseas eliminar{" "}
                <strong className="text-white">{confirmacionEliminar.nombre}</strong>? Esta acción
                no se puede deshacer.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmacionEliminar(null)}
                  className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium transition"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={ejecutarEliminacion}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-bold transition"
                >
                  Sí, eliminar
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}








