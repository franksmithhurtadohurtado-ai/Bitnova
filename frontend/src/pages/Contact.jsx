import { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle, Clock, Headphones, HelpCircle } from "lucide-react";

export default function Contact() {
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setEnviado(true);
    setTimeout(() => setEnviado(false), 4500);
  };

  return (
    <div className="pt-28 pb-24 px-6 max-w-7xl mx-auto space-y-16">
      {/* Encabezado Principal */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/40 text-purple-300 text-xs font-bold tracking-wider uppercase">
          <Headphones className="w-4 h-4" /> Soporte y Cotizaciones
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          <span className="bg-gradient-to-r from-bitnova-cyan to-bitnova-purple bg-clip-text text-transparent">
            Contáctanos
          </span>
        </h1>
        <p className="text-gray-400 text-base leading-relaxed">
          ¿Buscas una cotización de PC gamer, hardware corporativo o soporte técnico? Nuestro equipo en Bello está listo
          para asesorarte.
        </p>
      </div>

      {/* Tarjeta Principal: Canales + Formulario Amplio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-bitnova-card p-8 sm:p-12 rounded-3xl border border-cyan-500/30 shadow-neon-cyan">
        {/* Columna Izquierda: Información */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-8 border-b lg:border-b-0 lg:border-r border-gray-800 pb-8 lg:pb-0 lg:pr-8">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-bitnova-cyan">Canales de Atención</h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              Escríbenos directamente a través del formulario o comunícate por cualquiera de nuestras líneas oficiales.
            </p>
          </div>

          <div className="space-y-6 text-sm text-gray-200">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-bitnova-cyan shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-white">Sede Principal</p>
                <p className="text-gray-400 mt-0.5">Bello, Antioquia — Colombia</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 text-bitnova-purple shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-white">Línea Telefónica y WhatsApp</p>
                <p className="text-gray-400 mt-0.5">+57 (604) 444-5566</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-white">Correo Corporativo</p>
                <p className="text-gray-400 mt-0.5">soporte@bitnova.com</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-white">Horario de Atención</p>
                <p className="text-gray-400 mt-0.5">Lunes a Sábado: 8:00 a.m. – 6:00 p.m.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Formulario */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
          <h3 className="text-xl font-bold text-white mb-2">Envíanos tu consulta</h3>

          {enviado && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500 text-emerald-300 text-sm flex items-center gap-2">
              <CheckCircle className="w-5 h-5 shrink-0" />
              ¡Mensaje enviado con éxito! Un asesor de Bitnova te responderá pronto.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Nombre completo *</label>
              <input
                type="text"
                required
                placeholder="Ej: Carlos Restrepo"
                className="w-full px-4 py-3 bg-bitnova-dark border border-gray-700 rounded-xl text-sm text-white focus:border-bitnova-cyan focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Teléfono / WhatsApp *</label>
              <input
                type="tel"
                required
                placeholder="Ej: 300 123 4567"
                className="w-full px-4 py-3 bg-bitnova-dark border border-gray-700 rounded-xl text-sm text-white focus:border-bitnova-cyan focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Correo electrónico *</label>
              <input
                type="email"
                required
                placeholder="correo@ejemplo.com"
                className="w-full px-4 py-3 bg-bitnova-dark border border-gray-700 rounded-xl text-sm text-white focus:border-bitnova-cyan focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Motivo de consulta</label>
              <select className="w-full px-4 py-3 bg-bitnova-dark border border-gray-700 rounded-xl text-sm text-white focus:border-bitnova-cyan focus:outline-none">
                <option value="cotizacion">Cotización de Hardware / PC</option>
                <option value="garantia">Garantía y Soporte Técnico</option>
                <option value="pedidos">Estado de mi Pedido</option>
                <option value="otro">Otra Consulta</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5">Detalle del mensaje *</label>
            <textarea
              rows="4"
              required
              placeholder="Cuéntanos qué producto tecnológico o configuración necesitas..."
              className="w-full px-4 py-3 bg-bitnova-dark border border-gray-700 rounded-xl text-sm text-white focus:border-bitnova-cyan focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-bitnova-cyan hover:bg-cyan-300 text-bitnova-dark font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-neon-cyan"
          >
            <Send className="w-4 h-4" /> Enviar Mensaje
          </button>
        </form>
      </div>

      {/* Tarjetas Informativas Inferiores para dar balance visual */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-bitnova-card p-6 rounded-2xl border border-gray-800 space-y-2">
          <div className="flex items-center gap-2 text-bitnova-cyan font-bold text-sm">
            <HelpCircle className="w-4 h-4" /> ¿Hacen envíos a todo el país?
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Sí, despachamos pedidos asegurados a cualquier ciudad de Colombia en un plazo de 24 a 72 horas hábiles.
          </p>
        </div>

        <div className="bg-bitnova-card p-6 rounded-2xl border border-gray-800 space-y-2">
          <div className="flex items-center gap-2 text-bitnova-purple font-bold text-sm">
            <HelpCircle className="w-4 h-4" /> ¿Cómo funcionan las garantías?
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Todos nuestros productos cuentan con garantía directa de fábrica de 12 a 36 meses según la marca.
          </p>
        </div>

        <div className="bg-bitnova-card p-6 rounded-2xl border border-gray-800 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <HelpCircle className="w-4 h-4" /> ¿Arman computadores a medida?
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Ensamblamos y testeamos equipos personalizados según tu presupuesto para gaming, diseño o arquitectura.
          </p>
        </div>
      </div>
    </div>
  );
}
