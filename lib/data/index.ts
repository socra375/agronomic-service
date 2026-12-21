/**
 * Capa de acceso a datos: lee la base de Payload con la Local API. Solo documentos publicados y
 * con las reglas de acceso públicas (`overrideAccess: false`, sin usuario). Los componentes
 * reciben los tipos de `lib/types.ts`; el mapeo vive en `./map`.
 */
import config from "@payload-config";
import { draftMode } from "next/headers";
import { cache } from "react";
import { getPayload } from "payload";
import { content as contentDefaults } from "../content";
import { formatPrice } from "../format";
import { isListed } from "../filters";
import { homeSections, resolveSectionHref, visibleNav } from "../nav";
import { normalize } from "../normalize";
import { businessDefaults } from "../site-config";
import type { Business, GalleryImage, HeroSlide, Property, Service, SiteSettings, Zone } from "../types";
import { toBusiness, toContent, toGalleryImage, toHeroSlide, toImage, toProperty, toService, toZone } from "./map";

const published = { _status: { equals: "published" } } as const;
const all = { depth: 1, pagination: false as const, draft: false, overrideAccess: false } as const;

/**
 * Lectura de propiedades y servicios. Con la vista previa activa (cookie que solo se obtiene con
 * sesión del panel) trae el último borrador; la papelera sigue excluida en ambos casos.
 * Fuera del contexto de una petición (generateStaticParams en el build) lee solo lo publicado.
 */
async function readOptions() {
  let preview = false;
  try {
    preview = (await draftMode()).isEnabled;
  } catch {
    // Sin petición (build, scripts): no hay modo borrador.
  }
  return preview ? { where: undefined, depth: 1, pagination: false as const, draft: true, overrideAccess: true } : { where: published, ...all };
}

export const getProperties = cache(async (): Promise<Property[]> => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "properties", sort: "-createdAt", ...(await readOptions()) });
  return docs.map(toProperty);
});

/** Lo que se ve en el catálogo y la portada: sin vendidas ni alquiladas. */
export const getListedProperties = async (): Promise<Property[]> => (await getProperties()).filter(isListed);

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  return (await getProperties()).find((p) => p.slug === slug) ?? null;
}

/** Propiedades parecidas: misma zona o mismo tipo, sin repetir la actual. */
export async function getSimilarProperties(property: Property, limit = 3): Promise<Property[]> {
  return (await getListedProperties())
    .filter((p) => p.id !== property.id && (p.location === property.location || p.type === property.type))
    .slice(0, limit);
}

export interface ZoneWithCount extends Zone {
  count: number;
}

export const getZones = cache(async (): Promise<ZoneWithCount[]> => {
  const payload = await getPayload({ config });
  const [{ docs }, properties] = await Promise.all([
    payload.find({ collection: "zones", sort: "order", ...all }),
    getListedProperties(),
  ]);
  return docs.map(toZone).map((z) => ({
    ...z,
    count: properties.filter((p) => normalize(p.location) === normalize(z.name)).length,
  }));
});

export const getContent = cache(async (): Promise<typeof contentDefaults> => {
  const payload = await getPayload({ config });
  return toContent(await payload.findGlobal({ slug: "page-content", depth: 1, overrideAccess: false }), contentDefaults);
});

export const getBusiness = cache(async (): Promise<Business> => {
  const payload = await getPayload({ config });
  return toBusiness(await payload.findGlobal({ slug: "business", overrideAccess: false }), {
    ...businessDefaults,
    ...businessDefaults.contact,
    social: [...businessDefaults.social],
  });
});

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const payload = await getPayload({ config });
  const doc = await payload.findGlobal({ slug: "settings", depth: 1, overrideAccess: false });
  const logo = toImage(doc.logo);
  return logo ? { logo } : {};
});

export const getServices = cache(async (): Promise<Service[]> => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "services", sort: "order", ...(await readOptions()) });
  return docs.map(toService);
});

/** Qué secciones de servicios se ven en la portada, según los servicios publicados. */
export const getHomeSections = cache(async () => homeSections(await getServices()));

/** Menú principal sin enlaces a secciones vacías. */
export const getNav = cache(async () => visibleNav(await getHomeSections()));

export const getGallery = cache(async (): Promise<GalleryImage[]> => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "gallery", sort: "order", ...all });
  return docs.flatMap((d) => toGalleryImage(d) ?? []);
});

/**
 * Diapositivas del hero. Las de propiedad toman nombre, zona y precio de la propiedad publicada.
 * Sin diapositivas, una sola estática para que la portada no quede vacía.
 */
export const getHeroSlides = cache(async (): Promise<HeroSlide[]> => {
  const payload = await getPayload({ config });
  const [{ docs }, properties, sections] = await Promise.all([
    payload.find({ collection: "hero-slides", sort: "order", ...all }),
    getProperties(),
    getHomeSections(),
  ]);
  const slides = docs.flatMap((d) => {
    const ref = typeof d.property === "object" ? d.property?.id : d.property;
    const property = properties.find((p) => p.id === String(ref));
    // Sin propiedad visible (en papelera, despublicada, vendida o alquilada) la diapositiva no se muestra:
    // su enlace llevaría a una ficha que no existe o que ya no se ofrece.
    if (ref != null && (!property || !isListed(property))) return [];
    const slide = toHeroSlide(d, property, formatPrice);
    // Una diapositiva que apunta a «Servicios» sin servicios publicados lleva al formulario.
    return slide ? { ...slide, href: resolveSectionHref(slide.href, sections) } : [];
  });
  if (slides.length) return slides;
  const [content, business] = await Promise.all([getContent(), getBusiness()]);
  return [{ id: "h-inicio", title: business.tagline, image: content.about.image, label: business.shortName, href: resolveSectionHref("/#servicios", sections) }];
});
