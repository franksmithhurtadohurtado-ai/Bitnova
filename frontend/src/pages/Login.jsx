import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, AlertCircle, CheckCircle, Eye, EyeOff } from "lucide-react";
import RegisterModal from "../components/RegisterModal";
import RecoverPassword from "../components/RecoverPassword";

const API = ["http:/", "127.0.0.1:8000", "api"].join("/");
const MAX_CORREO = 80;
const MAX_PASSWORD = 32;

export default function Login({ onLoginSuccess }) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [verPassword, setVerPassword] = useState(false);
  const [recordarme, setRecordarme] = useState(false);
  const [errores, setErrores] = useState({});
  const [mensajeExito, setMensajeExito] = useState("");
  const [errorGeneral, setErrorGeneral] = useState("");
  const [cargando, setCargando] = useState(false);

  const [modalRegistroAbierto, setModalRegistroAbierto] = useState(false);
  const [mostrarRecuperar, setMostrarRecuperar] = useState(false);

  const navigate = useNavigate();

  const validar = (campo, valor) => {
    if (campo === "correo") {
      if (!valor.trim()) return "El correo es obligatorio.";
      if (valor.length >= MAX_CORREO) return `Límite máximo de ${MAX_CORREO} caracteres alcanzado.`;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) return "Formato de correo inválido.";
    }
    if (campo === "password") {
      if (!valor.trim()) return "La contraseña es obligatoria.";
      if (valor.length >= MAX_PASSWORD) return `Límite máximo de ${MAX_PASSWORD} caracteres alcanzado.`;
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorGeneral("");
    setMensajeExito("");

    const errCorreo = validar("correo", correo);
    const errPass = validar("password", password);
    setErrores({ correo: errCorreo, password: errPass });

    if (errCorreo && !errCorreo.includes("Límite")) return;
    if (errPass && !errPass.includes("Límite")) return;

    setCargando(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo, password }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.detail || "Credenciales incorrectas.");

      onLoginSuccess(data.usuario, recordarme);

      if (data.usuario.rol === "Administrador" || data.usuario.rol === "Empleado") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      setErrorGeneral(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 flex items-center justify-center">
      {mostrarRecuperar ? (
        <RecoverPassword onBack={() => setMostrarRecuperar(false)} />
      ) : (
        <div className="w-full max-w-md bg-bitnova-card p-8 rounded-2xl border border-cyan-500/40 shadow-neon-cyan">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-extrabold text-white">Bienvenido a Bitnova</h1>
            <p className="text-sm text-gray-400 mt-1">Inicia sesión como Cliente, Empleado o Administrador</p>
          </div>

          {mensajeExito && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" /> {mensajeExito}
            </div>
          )}

          {errorGeneral && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {errorGeneral}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Correo electrónico</label>
              <div className="relative">
                <Mail className="w-5 h-5 text-bitnova-cyan absolute left-3 top-3" />
                <input
                  type="email"
                  maxLength={MAX_CORREO}
                  value={correo}
                  onChange={(e) => {
                    const val = e.target.value.slice(0, MAX_CORREO);
                    setCorreo(val);
                    setErrores({ ...errores, correo: validar("correo", val) });
                  }}
                  placeholder="usuario@bitnova.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-bitnova-dark border border-gray-700 rounded-lg text-white focus:border-bitnova-cyan focus:outline-none"
                />
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-red-400">{errores.correo || ""}</span>
                <span
                  className={`text-xs font-mono ${
                    correo.length >= MAX_CORREO ? "text-amber-400 font-bold" : "text-gray-500"
                  }`}
                >
                  {correo.length}/{MAX_CORREO}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Contraseña</label>
              <div className="relative">
                <Lock className="w-5 h-5 text-bitnova-cyan absolute left-3 top-3" />
                <input
                  type={verPassword ? "text" : "password"}
                  maxLength={MAX_PASSWORD}
                  value={password}
                  onChange={(e) => {
                    const val = e.target.value.slice(0, MAX_PASSWORD);
                    setPassword(val);
                    setErrores({ ...errores, password: validar("password", val) });
                  }}
                  placeholder="••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-bitnova-dark border border-gray-700 rounded-lg text-white focus:border-bitnova-cyan focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setVerPassword(!verPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-bitnova-cyan transition"
                  title={verPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {verPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-red-400">{errores.password || ""}</span>
                <span
                  className={`text-xs font-mono ${
                    password.length >= MAX_PASSWORD ? "text-amber-400 font-bold" : "text-gray-500"
                  }`}
                >
                  {password.length}/{MAX_PASSWORD}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={recordarme}
                  onChange={(e) => setRecordarme(e.target.checked)}
                  className="accent-bitnova-cyan"
                />
                Recordarme
              </label>
              <button
                type="button"
                onClick={() => setMostrarRecuperar(true)}
                className="text-bitnova-cyan hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full py-2.5 rounded-lg bg-bitnova-cyan hover:bg-cyan-300 text-bitnova-dark font-extrabold transition shadow-neon-cyan disabled:opacity-50"
            >
              {cargando ? "Verificando..." : "Iniciar sesión"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-800 text-center">
            <p className="text-sm text-gray-400 mb-3">¿Aún no tienes cuenta en Bitnova?</p>
            <button
              type="button"
              onClick={() => setModalRegistroAbierto(true)}
              className="w-full py-2 rounded-lg border border-bitnova-purple text-purple-300 hover:bg-purple-600/20 font-semibold text-sm transition"
            >
              Crear una cuenta
            </button>
          </div>
        </div>
      )}

      <RegisterModal
        isOpen={modalRegistroAbierto}
        onClose={() => setModalRegistroAbierto(false)}
        onRegisterSuccess={(msg) => setMensajeExito(msg)}
      />
    </div>
  );
}
