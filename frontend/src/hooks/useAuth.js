import { useApi } from "./useApi";

export function useAuth() {
  const { solicitar, cargando, error } = useApi();

  const iniciarSesion = (correo, password) =>
    solicitar("/auth/login", "POST", { correo, password });

  const registrarCliente = (datosFormulario) =>
    solicitar("/auth/register", "POST", datosFormulario);

  const recuperarPassword = (correo) =>
    solicitar("/auth/recover-password", "POST", { correo });

  return { iniciarSesion, registrarCliente, recuperarPassword, cargando, error };
}
