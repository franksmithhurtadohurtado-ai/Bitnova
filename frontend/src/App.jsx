import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ShoppingCart from "./components/ShoppingCart";
import FloatingMenu from "./components/FloatingMenu";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Services from "./pages/Services";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import AdminPanel from "./pages/AdminPanel";
import { useCart } from "./hooks/useCart";

// Roles que pueden entrar al panel administrativo
const ROLES_PANEL = ["Administrador", "Supervisor", "Empleado"];

function PublicLayout({
  children,
  usuario,
  onLogout,
  cart,
}) {
  return (
    <div className="min-h-screen flex flex-col bg-bitnova-dark">
      <Navbar
        usuario={usuario}
        onLogout={onLogout}
        totalCarrito={cart.totalUnidades}
        onAbrirCarrito={() => cart.setCarritoAbierto(true)}
      />
      <main className="flex-1">{children}</main>
      <Footer />
      <ShoppingCart
        items={cart.items}
        abierto={cart.carritoAbierto}
        onCerrar={() => cart.setCarritoAbierto(false)}
        onCambiarCantidad={cart.cambiarCantidad}
        onEliminar={cart.eliminarItem}
        subtotal={cart.subtotal}
        costoEnvio={cart.costoEnvio}
        total={cart.total}
      />
      <FloatingMenu usuario={usuario} oculto={cart.carritoAbierto} />
    </div>
  );
}

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const cart = useCart();

  useEffect(() => {
    const guardado = localStorage.getItem("bitnova_user") || sessionStorage.getItem("bitnova_user");
    if (guardado) {
      try {
        setUsuario(JSON.parse(guardado));
      } catch {
        localStorage.removeItem("bitnova_user");
      }
    }
  }, []);

  const handleLoginSuccess = (datosUsuario, recordarme) => {
    setUsuario(datosUsuario);
    if (recordarme) {
      localStorage.setItem("bitnova_user", JSON.stringify(datosUsuario));
    } else {
      sessionStorage.setItem("bitnova_user", JSON.stringify(datosUsuario));
    }
  };

  const handleLogout = () => {
    setUsuario(null);
    localStorage.removeItem("bitnova_user");
    sessionStorage.removeItem("bitnova_user");
  };

  const puedeEntrarAdmin = usuario && ROLES_PANEL.includes(usuario.rol);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <PublicLayout usuario={usuario} onLogout={handleLogout} cart={cart}>
              <Home onAgregarCarrito={cart.agregarItem} />
            </PublicLayout>
          }
        />
        <Route
          path="/productos"
          element={
            <PublicLayout usuario={usuario} onLogout={handleLogout} cart={cart}>
              <Products onAgregarCarrito={cart.agregarItem} />
            </PublicLayout>
          }
        />
        <Route
          path="/productos/:id"
          element={
            <PublicLayout usuario={usuario} onLogout={handleLogout} cart={cart}>
              <ProductDetail onAgregarCarrito={cart.agregarItem} />
            </PublicLayout>
          }
        />
        <Route
          path="/servicios"
          element={
            <PublicLayout usuario={usuario} onLogout={handleLogout} cart={cart}>
              <Services onAgregarCarrito={cart.agregarItem} />
            </PublicLayout>
          }
        />
        <Route
          path="/checkout"
          element={
            <PublicLayout usuario={usuario} onLogout={handleLogout} cart={cart}>
              <Checkout
                usuario={usuario}
                items={cart.items}
                subtotal={cart.subtotal}
                costoEnvio={cart.costoEnvio}
                total={cart.total}
                onVaciarCarrito={cart.vaciarCarrito}
              />
            </PublicLayout>
          }
        />
        <Route
          path="/mis-pedidos"
          element={
            <PublicLayout usuario={usuario} onLogout={handleLogout} cart={cart}>
              <MyOrders usuario={usuario} />
            </PublicLayout>
          }
        />
        <Route
          path="/quienes-somos"
          element={
            <PublicLayout usuario={usuario} onLogout={handleLogout} cart={cart}>
              <About />
            </PublicLayout>
          }
        />
        <Route
          path="/contacto"
          element={
            <PublicLayout usuario={usuario} onLogout={handleLogout} cart={cart}>
              <Contact />
            </PublicLayout>
          }
        />
        <Route
          path="/login"
          element={
            <PublicLayout usuario={usuario} onLogout={handleLogout} cart={cart}>
              <Login onLoginSuccess={handleLoginSuccess} />
            </PublicLayout>
          }
        />

        <Route
          path="/admin"
          element={
            puedeEntrarAdmin ? (
              <AdminPanel usuario={usuario} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
