import { ImageOff, SquarePen } from "lucide-react";
import type { CollectionSlug, ServerProps } from "payload";
import { ViewToggle } from "./ViewToggle";

type Doc = Record<string, unknown> & { id: number | string };
type Card = { id: number | string; title: string; thumb?: string; status?: string; meta?: string };
type Cfg = { image: (d: Doc) => unknown; title: (d: Doc, alt?: string) => string; meta?: (d: Doc) => string | undefined };

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
const firstId = (v: unknown) => (Array.isArray(v) ? v[0] : v);
type Media = { thumbnailURL?: string | null; url?: string | null; alt?: string | null };
/** Con profundidad 1 la imagen llega como objeto; si no se pudo leer, queda solo el id y no hay miniatura. */
const firstMedia = (v: unknown): Media | undefined => (v && typeof v === "object" ? (v as Media) : undefined);

// Solo los campos que usa cada tarjeta.
const select: Record<string, Record<string, true>> = {
  properties: { title: true, images: true, availability: true, _status: true },
  services: { title: true, image: true, mode: true, _status: true },
  gallery: { image: true, category: true },
  "hero-slides": { title: true, image: true, label: true },
  zones: { name: true, image: true, province: true },
};

const availability: Record<string, string> = { disponible: "Disponible", reservada: "Reservada", vendida: "Vendida", alquilada: "Alquilada" };
const categories: Record<string, string> = { jardines: "Jardines", propiedades: "Propiedades" };
const modes: Record<string, string> = { portafolio: "Portafolio", consulta: "Consulta" };

/** Qué mostrar en la tarjeta de cada colección (solo lectura de campos que ya existen). */
const config: Record<string, Cfg> = {
  properties: { image: (d) => firstId(d.images), title: (d) => str(d.title) ?? "Sin título", meta: (d) => availability[String(d.availability)] },
  services: { image: (d) => d.image, title: (d) => str(d.title) ?? "Sin título", meta: (d) => modes[String(d.mode)] },
  gallery: { image: (d) => d.image, title: (d, alt) => alt ?? "Foto de galería", meta: (d) => categories[String(d.category)] },
  "hero-slides": { image: (d) => d.image, title: (d) => str(d.title) ?? "Sin título", meta: (d) => str(d.label) },
  zones: { image: (d) => d.image, title: (d) => str(d.name) ?? "Sin nombre", meta: (d) => str(d.province) },
};

const statusText: Record<string, string> = { published: "Publicado", draft: "Borrador" };

/**
 * Vista de tarjetas de la lista (se muestra antes de la tabla, que sigue ahí). Usa los mismos
 * datos que la tabla —ya filtrados, ordenados y paginados— y lee las miniaturas con la Local API
 * respetando el acceso del usuario.
 */
export async function ListCards(props: ServerProps & { collectionConfig?: { slug: string; versions?: unknown }; data?: { docs?: Doc[] }; searchParams?: Record<string, unknown> }) {
  const { payload, user, collectionConfig, data, searchParams } = props;
  const slug = (collectionConfig?.slug ?? "") as CollectionSlug;
  const cfg = config[slug];
  const ids = (data?.docs ?? []).map((d) => d.id);
  if (!cfg || !user) return null;

  // La tabla solo trae las columnas visibles: los campos de la tarjeta se leen aparte, con la
  // Local API, el usuario de la petición y el acceso activado (con borradores y papelera como la lista).
  const hasDrafts = Boolean((collectionConfig?.versions as { drafts?: unknown } | undefined)?.drafts);
  const found = ids.length
    ? await payload
        .find({
          collection: slug,
          where: { id: { in: ids } },
          limit: ids.length,
          pagination: false,
          depth: 1,
          draft: hasDrafts,
          trash: searchParams?.trash === "true",
          sort: "id",
          user,
          overrideAccess: false,
          select: select[slug],
        })
        .then((r) => new Map((r.docs as unknown as Doc[]).map((d) => [String(d.id), d])))
        .catch((e) => { console.error("ListCards", e); return new Map<string, Doc>(); })
    : new Map<string, Doc>();

  const admin = payload.config.routes.admin;
  const cards: Card[] = ids.flatMap((id) => {
    const d = found.get(String(id));
    if (!d) return [];
    const m = firstMedia(cfg.image(d));
    return [{ id, title: cfg.title(d, m?.alt ?? undefined), thumb: m?.thumbnailURL ?? m?.url ?? undefined, status: typeof d._status === "string" ? d._status : undefined, meta: cfg.meta?.(d) }];
  });

  return (
    <ViewToggle>
      {cards.length === 0 ? null : (
        <ul className="ag-cards" aria-label="Tarjetas">
          {cards.map((c) => (
            <li key={c.id} className="ag-vcard">
              {c.thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.thumb} alt="" className="ag-vcard__img" loading="lazy" />
              ) : (
                <span className="ag-vcard__img ag-vcard__img--empty" aria-hidden>
                  <ImageOff size={28} />
                </span>
              )}
              <div className="ag-vcard__body">
                <h3 className="ag-vcard__title">{c.title}</h3>
                <p className="ag-vcard__meta">
                  {c.status ? <span className={`ag-tag ag-tag--${c.status}`}>{statusText[c.status] ?? c.status}</span> : null}
                  {c.meta ? <span>{c.meta}</span> : null}
                </p>
                <a className="ag-btn" href={`${admin}/collections/${slug}/${c.id}`}>
                  <SquarePen size={18} aria-hidden /> Editar<span className="ag-sr"> {c.title}</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </ViewToggle>
  );
}
