import { NavHamburger, NavWrapper } from "@payloadcms/next/client";
import { Logout } from "@payloadcms/ui";
import { ExternalLink } from "lucide-react";
import type { ServerProps } from "payload";
import { NavLinks, type NavItem } from "./NavLinks";

const base = "nav";

/**
 * Menú lateral propio. Reutiliza NavWrapper y NavHamburger de Payload (menú móvil, apertura,
 * cierre y `inert`) y sus clases `nav__*`; solo cambia el contenido: orden, iconos y nombres.
 */
export async function AdminNav({ payload, user, visibleEntities }: ServerProps & { visibleEntities?: { collections: string[]; globals: string[] } }) {
  const admin = payload.config.routes.admin;
  const col = (s: string) => `${admin}/collections/${s}`;
  const glo = (s: string) => `${admin}/globals/${s}`;
  const can = (kind: "collections" | "globals", slug: string) => !visibleEntities || visibleEntities[kind].includes(slug);

  // Contador barato (solo cuenta) y respetando el acceso del usuario.
  const newLeads = user && can("collections", "leads")
    ? await payload.count({ collection: "leads", where: { status: { equals: "nueva" } }, user, overrideAccess: false }).then((r) => r.totalDocs).catch(() => 0)
    : 0;

  const all: (NavItem & { show: boolean })[] = [
    { label: "Inicio", href: admin, icon: "inicio", show: true },
    { label: "Editor de página", href: `${admin}/editor`, icon: "editor", match: [glo("page-content")], show: can("globals", "page-content") },
    { label: "Propiedades", href: col("properties"), icon: "propiedades", show: can("collections", "properties") },
    { label: "Servicios", href: col("services"), icon: "servicios", show: can("collections", "services") },
    {
      label: "Galería",
      href: col("gallery"),
      icon: "galeria",
      show: can("collections", "gallery"),
      children: can("collections", "hero-slides") ? [{ label: "Diapositivas del inicio", href: col("hero-slides") }] : undefined,
    },
    { label: "Zonas", href: col("zones"), icon: "zonas", show: can("collections", "zones") },
    { label: "Solicitudes", href: col("leads"), icon: "solicitudes", badge: newLeads, show: can("collections", "leads") },
    { label: "Archivos", href: col("media"), icon: "archivos", show: can("collections", "media") },
    {
      label: "Configuración",
      href: glo("business"),
      icon: "config",
      show: can("globals", "business"),
      children: [
        { label: "Información del negocio", href: glo("business") },
        ...(can("globals", "settings") ? [{ label: "Logo y ajustes", href: glo("settings") }] : []),
        ...(can("collections", "users") ? [{ label: "Usuarios", href: col("users") }] : []),
      ],
    },
  ];
  const items = all.filter((i) => i.show).map((i) => ({ label: i.label, href: i.href, icon: i.icon, badge: i.badge, children: i.children, match: i.match }));

  return (
    <NavWrapper baseClass={base}>
      <nav className={`${base}__wrap`} aria-label="Menú principal">
        <NavLinks items={items} />
        <div className={`${base}__controls`}>
          <a className="ag-nav__site" href="/" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={18} aria-hidden />
            <span>Ver el sitio</span>
            <span className="ag-sr">(se abre en otra pestaña)</span>
          </a>
          <Logout />
        </div>
      </nav>
      <div className={`${base}__header`}>
        <div className={`${base}__header-content`}>
          <NavHamburger baseClass={base} />
        </div>
      </div>
    </NavWrapper>
  );
}
