import { useState } from "react";
import { Mail, ArrowLeft, CheckCircle, AlertCircle } from "lucide-react";

const API = ["http:/", "127.0.0.1:8000", "api"].join("/");

export default function RecoverPassword({ onBack }) {
  const [correo, setCorreo] = useState("");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  const validarCorreo = (valor) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!valor.trim()) return "El correo electrónico es obligatorio.";
    if (!regex.test(valor)) return "Ingresa un formato de correo válido.";
    return "";
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setCorreo(val);
    setError(validarCorreo(val));
    setMensaje("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validarCorreo(correo);
    if (err) {
      setError(err);
      return;
    }

    setCargando(true);
    setError("");
    setMensaje("");

    try {
      const res = await fetch(`${API}/auth/recover-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.detail || "Error al procesar la solicitud.");
      setMensaje(data.mensaje);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-bitnova-card p-8 rounded-2xl border border-purple-500/40 shadow-neon-purple">
      <h2 className="text-2xl font-extrabold text-white mb-2">Recuperar Contraseña</h2>
      <p className="text-sm text-gray-400 mb-6">
        Ingresa el correo asociado a tu cuenta Bitnova para enviarte los pasos de restablecimiento.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Correo electrónico</label>
          <div className="relative">
            <Mail className="w-5 h-5 text-purple-400 absolute left-3 top-3" />
            <input
              type="email"
              value={correo}
              onChange={handleChange}
              placeholder="usuario@bitnova.com"
              className={`w-full pl-10 pr-4 py-2.5 bg-bitnova-dark border rounded-lg text-white focus:outline-none ${
                error ? "border-red-500" : correo ? "border-emerald-500" : "border-gray-700 focus:border-purple-400"
              }`}
            />
          </div>
          {error && (
            <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {error}
            </p>
          )}
        </div>

        {mensaje && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" /> {mensaje}
          </div>
        )}

        <button
          type="submit"
          disabled={cargando}
          className="w-full py-2.5 rounded-lg bg-bitnova-purple hover:bg-purple-500 text-white font-bold transition shadow-neon-purple disabled:opacity-50"
        >
          {cargando ? "Enviando..." : "Recuperar contraseña"}
        </button>
      </form>

      <button
        onClick={onBack}
        className="mt-6 flex items-center justify-center gap-2 w-full text-sm text-gray-400 hover:text-bitnova-cyan transition"
      >
        <ArrowLeft className="w-4 h-4" /> Volver al inicio de sesión
      </button>
    </div>
  );
}
