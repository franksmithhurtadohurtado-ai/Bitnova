import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import img1 from "../assets/images/img1.png";
import img2 from "../assets/images/img2.png";
import img3 from "../assets/images/img3.png";
import img4 from "../assets/images/img4.png";
import img5 from "../assets/images/img5.png";
import img6 from "../assets/images/img6.png";
import img7 from "../assets/images/img7.png";
import img8 from "../assets/images/img8.png";
import img9 from "../assets/images/img9.png";
import img10 from "../assets/images/img10.png";

const slides = [
  { id: 1, img: img1, titulo: "Laptops Gamer RTX", desc: "Potencia extrema para gaming y creación de contenido." },
  { id: 2, img: img2, titulo: "Teclados Mecánicos RGB", desc: "Switches ópticos de respuesta ultrarrápida." },
  { id: 3, img: img3, titulo: "Monitores Curvos 240Hz", desc: "Fluidez absoluta con 1ms de tiempo de respuesta." },
  { id: 4, img: img4, titulo: "Tarjetas Gráficas Serie 40", desc: "Ray Tracing de última generación y DLSS 3." },
  { id: 5, img: img5, titulo: "Headsets Inalámbricos 7.1", desc: "Sonido envolvente con cancelación de ruido." },
  { id: 6, img: img6, titulo: "Mouse Ultraligeros Pro", desc: "Sensores ópticos de 26,000 DPI para eSports." },
  { id: 7, img: img7, titulo: "Procesadores Multi-Core", desc: "Arquitectura híbrida para multitarea pesada." },
  { id: 8, img: img8, titulo: "Almacenamiento NVMe Gen4", desc: "Velocidades de lectura superiores a 7,000 MB/s." },
  { id: 9, img: img9, titulo: "Refrigeración Líquida AIO", desc: "Mantén tus temperaturas bajo control con estilo neón." },
  { id: 10, img: img10, titulo: "Sillas Ergonómicas Pro", desc: "Comodidad total para largas jornadas de trabajo o juego." },
];

export default function Carousel() {
  const [actual, setActual] = useState(0);

  const siguiente = () => setActual((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  const anterior = () => setActual((prev) => (prev === 0 ? slides.length - 1 : prev - 1));

  useEffect(() => {
    const timer = setInterval(siguiente, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full max-w-6xl mx-auto overflow-hidden rounded-2xl border border-cyan-500/40 shadow-neon-cyan bg-bitnova-card">
      <div className="relative h-72 sm:h-96 md:h-[460px] flex items-center justify-center bg-bitnova-dark">
        <img
          src={slides[actual].img}
          alt={slides[actual].titulo}
          className="w-full h-full object-contain p-4 pb-24 transition-all duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bitnova-dark via-bitnova-dark/30 to-transparent flex flex-col justify-end p-6 sm:p-10 pointer-events-none">
          <span className="text-xs font-bold uppercase tracking-widest text-bitnova-cyan mb-1">
            Destacado #{actual + 1} de {slides.length}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white mb-2">
            {slides[actual].titulo}
          </h2>
          <p className="text-sm sm:text-base text-gray-300 max-w-2xl">
            {slides[actual].desc}
          </p>
        </div>
      </div>

      <button
        onClick={anterior}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-bitnova-dark/70 text-bitnova-cyan border border-cyan-500/40 hover:bg-bitnova-cyan hover:text-bitnova-dark transition"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={siguiente}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-bitnova-dark/70 text-bitnova-cyan border border-cyan-500/40 hover:bg-bitnova-cyan hover:text-bitnova-dark transition"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      <div className="absolute bottom-3 right-6 flex gap-1.5">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setActual(idx)}
            className={`h-2 rounded-full transition-all ${
              actual === idx ? "w-6 bg-bitnova-cyan" : "w-2 bg-gray-500"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
