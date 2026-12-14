/** Solo rutas del propio sitio: empieza por "/" y no por "//" ni "/\" (evita redirigir a otro dominio). */
export function safePreviewPath(path: string | null | undefined): string | null {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return null;
  if (/[\u0000-\u001f]/.test(path)) return null;
  return path;
}
