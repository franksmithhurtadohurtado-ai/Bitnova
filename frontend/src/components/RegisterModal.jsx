import { useState } from "react";
import { X, Check, AlertCircle, ShieldAlert, Eye, EyeOff } from "lucide-react";

const API = "http://127.0.0.1:8000/api";

const claseInput =
  "w-full px-3 py-2 bg-bitnova-dark border border-gray-700 rounded-lg text-sm text-white focus:border-bitnova-cyan focus:outline-none";
const clasePass =
  "w-full pl-3 pr-9 py-2 bg-bitnova-dark border border-gray-700 rounded-lg text-sm text-white focus:border-bitnova-cyan focus:outline-none";

const FORM_INICIAL = {
  nombre: "",
  apellido: "",
  tipo_documento: "CC",
  numero_documento: "",
  direccion: "",
  telefono: "",
  correo: "",
  password: "",
  confirm_password: "",
  acepta_datos: false,
};

const CAMPOS_A_VALIDAR = [
  "nombre",
  "apellido",
  "numero_documento",
  "direccion",
  "telefono",
  "correo",
  "confirm_password",
  "acepta_datos",
];

const validarCampo = (name, value, datos) => {
  switch (name) {
    case "nombre":
    case "apellido":
      if (!value.trim()) return "Este campo es obligatorio.";
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{2,50}$/.test(value)) return "Solo letras (mínimo 2 caracteres).";
      return "";
    case "numero_documento":
      if (!value.trim()) return "Número de documento obligatorio.";
      if (!/^[a-zA-Z0-9]{5,20}$/.test(value)) return "Debe tener entre 5 y 20 caracteres alfanuméricos.";
      return "";
    case "direccion":
      if (!value.trim() || value.length < 5) return "Ingresa una dirección válida.";
      return "";
    case "telefono":
      if (!/^\d{7,15}$/.test(value)) return "Solo números (7 a 15 dígitos).";
      return "";
    case "correo":
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Formato de correo inválido.";
      return "";
    case "confirm_password":
      if (value !== datos.password) return "Las contraseñas no coinciden.";
      return "";
    case "acepta_datos":
      if (!value) return "Debes aceptar el tratamiento de datos.";
      return "";
    default:
      return "";
  }
};

export default function RegisterModal({ isOpen, onClose, onRegisterSuccess }) {
  const [form, setForm] = useState(FORM_INICIAL);
  const [verPass, setVerPass] = useState(false);
  const [verConfirmPass, setVerConfirmPass] = useState(false);
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState("");
  const [cargando, setCargando] = useState(false);

  if (!isOpen) return null;

  const pass = form.password;
  const passMinus = pass.toLowerCase();
  const nombre = form.nombre.trim().toLowerCase();
  const apellido = form.apellido.trim().toLowerCase();

  const reglasPassword = [
    { texto: "Mínimo 10 caracteres", cumple: pass.length >= 10 },
    { texto: "Al menos una letra mayúscula", cumple: /[A-Z]/.test(pass) },
    { texto: "Al menos una letra minúscula", cumple: /[a-z]/.test(pass) },
    { texto: "Al menos un número", cumple: /\d/.test(pass) },
    {
      texto: "Al menos un carácter especial (!@#$*...)",
      cumple: /[!@#$%^&*(),.?":{}|<>_\-+=[\]\\;/`~]/.test(pass),
    },
    {
      texto: "No incluye tu nombre ni apellido",
      cumple:
        pass.length > 0 &&
        (!nombre || !passMinus.includes(nombre)) &&
        (!apellido || !passMinus.includes(apellido)),
    },
    {
      texto: "Coincide con la confirmación",
      cumple: pass.length > 0 && pass === form.confirm_password,
    },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;
    const nuevosDatos = { ...form, [name]: val };
    setForm(nuevosDatos);

    setErrores((prev) => ({
      ...prev,
      [name]: validarCampo(name, val, nuevosDatos),
      ...(name === "password" && nuevosDatos.confirm_password
        ? { confirm_password: validarCampo("confirm_password", nuevosDatos.confirm_password, nuevosDatos) }
        : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorServidor("");

    // Validar TODOS los campos al enviar (no solo los que se tocaron)
    const todosLosErrores = {};
    CAMPOS_A_VALIDAR.forEach((campo) => {
      todosLosErrores[campo] = validarCampo(campo, form[campo], form);
    });
    setErrores(todosLosErrores);

    const passwordValida = reglasPassword.every((r) => r.cumple);
    const hayErrores = Object.values(todosLosErrores).some((err) => err !== "");

    if (!passwordValida || hayErrores) {
      setErrorServidor("Por favor completa todos los campos y cumple todos los requisitos de seguridad.");
      return;
    }

    setCargando(true);
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        const detalle = Array.isArray(data.detail) ? data.detail[0].msg : data.detail;
        throw new Error(detalle || "Error al registrar usuario.");
      }

      setForm(FORM_INICIAL);
      setErrores({});
      onRegisterSuccess("¡Cuenta creada con éxito! Ahora puedes iniciar sesión.");
      onClose();
    } catch (err) {
      setErrorServidor(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-bitnova-card border border-cyan-500/40 rounded-2xl shadow-neon-cyan p-6 sm:p-8 my-8 max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
          title="Cerrar ventana"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-2xl font-extrabold text-white mb-1">Crear Cuenta en Bitnova</h2>
        <p className="text-sm text-gray-400 mb-6">Regístrate para comprar hardware y gestionar tus pedidos.</p>

        {errorServidor && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500 text-red-300 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" /> {errorServidor}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4" noValidate>
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Nombre *</label>
            <input
              type="text"
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              maxLength={50}
              className={claseInput}
            />
            {errores.nombre && <span className="text-xs text-red-400">{errores.nombre}</span>}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Apellido *</label>
            <input
              type="text"
              name="apellido"
              value={form.apellido}
              onChange={handleChange}
              maxLength={50}
              className={claseInput}
            />
            {errores.apellido && <span className="text-xs text-red-400">{errores.apellido}</span>}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Tipo de documento *</label>
            <select
              name="tipo_documento"
              value={form.tipo_documento}
              onChange={handleChange}
              className={claseInput}
            >
              <option value="CC">Cédula de Ciudadanía (CC)</option>
              <option value="CE">Cédula de Extranjería (CE)</option>
              <option value="TI">Tarjeta de Identidad (TI)</option>
              <option value="PAS">Pasaporte</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Número de documento *</label>
            <input
              type="text"
              name="numero_documento"
              value={form.numero_documento}
              onChange={handleChange}
              maxLength={20}
              className={claseInput}
            />
            {errores.numero_documento && (
              <span className="text-xs text-red-400">{errores.numero_documento}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Dirección *</label>
            <input
              type="text"
              name="direccion"
              value={form.direccion}
              onChange={handleChange}
              maxLength={150}
              className={claseInput}
            />
            {errores.direccion && <span className="text-xs text-red-400">{errores.direccion}</span>}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Teléfono *</label>
            <input
              type="tel"
              name="telefono"
              value={form.telefono}
              onChange={handleChange}
              maxLength={15}
              className={claseInput}
            />
            {errores.telefono && <span className="text-xs text-red-400">{errores.telefono}</span>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-gray-300 mb-1">Correo electrónico *</label>
            <input
              type="email"
              name="correo"
              value={form.correo}
              onChange={handleChange}
              className={claseInput}
            />
            {errores.correo && <span className="text-xs text-red-400">{errores.correo}</span>}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Contraseña *</label>
            <div className="relative">
              <input
                type={verPass ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                className={clasePass}
              />
              <button
                type="button"
                onClick={() => setVerPass(!verPass)}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-bitnova-cyan"
              >
                {verPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Confirmar contraseña *</label>
            <div className="relative">
              <input
                type={verConfirmPass ? "text" : "password"}
                name="confirm_password"
                value={form.confirm_password}
                onChange={handleChange}
                className={clasePass}
              />
              <button
                type="button"
                onClick={() => setVerConfirmPass(!verConfirmPass)}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-bitnova-cyan"
              >
                {verConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errores.confirm_password && (
              <span className="text-xs text-red-400">{errores.confirm_password}</span>
            )}
          </div>

          <div className="sm:col-span-2 bg-bitnova-dark p-3 rounded-lg border border-gray-800">
            <p className="text-xs font-semibold text-gray-300 mb-2">Requisitos de seguridad de la contraseña:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {reglasPassword.map((regla, idx) => (
                <div
                  key={idx}
                  className={`flex items-center gap-1.5 text-xs ${
                    regla.cumple ? "text-emerald-400" : "text-gray-500"
                  }`}
                >
                  {regla.cumple ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  <span>{regla.texto}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2 flex items-start gap-2 mt-1">
            <input
              type="checkbox"
              id="acepta_datos"
              name="acepta_datos"
              checked={form.acepta_datos}
              onChange={handleChange}
              className="mt-1 accent-bitnova-cyan"
            />
            <label htmlFor="acepta_datos" className="text-xs text-gray-300">
              Acepto la política de tratamiento de datos personales de Bitnova S.A.S. *
            </label>
          </div>
          {errores.acepta_datos && (
            <span className="sm:col-span-2 text-xs text-red-400">{errores.acepta_datos}</span>
          )}

          <div className="sm:col-span-2 mt-2">
            <button
              type="submit"
              disabled={cargando}
              className="w-full py-2.5 rounded-lg bg-bitnova-cyan hover:bg-cyan-300 text-bitnova-dark font-extrabold text-sm shadow-neon-cyan transition disabled:opacity-50"
            >
              {cargando ? "Registrando..." : "Crear cuenta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}