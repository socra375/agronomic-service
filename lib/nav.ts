import { siteConfig } from "./site-config";
import type { Service } from "./types";

export type NavItem = { label: string; href: string };
export type HomeSections = { servicios: boolean; asesoria: boolean };

/**
 * Las secciones «Servicios» y «Asesoría» de la portada solo se dibujan si hay servicios publicados
 * de esa modalidad (ver `Services` y `ConsultSection`). Sin ellos, sus enlaces no llevarían a nada.
 */
export function homeSections(services: Pick<Service, "mode">[]): HomeSections {
  return {
    servicios: services.some((s) => s.mode === "portafolio"),
    asesoria: services.some((s) => s.mode === "consulta"),
  };
}

const sectionOf: Record<string, keyof HomeSections> = { "/#servicios": "servicios", "/#asesoria": "asesoria" };

/** Un enlace a una sección vacía lleva al formulario de solicitud. */
export function resolveSectionHref(href: string, sections: HomeSections): string {
  const key = sectionOf[href];
  return key && !sections[key] ? siteConfig.cta.href : href;
}

/** Menú sin las secciones que hoy no se ven en la portada. */
export function visibleNav(sections: HomeSections, nav: readonly NavItem[] = siteConfig.nav): NavItem[] {
  return nav.filter((item) => {
    const key = sectionOf[item.href];
    return !key || sections[key];
  });
}
