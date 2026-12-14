import type { ServerProps, Where } from "payload";

type Item = { key: string; title: string; kind: string; href: string; at: string };

const rtf = new Intl.RelativeTimeFormat("es-DO", { numeric: "auto" });
const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

/** «hace 3 horas». */
export function timeAgo(iso: string, now = Date.now()) {
  const diff = new Date(iso).getTime() - now;
  const [unit, ms] = units.find(([, ms]) => Math.abs(diff) >= ms) ?? ["minute", 60_000];
  return rtf.format(Math.round(diff / ms), unit);
}

const statusLabels: Record<string, string> = { nueva: "Nueva", atendida: "Atendida", descartada: "Descartada" };

/** Resumen, accesos rápidos y actividad reciente, al inicio del panel. */
export async function Dashboard({ payload, user }: ServerProps) {
  if (!user) return null;
  const admin = payload.config.routes.admin;
  // Sin `req` en las props del panel: se pasa el usuario y se respeta el control de acceso.
  const base = { user, overrideAccess: false, depth: 0 } as const;
  const count = (collection: "properties" | "services" | "gallery" | "leads", where?: Where) =>
    payload.count({ collection, where, ...base }).then((r) => r.totalDocs);
  const recent = (collection: "properties" | "services", kind: string): Promise<Item[]> =>
    payload
      .find({ collection, sort: "-updatedAt", limit: 6, select: { title: true, updatedAt: true }, ...base })
      .then((r) =>
        r.docs.map((d) => ({ key: `${collection}${d.id}`, title: d.title, kind, href: `${admin}/collections/${collection}/${d.id}`, at: d.updatedAt })),
      );
  const recentGallery = (): Promise<Item[]> =>
    payload.find({ collection: "gallery", sort: "-updatedAt", limit: 6, ...base, depth: 1 }).then((r) =>
      r.docs.map((d) => ({
        key: `gallery${d.id}`,
        title: (typeof d.image === "object" && d.image?.alt) || "Foto de galería",
        kind: "Galería",
        href: `${admin}/collections/gallery/${d.id}`,
        at: d.updatedAt,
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
    payload.find({ collection: "leads", sort: "-createdAt", limit: 5, ...base }),
  ]);

  const changes = [...props, ...servs, ...gal].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
  const list = (slug: string, query = "") => `${admin}/collections/${slug}${query}`;
  const stats = [
    { n: published, label: "Propiedades publicadas", href: list("properties", "?where[_status][equals]=published") },
    { n: drafts, label: "Propiedades en borrador", href: list("properties", "?where[_status][equals]=draft") },
    { n: services, label: "Servicios activos", href: list("services", "?where[_status][equals]=published") },
    { n: photos, label: "Fotos en galería", href: list("gallery") },
    { n: newLeads, label: "Solicitudes nuevas", href: list("leads", "?where[status][equals]=nueva") },
  ];

  return (
    <div className="ag-dash">
      <section aria-label="Resumen">
        <ul className="ag-grid ag-grid--stats">
          {stats.map((s) => (
            <li key={s.label}>
              <a href={s.href} className="ag-card ag-stat">
                <span className="ag-stat__n">{s.n}</span>
                <span>{s.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ag-quick">
        <h2 id="ag-quick">Accesos rápidos</h2>
        <div className="ag-actions">
          <a className="ag-btn ag-btn--main" href={`${admin}/collections/properties/create`}>
            Nueva propiedad
          </a>
          <a className="ag-btn" href={`${admin}/collections/gallery/create`}>
            Subir fotos a la galería
          </a>
          <a className="ag-btn" href={list("leads", "?where[status][equals]=nueva")}>
            Ver solicitudes nuevas
          </a>
          <a className="ag-btn" href={`${admin}/globals/business`}>
            Editar información del negocio
          </a>
          <a className="ag-btn" href="/" target="_blank" rel="noopener noreferrer">
            Ver el sitio (se abre en otra pestaña)
          </a>
        </div>
      </section>

      <div className="ag-grid ag-grid--two">
        <section aria-labelledby="ag-changes">
          <h2 id="ag-changes">Últimos cambios</h2>
          {changes.length === 0 ? (
            <p>Todavía no hay cambios.</p>
          ) : (
            <ul className="ag-list">
              {changes.map((c) => (
                <li key={c.key}>
                  <a href={c.href}>{c.title}</a>
                  <span>
                    {c.kind} · {timeAgo(c.at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="ag-leads">
          <h2 id="ag-leads">Últimas solicitudes</h2>
          {leads.docs.length === 0 ? (
            <p>Todavía no han llegado solicitudes.</p>
          ) : (
            <ul className="ag-list">
              {leads.docs.map((l) => (
                <li key={l.id}>
                  <a href={`${admin}/collections/leads/${l.id}`}>{l.name}</a>
                  <span>{[l.service, timeAgo(l.createdAt), statusLabels[l.status ?? "nueva"]].filter(Boolean).join(" · ")}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
