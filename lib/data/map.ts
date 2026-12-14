/**
 * Funciones puras documento de Payload → tipos del sitio (lib/types.ts). Sin acceso a la base:
 * así se prueban sin Payload y los componentes no saben de dónde vienen los datos.
 */
import type { Business as BusinessDoc, Gallery, HeroSlide as HeroSlideDoc, Media, PageContent, Property as PropertyDoc, Service as ServiceDoc, Zone as ZoneDoc } from "@/payload-types";
import type { Business, GalleryImage, HeroSlide, Property, PropertyImage, Service, Zone } from "../types";

type Rel<T> = number | T | null | undefined;

/** Un documento relacionado solo viene poblado si la consulta tuvo `depth` suficiente. */
const populated = <T extends object>(v: Rel<T>): T | null => (v && typeof v === "object" ? v : null);
const clean = (v: string | null | undefined) => (v ?? "").trim();

export function toImage(media: Rel<Media>, fallbackAlt = ""): PropertyImage | null {
  const m = populated(media);
  return m?.url ? { src: m.url, alt: clean(m.alt) || fallbackAlt } : null;
}

const images = (list: Rel<Media>[] | null | undefined, alt: string) =>
  (list ?? []).flatMap((m) => toImage(m, alt) ?? []);

/** Párrafos separados por una línea en blanco. */
export const toParagraphs = (text: string | null | undefined) =>
  clean(text)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

// Centro de la isla: si faltan coordenadas el mapa no debe caer en el océano (0, 0).
const DEFAULT_LAT = 18.7357;
const DEFAULT_LNG = -70.1627;

export function toProperty(doc: PropertyDoc): Property {
  return {
    id: String(doc.id),
    slug: doc.slug,
    title: doc.title,
    summary: clean(doc.summary),
    description: toParagraphs(doc.description),
    price: doc.price,
    operation: doc.operation ?? "venta",
    type: doc.type ?? "casa",
    // Si borraron la zona, la propiedad sigue visible.
    location: populated(doc.zone)?.name ?? "República Dominicana",
    address: clean(doc.address),
    bedrooms: doc.bedrooms ?? 0,
    bathrooms: doc.bathrooms ?? 0,
    areaM2: doc.areaM2 ?? 0,
    lotM2: doc.lotM2 ?? undefined,
    parking: doc.parking ?? undefined,
    features: doc.features ?? [],
    images: images(doc.images, doc.title),
    availability: doc.availability ?? "disponible",
    featured: Boolean(doc.featured),
    lat: doc.lat ?? DEFAULT_LAT,
    lng: doc.lng ?? DEFAULT_LNG,
    createdAt: doc.createdAt,
  };
}

export function toZone(doc: ZoneDoc): Zone {
  const image = toImage(doc.image, doc.name);
  return { name: doc.name, province: clean(doc.province), tagline: clean(doc.tagline), ...(image && { image }) };
}

export function toService(doc: ServiceDoc): Service {
  const image = toImage(doc.image, doc.title);
  return {
    id: String(doc.id),
    title: doc.title,
    description: clean(doc.description),
    icon: doc.icon ?? "sprout",
    mode: doc.mode ?? "consulta",
    includes: (doc.includes ?? []).map((i) => i.text),
    ...(doc.priceFrom != null && { priceFrom: doc.priceFrom }),
    ...(clean(doc.priceNote) && { priceNote: clean(doc.priceNote) }),
    ...(image && { image }),
  };
}

export function toGalleryImage(doc: Gallery): GalleryImage | null {
  const image = toImage(doc.image);
  return image && { id: String(doc.id), ...image, category: doc.category ?? "jardines", shape: doc.shape ?? "square", featured: Boolean(doc.featured) };
}

/** Portada: si hay fotos destacadas se muestran solo esas; si no, todas. */
export const homeGallery = (images: GalleryImage[]) => {
  const featured = images.filter((i) => i.featured);
  return featured.length ? featured : images;
};

/** `property` es la propiedad ya publicada (si la hay): el detalle se arma con su nombre, zona y precio. */
export function toHeroSlide(doc: HeroSlideDoc, property?: Property, priceLabel?: (p: Property) => string): HeroSlide | null {
  const image = toImage(doc.image, doc.title);
  if (!image) return null;
  return {
    id: String(doc.id),
    title: doc.title,
    image,
    label: doc.label,
    detail: property && priceLabel ? `${property.title}, ${property.location} · ${priceLabel(property)}` : clean(doc.detail) || undefined,
    href: property ? `/propiedades/${property.slug}` : doc.href,
    ...(property && { propertySlug: property.slug }),
  };
}

const nonEmpty = (v: string | null | undefined, fallback: string) => clean(v) || fallback;

export function toBusiness(doc: Partial<BusinessDoc> | null, d: Omit<Business, "phoneHref">): Business {
  const phone = nonEmpty(doc?.phone, d.phone);
  const social = doc?.social?.length ? doc.social.map((s) => ({ name: s.name, href: s.url, icon: s.icon })) : d.social;
  return {
    name: nonEmpty(doc?.name, d.name),
    shortName: nonEmpty(doc?.shortName, d.shortName),
    tagline: nonEmpty(doc?.tagline, d.tagline),
    description: nonEmpty(doc?.description, d.description),
    phone,
    phoneHref: `tel:${phone.replace(/[^\d+]/g, "")}`,
    email: nonEmpty(doc?.email, d.email),
    address: nonEmpty(doc?.address, d.address),
    hours: nonEmpty(doc?.hours, d.hours),
    lat: doc?.lat ?? d.lat,
    lng: doc?.lng ?? d.lng,
    // El WhatsApp vacío es válido (abre el selector de contacto): también lo es dejarlo vacío en el panel.
    whatsapp: (doc?.whatsapp ?? d.whatsapp).replace(/\D/g, ""),
    social,
  };
}

/**
 * Mezcla el global `page-content` sobre los textos por defecto: un campo vacío (o un global que
 * nunca se guardó) conserva el texto de `lib/content.ts`. La imagen subida reemplaza a la de ejemplo.
 */
export function toContent<D extends Record<string, unknown>>(doc: PageContent | null, defaults: D): D {
  const merge = (def: unknown, val: unknown): unknown => {
    if (typeof def === "string") return typeof val === "string" && val.trim() ? val : def;
    if (Array.isArray(def)) return Array.isArray(val) && val.length ? val.map((v) => merge(def[0], v)) : def;
    if (def && typeof def === "object") {
      const v = (val ?? {}) as Record<string, unknown>;
      return Object.fromEntries(
        Object.entries(def).map(([k, dv]) => [k, k === "image" ? (toImage(v.image as Rel<Media>) ?? dv) : merge(dv, v[k])]),
      );
    }
    return def;
  };
  return merge(defaults, doc) as D;
}
