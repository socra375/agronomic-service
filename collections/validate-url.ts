import type { TextFieldSingleValidation } from "payload";

/** Evita esquemas como `javascript:` en enlaces editables desde el panel (XSS almacenado). */
export const httpsUrl: TextFieldSingleValidation = (value) =>
  !value || /^https:\/\/\S+$/i.test(value) || "El enlace debe empezar por https://";

export const pathOrHttpsUrl: TextFieldSingleValidation = (value) =>
  !value || /^(\/(?!\/)|https:\/\/)\S*$/i.test(value) || "El enlace debe empezar por / (página del sitio) o por https://";
