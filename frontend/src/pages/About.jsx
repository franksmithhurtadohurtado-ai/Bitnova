import { Cpu, ShieldCheck, Zap, Award, Users, CheckCircle2 } from "lucide-react";
import imgHero from "../assets/images/nvidia5.png";

export default function About() {
  return (
    <div className="pt-28 pb-24 px-6 max-w-7xl mx-auto space-y-20">
      {/* Encabezado Principal */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/40 text-bitnova-cyan text-xs font-bold tracking-wider uppercase">
          <Cpu className="w-4 h-4" /> Sobre Nuestra Empresa
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          ¿Quiénes{" "}
          <span className="bg-gradient-to-r from-bitnova-cyan to-bitnova-purple bg-clip-text text-transparent">
            Somos?
          </span>
        </h1>
        <p className="text-gray-400 text-base sm:text-lg leading-relaxed">
          En <strong className="text-bitnova-cyan font-bold">Bitnova</strong> somos apasionados por la innovación
          tecnológica. Nos especializamos en acercar el mejor hardware, periféricos gaming y soluciones de cómputo a
          entusiastas, creadores y empresas en Colombia.
        </p>
      </div>

      {/* Sección Destacada: Historia + Imagen Alusiva */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-bitnova-card/70 border border-cyan-500/20 rounded-3xl p-8 sm:p-12 shadow-neon-cyan">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Impulsando el rendimiento de cada setup desde Bello, Antioquia
          </h2>
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
            Nacimos con el propósito de transformar la experiencia de compra de tecnología, combinando componentes de
            última generación con asesoría técnica transparente. Ya sea para gaming competitivo, diseño 3D, desarrollo
            de software o estaciones empresariales, seleccionamos cada referencia bajo estándares estrictos de calidad.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="flex items-center gap-3 text-sm text-gray-200">
              <CheckCircle2 className="w-5 h-5 text-bitnova-cyan shrink-0" />
              <span>Hardware 100% original y certificado</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-200">
              <CheckCircle2 className="w-5 h-5 text-bitnova-cyan shrink-0" />
              <span>Asesoría personalizada para ensambles</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-200">
              <CheckCircle2 className="w-5 h-5 text-bitnova-purple shrink-0" />
              <span>Envíos seguros a nivel nacional</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-200">
              <CheckCircle2 className="w-5 h-5 text-bitnova-purple shrink-0" />
              <span>Soporte técnico postventa especializado</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative rounded-2xl overflow-hidden bg-bitnova-dark border border-purple-500/30 p-6 shadow-neon-purple">
            <img
              src={imgHero}
              alt="Hardware de Alto Rendimiento Bitnova"
              className="w-full h-72 object-contain mx-auto hover:scale-105 transition duration-500"
            />
            <div className="mt-4 pt-4 border-t border-gray-800 flex items-center justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1.5 text-bitnova-cyan font-semibold">
                <Users className="w-4 h-4" /> +1.500 Clientes Satisfechos
              </span>
              <span className="text-purple-300 font-semibold">Calidad Garantizada</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tarjetas de Misión, Visión y Garantía con mayor espacio */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-bitnova-card p-8 rounded-2xl border border-cyan-500/20 hover:border-bitnova-cyan transition space-y-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
            <Zap className="w-6 h-6 text-bitnova-cyan" />
          </div>
          <h3 className="text-xl font-bold text-white">Nuestra Misión</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            Proveer productos tecnológicos de vanguardia con asesoría personalizada, garantía real y precios
            competitivos para potenciar el trabajo y entretenimiento de nuestros clientes.
          </p>
        </div>

        <div className="bg-bitnova-card p-8 rounded-2xl border border-purple-500/20 hover:border-bitnova-purple transition space-y-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center">
            <Award className="w-6 h-6 text-bitnova-purple" />
          </div>
          <h3 className="text-xl font-bold text-white">Nuestra Visión</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            Ser la tienda referente en tecnología y hardware de alto rendimiento en Colombia para el 2030, destacándonos
            por la excelencia operativa y la confianza de nuestra comunidad.
          </p>
        </div>

        <div className="bg-bitnova-card p-8 rounded-2xl border border-emerald-500/20 hover:border-emerald-400 transition space-y-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </div>
          <h3 className="text-xl font-bold text-white">Garantía y Soporte</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            Respaldamos cada equipo y componente con soporte técnico especializado antes y después de tu compra,
            asegurando compatibilidad y durabilidad en cada proyecto.
          </p>
        </div>
      </div>
    </div>
  );
}
