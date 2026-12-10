import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Cpu, Menu, X, User, ShieldCheck, LogOut, ShoppingCart } from "lucide-react";

export default function Navbar({ usuario, onLogout, totalCarrito = 0, onAbrirCarrito }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const location = useLocation();

  const esActivo = (ruta) =>
    location.pathname === ruta ? "text-bitnova-cyan font-semibold" : "text-gray-300 hover:text-bitnova-cyan";

  const enlaces = [
    { nombre: "Inicio", ruta: "/" },
    { nombre: "Productos", ruta: "/productos" },
    { nombre: "Servicios", ruta: "/servicios" },
    { nombre: "¿Quiénes Somos?", ruta: "/quienes-somos" },
    { nombre: "Contacto", ruta: "/contacto" },
  ];

  return (
    <nav className="fixed top-0 left-0 w-full z-40 bg-bitnova-dark/90 backdrop-blur-md border-b border-cyan-500/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-bitnova-cyan shadow-neon-cyan group-hover:scale-105 transition">
              <Cpu className="w-6 h-6 text-bitnova-cyan" />
            </div>
            <span className="text-2xl font-extrabold tracking-wider bg-gradient-to-r from-bitnova-cyan to-bitnova-purple bg-clip-text text-transparent">
              BITNOVA
            </span>
          </Link>

          {/* Menú Desktop */}
          <div className="hidden lg:flex items-center gap-6">
            {enlaces.map((item) => (
              <Link key={item.ruta} to={item.ruta} className={`text-sm transition ${esActivo(item.ruta)}`}>
                {item.nombre}
              </Link>
            ))}

            {usuario && (
              <Link to="/mis-pedidos" className={`text-sm transition ${esActivo("/mis-pedidos")}`}>
                Mis Pedidos
              </Link>
            )}

            {/* Botón Carrito */}
            <button
              onClick={onAbrirCarrito}
              className="relative p-2 rounded-lg bg-gray-900 border border-cyan-500/30 text-bitnova-cyan hover:bg-cyan-500/10 transition"
              title="Abrir Carrito de Compras"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalCarrito > 0 && (
                <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full bg-bitnova-purple text-white text-[10px] font-extrabold">
                  {totalCarrito}
                </span>
              )}
            </button>

            {usuario ? (
              <div className="flex items-center gap-3 pl-3 border-l border-gray-700">
                {(usuario.rol === "Administrador" || usuario.rol === "Empleado") && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bitnova-purple/20 border border-bitnova-purple text-purple-300 text-xs font-semibold hover:bg-bitnova-purple hover:text-white transition"
                  >
                    <ShieldCheck className="w-4 h-4" /> Panel Admin
                  </Link>
                )}
                <span className="text-xs text-gray-300">
                  Hola, <strong className="text-bitnova-cyan">{usuario.nombre}</strong>
                </span>
                <button
                  onClick={onLogout}
                  title="Cerrar sesión"
                  className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-bitnova-cyan text-bitnova-dark font-bold text-sm hover:bg-cyan-300 shadow-neon-cyan transition"
              >
                <User className="w-4 h-4" /> Iniciar Sesión
              </Link>
            )}
          </div>

          {/* Botón Hamburguesa + Carrito Móvil */}
          <div className="lg:hidden flex items-center gap-3">
            <button
              onClick={onAbrirCarrito}
              className="relative p-2 rounded-lg bg-gray-900 border border-cyan-500/30 text-bitnova-cyan"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalCarrito > 0 && (
                <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full bg-bitnova-purple text-white text-[10px] font-extrabold">
                  {totalCarrito}
                </span>
              )}
            </button>
            <button onClick={() => setMenuAbierto(!menuAbierto)} className="text-gray-300 hover:text-bitnova-cyan">
              {menuAbierto ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menú Desplegable Móvil */}
      {menuAbierto && (
        <div className="lg:hidden bg-bitnova-card border-b border-cyan-500/30 px-4 pt-2 pb-5 space-y-3">
          {enlaces.map((item) => (
            <Link
              key={item.ruta}
              to={item.ruta}
              onClick={() => setMenuAbierto(false)}
              className="block py-2 text-gray-200 hover:text-bitnova-cyan"
            >
              {item.nombre}
            </Link>
          ))}
          {usuario && (
            <Link
              to="/mis-pedidos"
              onClick={() => setMenuAbierto(false)}
              className="block py-2 text-gray-200 hover:text-bitnova-cyan"
            >
              Mis Pedidos
            </Link>
          )}
          {usuario ? (
            <div className="pt-2 border-t border-gray-800 flex flex-col gap-2">
              {(usuario.rol === "Administrador" || usuario.rol === "Empleado") && (
                <Link
                  to="/admin"
                  onClick={() => setMenuAbierto(false)}
                  className="py-2 text-purple-300 font-semibold"
                >
                  Ir al Panel Administrativo
                </Link>
              )}
              <button
                onClick={() => {
                  onLogout();
                  setMenuAbierto(false);
                }}
                className="text-left py-2 text-red-400 font-semibold"
              >
                Cerrar Sesión ({usuario.nombre})
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              onClick={() => setMenuAbierto(false)}
              className="block w-full text-center py-2 rounded-lg bg-bitnova-cyan text-bitnova-dark font-bold"
            >
              Iniciar Sesión
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
