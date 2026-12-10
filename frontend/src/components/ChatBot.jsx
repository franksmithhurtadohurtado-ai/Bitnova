import { useState, useRef, useEffect } from "react";
import { Bot, X, Send, RotateCcw, Sparkles } from "lucide-react";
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

// Convierte **texto** en negrita y quita las comillas invertidas (`BN-...`).
const renderTexto = (texto) =>
  texto
    .split(/(\*\*[^*]+\*\*)/g)
    .map((parte, i) =>
      parte.startsWith("**") && parte.endsWith("**") ? (
        <strong key={i}>{parte.slice(2, -2)}</strong>
      ) : (
        parte.replace(/`/g, "")
      )
    );

export default function ChatBot({ usuario }) {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState([MENSAJE_INICIAL]);
  const [entrada, setEntrada] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const { solicitar } = useApi();

  const finChatRef = useRef(null);
  const contadorId = useRef(1);
  const temporizador = useRef(null);

  useEffect(() => {
    finChatRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes, escribiendo, abierto]);

  useEffect(() => () => clearTimeout(temporizador.current), []);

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
        setMensajes((prev) => [...prev, { id: nuevoId(), emisor: "bot", texto: data.respuesta }]);
        setEscribiendo(false);
      }, 450);
    } catch {
      setMensajes((prev) => [
        ...prev,
        {
          id: nuevoId(),
          emisor: "bot",
          texto: "En este momento no pude conectarme con el servidor. Verifica que el backend esté activo.",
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

  return (
    <div className="fixed bottom-24 right-6 z-50">
      {/* Botón Flotante Circular (Solo ícono) */}
      {!abierto && (
        <button
          onClick={() => setAbierto(true)}
          title="Abrir Asistente Virtual NovaBot"
          aria-label="Abrir asistente virtual"
          className="w-14 h-14 rounded-full bg-gradient-to-r from-bitnova-purple to-bitnova-cyan text-white flex items-center justify-center shadow-neon-purple hover:scale-110 transition"
        >
          <Bot className="w-7 h-7" />
        </button>
      )}

      {/* Ventana de Conversación */}
      {abierto && (
        <div className="w-[90vw] max-w-sm sm:w-96 bg-bitnova-card border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[500px]">
          {/* Cabecera */}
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
                onClick={reiniciarChat}
                title="Limpiar conversación"
                aria-label="Limpiar conversación"
                className="p-1.5 text-gray-400 hover:text-bitnova-cyan transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setAbierto(false)}
                title="Cerrar chat"
                aria-label="Cerrar chat"
                className="p-1.5 text-gray-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Historial de Mensajes */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-bitnova-dark/70 text-xs">
            {mensajes.map((m) => (
              <div key={m.id} className={`flex ${m.emisor === "usuario" ? "justify-end" : "justify-start"}`}>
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

          {/* Opciones Rápidas */}
          <div className="px-3 py-2 bg-bitnova-card border-t border-gray-800 flex gap-1.5 overflow-x-auto">
            {OPCIONES_RAPIDAS.map((op) => (
              <button
                key={op}
                onClick={() => enviarConsulta(op)}
                disabled={escribiendo}
                className="shrink-0 px-2.5 py-1 rounded-full bg-bitnova-dark border border-purple-500/30 text-[11px] text-purple-300 hover:border-bitnova-cyan hover:text-bitnova-cyan transition disabled:opacity-40"
              >
                {op}
              </button>
            ))}
          </div>

          {/* Input de Envío */}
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
    </div>
  );
}
