import { useState, useRef, useEffect } from "react";
import { Bot, X, Send, RotateCcw, Sparkles, MessageSquarePlus } from "lucide-react";
import { useApi } from "../hooks/useApi";

const MENSAJE_INICIAL = {
  id: 0,
  emisor: "bot",
  texto:
    "¡Hola! Soy **NovaBot**, tu asistente virtual en Bitnova. ¿En qué puedo ayudarte hoy? Puedes escribir tu pregunta o elegir una opción rápida:",
};

const OPCIONES_RAPIDAS = [
  "¿Qué productos tienen disponibles?",
  "¿Qué servicios técnicos ofrecen?",
  "¿Cuáles son los horarios y ubicación?",
  "¿Qué métodos de pago aceptan?",
];

const TELEFONO_WHATSAPP = "573001234567";
const MENSAJE_WHATSAPP = encodeURIComponent(
  "Hola Bitnova, me gustaría recibir asesoría sobre productos tecnológicos."
);
const URL_WHATSAPP = `https://wa.me/${TELEFONO_WHATSAPP}?text=${MENSAJE_WHATSAPP}`;

const renderTexto = (texto) =>
  texto.split(/(\*\*[^*]+\*\*)/g).map((parte, i) =>
    parte.startsWith("**") && parte.endsWith("**") ? (
      <strong key={i}>{parte.slice(2, -2)}</strong>
    ) : (
      parte.replace(/`/g, "")
    )
  );

export default function FloatingMenu({ usuario, oculto = false }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [chatAbierto, setChatAbierto] = useState(false);
  const [mensajes, setMensajes] = useState([MENSAJE_INICIAL]);
  const [entrada, setEntrada] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const { solicitar } = useApi();

  const finChatRef = useRef(null);
  const contadorId = useRef(1);
  const temporizador = useRef(null);

  useEffect(() => {
    finChatRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes, escribiendo, chatAbierto]);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  if (oculto) return null;

  const nuevoId = () => contadorId.current++;

  const enviarConsulta = async (textoPregunta) => {
    const consulta = textoPregunta.trim();
    if (!consulta || escribiendo) return;

    setMensajes((prev) => [...prev, { id: nuevoId(), emisor: "usuario", texto: consulta }]);
    setEntrada("");
    setEscribiendo(true);

    try {
      const data = await solicitar("/chatbot/mensaje", "POST", {
        mensaje: consulta,
        usuario_id: usuario?.id || null,
      });

      temporizador.current = setTimeout(() => {
        setMensajes((prev) => [
          ...prev,
          { id: nuevoId(), emisor: "bot", texto: data.respuesta },
        ]);
        setEscribiendo(false);
      }, 450);
    } catch {
      setMensajes((prev) => [
        ...prev,
        {
          id: nuevoId(),
          emisor: "bot",
          texto:
            "En este momento no pude conectarme con el servidor. Verifica que el backend esté activo.",
        },
      ]);
      setEscribiendo(false);
    }
  };

  const reiniciarChat = () => {
    clearTimeout(temporizador.current);
    setEscribiendo(false);
    setMensajes([MENSAJE_INICIAL]);
  };

  const abrirChat = () => {
    setChatAbierto(true);
    setMenuAbierto(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      {/* Ventana de conversación NovaBot */}
      {chatAbierto && (
        <div className="w-[90vw] max-w-sm sm:w-96 bg-bitnova-card border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[480px] mb-1">
          <div className="bg-gradient-to-r from-bitnova-dark to-gray-900 border-b border-gray-800 p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/40 text-bitnova-cyan">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white flex items-center gap-1">
                  NovaBot <Sparkles className="w-3.5 h-3.5 text-bitnova-cyan" />
                </h3>
                <span className="text-[11px] text-emerald-400">En línea • Atención 24/7</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={reiniciarChat}
                title="Limpiar conversación"
                className="p-1.5 text-gray-400 hover:text-bitnova-cyan transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setChatAbierto(false)}
                title="Cerrar chat"
                className="p-1.5 text-gray-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-bitnova-dark/70 text-xs">
            {mensajes.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.emisor === "usuario" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[82%] p-3 rounded-2xl whitespace-pre-line leading-relaxed ${
                    m.emisor === "usuario"
                      ? "bg-bitnova-cyan text-bitnova-dark font-semibold rounded-br-none"
                      : "bg-bitnova-card border border-gray-800 text-gray-200 rounded-bl-none"
                  }`}
                >
                  {m.emisor === "bot" ? renderTexto(m.texto) : m.texto}
                </div>
              </div>
            ))}

            {escribiendo && (
              <div className="flex justify-start">
                <div className="bg-bitnova-card border border-gray-800 text-bitnova-cyan px-3.5 py-2 rounded-2xl text-xs animate-pulse">
                  NovaBot está escribiendo...
                </div>
              </div>
            )}
            <div ref={finChatRef} />
          </div>

          <div className="px-3 py-2 bg-bitnova-card border-t border-gray-800 flex gap-1.5 overflow-x-auto">
            {OPCIONES_RAPIDAS.map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => enviarConsulta(op)}
                disabled={escribiendo}
                className="shrink-0 px-2.5 py-1 rounded-full bg-bitnova-dark border border-purple-500/30 text-[11px] text-purple-300 hover:border-bitnova-cyan hover:text-bitnova-cyan transition disabled:opacity-40"
              >
                {op}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              enviarConsulta(entrada);
            }}
            className="p-3 bg-bitnova-card border-t border-gray-800 flex gap-2"
          >
            <input
              type="text"
              placeholder="Escribe tu pregunta aquí..."
              value={entrada}
              onChange={(e) => setEntrada(e.target.value)}
              className="flex-1 px-3 py-2 bg-bitnova-dark border border-gray-700 rounded-xl text-xs text-white focus:border-bitnova-cyan focus:outline-none"
            />
            <button
              type="submit"
              disabled={!entrada.trim() || escribiendo}
              aria-label="Enviar mensaje"
              className="p-2.5 rounded-xl bg-bitnova-cyan text-bitnova-dark hover:bg-cyan-300 disabled:opacity-40 transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Opciones desplegables (NovaBot + WhatsApp) */}
      {!chatAbierto && menuAbierto && (
        <div className="flex flex-col items-end gap-2.5 mb-1">
          <button
            type="button"
            onClick={abrirChat}
            title="Abrir Asistente Virtual NovaBot"
            className="group flex items-center gap-2.5"
          >
            <span className="px-3 py-1 rounded-lg bg-bitnova-card border border-cyan-500/40 text-xs font-bold text-bitnova-cyan shadow-lg">
              NovaBot IA
            </span>
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-bitnova-purple to-bitnova-cyan text-white flex items-center justify-center shadow-neon-purple hover:scale-110 transition">
              <Bot className="w-6 h-6" />
            </div>
          </button>

          <a
            href={URL_WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            title="Contactar por WhatsApp"
            className="group flex items-center gap-2.5"
          >
            <span className="px-3 py-1 rounded-lg bg-bitnova-card border border-[#25D366]/40 text-xs font-bold text-[#25D366] shadow-lg">
              WhatsApp
            </span>
            <div className="w-12 h-12 rounded-full bg-[#25D366] text-slate-950 flex items-center justify-center shadow-[0_0_15px_rgba(37,211,102,0.5)] hover:scale-110 transition">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 448 512"
                className="w-6 h-6 fill-current"
                aria-hidden="true"
              >
                <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
              </svg>
            </div>
          </a>
        </div>
      )}

      {/* Botón principal circular */}
      {!chatAbierto && (
        <button
          type="button"
          onClick={() => setMenuAbierto((prev) => !prev)}
          title="Canales de Atención"
          aria-label="Canales de Atención"
          aria-expanded={menuAbierto}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-bitnova-cyan to-bitnova-purple text-bitnova-dark flex items-center justify-center shadow-neon-cyan hover:scale-110 transition"
        >
          {menuAbierto ? (
            <X className="w-6 h-6" />
          ) : (
            <MessageSquarePlus className="w-6 h-6" />
          )}
        </button>
      )}
    </div>
  );
}