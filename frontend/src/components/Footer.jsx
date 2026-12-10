import { Link } from "react-router-dom";
import { Cpu, Mail, Phone, MapPin } from "lucide-react";

const MAP_SRC = [
  "https:/",
  "www.google.com",
  "maps?q=Bello,Antioquia,Colombia&t=&z=13&ie=UTF8&iwloc=&output=embed",
].join("/");

export default function Footer() {
  return (
    <footer className="bg-bitnova-card border-t border-cyan-500/30 text-gray-300 pt-12 pb-6 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Cpu className="w-7 h-7 text-bitnova-cyan" />
            <span className="text-2xl font-extrabold bg-gradient-to-r from-bitnova-cyan to-bitnova-purple bg-clip-text text-transparent">
              BITNOVA
            </span>
          </div>
          <p className="text-sm text-gray-400 mb-4">
            Tu aliado en hardware de alto rendimiento, periféricos gaming y tecnología de última generación.
          </p>
          <div className="flex space-x-4">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="hover:text-bitnova-cyan transition">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/></svg>
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-bitnova-cyan transition">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="X" className="hover:text-bitnova-cyan transition">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube" className="hover:text-bitnova-cyan transition">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-white font-semibold mb-4 border-b border-cyan-500/30 pb-2">Navegación</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-bitnova-cyan transition">Inicio</Link></li>
            <li><Link to="/quienes-somos" className="hover:text-bitnova-cyan transition">¿Quiénes Somos?</Link></li>
            <li><Link to="/contacto" className="hover:text-bitnova-cyan transition">Contacto</Link></li>
            <li><Link to="/login" className="hover:text-bitnova-cyan transition">Mi Cuenta / Registro</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-semibold mb-4 border-b border-cyan-500/30 pb-2">Contacto</h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-bitnova-cyan" /> Bello, Antioquia, Colombia</li>
            <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-bitnova-cyan" /> +57 (604) 444-5566</li>
            <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-bitnova-cyan" /> soporte@bitnova.com</li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-semibold mb-4 border-b border-cyan-500/30 pb-2">Ubicación</h3>
          <div className="rounded-lg overflow-hidden border border-cyan-500/30 h-36 mb-2">
            <iframe
              title="Ubicación Bitnova"
              src={MAP_SRC}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
            ></iframe>
          </div>
          <a
            href="https://goo.gl"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-bitnova-cyan hover:underline"
          >
            Ver punto exacto en Google Maps →
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-8 pt-6 border-t border-gray-800 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} BITNOVA Tecnología S.A.S. Todos los derechos reservados. Propiedad intelectual protegida.
      </div>
    </footer>
  );
}
