/** Hoja de la marca (misma del sitio, components/ui/Logo.tsx), sin Tailwind: el panel no lo carga. */
function Leaf({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} fill="none" aria-hidden className="ag-brand__leaf">
      <circle cx="20" cy="20" r="19" stroke="currentColor" strokeOpacity="0.35" />
      <path d="M20 31V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M20 22c-5.5 0-9-4-9-10 5.5 0 9 4 9 10Z" fill="currentColor" fillOpacity="0.9" />
      <path d="M20 19c0-5 3.5-8.5 8.5-8.5 0 5-3.5 8.5-8.5 8.5Z" fill="#b8935a" />
    </svg>
  );
}

/** Logotipo del panel (pantalla de entrar). */
export function Logo() {
  return (
    <span className="ag-brand">
      <Leaf size={44} />
      <span className="ag-brand__text">
        <span className="ag-brand__name">Agronomic</span>
        <span className="ag-brand__sub">Service, S.A.</span>
      </span>
    </span>
  );
}

/** Icono pequeño (pestaña y menús). */
export function Icon() {
  return (
    <span className="ag-brand">
      <Leaf size={28} />
    </span>
  );
}
