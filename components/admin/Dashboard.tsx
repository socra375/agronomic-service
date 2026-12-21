import { Building2, CalendarClock, ExternalLink, FolderOpen, Images, Inbox, PencilLine, Phone, Plus, Settings, Sprout, MessageCircle, type LucideIcon } from "lucide-react";
import type { ServerProps, Where } from "payload";

type Item = { key: string; title: string; kind: string; href: string; at: string; thumb?: string; status?: string };

const rtf = new Intl.RelativeTimeFormat("es-DO", { numeric: "auto" });
const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

/** «hace 3 horas». */
export function timeAgo(iso: string, now = Date.now()) {
  const diff = new Date(iso).getTime() - now;
  if (Math.abs(diff) < 60_000) return "hace un momento";
  const [unit, ms] = units.find(([, ms]) => Math.abs(diff) >= ms) ?? ["minute", 60_000];
  return rtf.format(Math.round(diff / ms), unit);
}

/** Número para wa.me: solo dígitos; sin código de país (10 cifras o menos) se antepone el 1. */
export function waNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  return phone.trim().startsWith("+") || digits.length > 10 ? digits : `1${digits}`;
}

type Media = { url?: string | null; thumbnailURL?: string | null; alt?: string | null };
const thumbOf = (m: unknown) => (m && typeof m === "object" ? ((m as Media).thumbnailURL ?? (m as Media).url ?? undefined) : undefined);
const statusText: Record<string, string> = { published: "Publicado", draft: "Borrador" };

/** Inicio del panel: saludo, resumen, solicitudes nuevas, actividad y accesos rápidos. */
export async function Dashboard({ payload, user }: ServerProps) {
  if (!user) return null;
  const admin = payload.config.routes.admin;
  // Sin `req` en las props del panel: se pasa el usuario y se respeta el control de acceso.
  const base = { user, overrideAccess: false, depth: 0 } as const;
  const count = (collection: "properties" | "services" | "gallery" | "leads", where?: Where) =>
    payload.count({ collection, where, ...base }).then((r) => r.totalDocs);
  const recent = (collection: "properties" | "services", kind: string): Promise<Item[]> =>
    payload
      .find({
        collection,
        sort: "-updatedAt",
        limit: 6,
        select: collection === "properties" ? { title: true, updatedAt: true, _status: true, images: true } : { title: true, updatedAt: true, _status: true, image: true },
        ...base,
        depth: 1,
      })
      .then((r) =>
        r.docs.map((d) => {
          const media = "images" in d ? d.images?.[0] : "image" in d ? d.image : undefined;
          return { key: `${collection}${d.id}`, title: d.title, kind, href: `${admin}/collections/${collection}/${d.id}`, at: d.updatedAt, thumb: thumbOf(media), status: d._status ?? undefined };
        }),
      );
  const recentGallery = (): Promise<Item[]> =>
    payload.find({ collection: "gallery", sort: "-updatedAt", limit: 6, ...base, depth: 1 }).then((r) =>
      r.docs.map((d) => ({
        key: `gallery${d.id}`,
        title: (typeof d.image === "object" && d.image?.alt) || "Foto de galería",
        kind: "Galería",
        href: `${admin}/collections/gallery/${d.id}`,
        at: d.updatedAt,
        thumb: thumbOf(d.image),
      })),
    );

  const [published, drafts, services, photos, newLeads, props, servs, gal, leads] = await Promise.all([
    count("properties", { _status: { equals: "published" } }),
    count("properties", { _status: { equals: "draft" } }),
    count("services", { _status: { equals: "published" } }),
    count("gallery"),
    count("leads", { status: { equals: "nueva" } }),
    recent("properties", "Propiedad"),
    recent("services", "Servicio"),
    recentGallery(),
    payload.find({ collection: "leads", where: { status: { equals: "nueva" } }, sort: "-createdAt", limit: 4, ...base }),
  ]);

  const changes = [...props, ...servs, ...gal].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
  const list = (slug: string, query = "") => `${admin}/collections/${slug}${query}`;
  const stats: { n: number; label: string; href: string; Icon: LucideIcon }[] = [
    { n: published, label: "Propiedades publicadas", href: list("properties", "?where[_status][equals]=published"), Icon: Building2 },
    { n: drafts, label: "Propiedades en borrador", href: list("properties", "?where[_status][equals]=draft"), Icon: PencilLine },
    { n: services, label: "Servicios activos", href: list("services", "?where[_status][equals]=published"), Icon: Sprout },
    { n: photos, label: "Fotos en galería", href: list("gallery"), Icon: Images },
    { n: newLeads, label: "Solicitudes nuevas", href: list("leads", "?where[status][equals]=nueva"), Icon: Inbox },
  ];
  const quick: { label: string; href: string; Icon: LucideIcon; external?: boolean }[] = [
    { label: "Nueva propiedad", href: list("properties", "/create"), Icon: Plus },
    { label: "Subir fotos", href: list("gallery", "/create"), Icon: Images },
    { label: "Editar textos de la página", href: `${admin}/editor`, Icon: PencilLine },
    { label: "Información del negocio", href: `${admin}/globals/business`, Icon: Settings },
    { label: "Archivos", href: list("media"), Icon: FolderOpen },
    { label: "Ver el sitio", href: "/", Icon: ExternalLink, external: true },
  ];
  const name = (user as { name?: string | null }).name?.trim().split(/\s+/)[0];

  return (
    <div className="ag-dash">
      <header className="ag-hello">
        <h1>{name ? `Hola, ${name}` : "Hola"}</h1>
        <p>Desde aquí administras tu sitio. Elige qué quieres hacer.</p>
      </header>

      <section aria-label="Resumen">
        <ul className="ag-grid ag-grid--stats">
          {stats.map(({ Icon, ...s }) => (
            <li key={s.label}>
              <a href={s.href} className="ag-card ag-stat">
                <Icon size={22} aria-hidden className="ag-stat__icon" />
                <span className="ag-stat__n">{s.n}</span>
                <span className="ag-stat__label">{s.label}</span>
                <span className="ag-stat__go">Ver</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ag-leads" className="ag-panel ag-panel--leads">
        <h2 id="ag-leads">Solicitudes nuevas</h2>
        {leads.docs.length === 0 ? (
          <p className="ag-muted">No tienes solicitudes nuevas. ¡Todo al día!</p>
        ) : (
          <ul className="ag-leads">
            {leads.docs.map((l) => {
              const wa = l.phone ? waNumber(l.phone) : "";
              return (
                <li key={l.id} className="ag-lead">
                  <a className="ag-lead__main" href={`${admin}/collections/leads/${l.id}`}>
                    <strong>{l.name}</strong>
                    <span>
                      {[l.service, timeAgo(l.createdAt)].filter(Boolean).join(" · ")}
                    </span>
                  </a>
                  <div className="ag-lead__actions">
                    {l.phone ? (
                      <a className="ag-btn" href={`tel:${l.phone.replace(/[^\d+]/g, "")}`}>
                        <Phone size={18} aria-hidden /> Llamar
                      </a>
                    ) : null}
                    {wa ? (
                      <a className="ag-btn ag-btn--main" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
                        <MessageCircle size={18} aria-hidden /> WhatsApp<span className="ag-sr"> (se abre en otra pestaña)</span>
                      </a>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {newLeads > 0 ? (
          <a className="ag-more" href={list("leads", "?where[status][equals]=nueva")}>
            Ver todas las solicitudes nuevas ({newLeads})
          </a>
        ) : null}
      </section>

      <div className="ag-grid ag-grid--two">
        <section aria-labelledby="ag-changes" className="ag-panel">
          <h2 id="ag-changes">Actividad reciente</h2>
          {changes.length === 0 ? (
            <p className="ag-muted">Todavía no hay cambios.</p>
          ) : (
            <ul className="ag-list">
              {changes.map((c) => (
                <li key={c.key}>
                  <a href={c.href} className="ag-item">
                    {c.thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.thumb} alt="" className="ag-thumb" loading="lazy" />
                    ) : (
                      <span className="ag-thumb ag-thumb--empty" aria-hidden>
                        <CalendarClock size={20} />
                      </span>
                    )}
                    <span className="ag-item__text">
                      <strong>{c.title}</strong>
                      <span>
                        {c.kind} · {timeAgo(c.at)}
                      </span>
                    </span>
                    {c.status ? <span className={`ag-tag ag-tag--${c.status}`}>{statusText[c.status] ?? c.status}</span> : null}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="ag-quick" className="ag-panel">
          <h2 id="ag-quick">Accesos rápidos</h2>
          <ul className="ag-quick">
            {quick.map(({ Icon, ...q }) => (
              <li key={q.label}>
                <a className="ag-quick__link" href={q.href} {...(q.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <Icon size={24} aria-hidden />
                  <span>{q.label}</span>
                  {q.external ? <span className="ag-sr">(se abre en otra pestaña)</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
