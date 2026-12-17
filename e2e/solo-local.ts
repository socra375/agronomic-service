// Las pruebas borran la base (`migrate:fresh`): nunca deben apuntar a una base remota por error.
const locales = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

export function exigirBaseLocal() {
  if (process.env.E2E_PERMITIR_BASE_REMOTA === "1") return;
  let host = "";
  try {
    host = new URL(process.env.DATABASE_URL ?? "").hostname;
  } catch {
    // DATABASE_URL ausente o inválida: se trata como no local.
  }
  if (!locales.has(host)) {
    throw new Error(
      `DATABASE_URL apunta a «${host || "(sin definir)"}», que no es local. Estas pruebas BORRAN la base de datos: usa una base en localhost, o define E2E_PERMITIR_BASE_REMOTA=1 si estás seguro.`,
    );
  }
}
