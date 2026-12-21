import { DefaultTemplate } from "@payloadcms/next/templates";
import { Gutter } from "@payloadcms/ui";
import { ExternalLink, Images, PencilLine, Settings, Store } from "lucide-react";
import { redirect } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { NoDraftBanner } from "./NoDraftNotice";

type Section = { name: string; label: string };
type Block = Record<string, unknown>;

/** Resumen corto del texto actual de una sección: título e introducción (o subtítulo). */
function summary(block: Block | undefined) {
  const text = (k: string) => (typeof block?.[k] === "string" ? (block[k] as string).trim() : "");
  const title = text("title");
  const body = text("intro") || text("subtitle");
  return { title, body: body.length > 140 ? `${body.slice(0, 137).trimEnd()}…` : body };
}

/**
 * Editor de página: cada sección de «Textos de las páginas» como una tarjeta con su texto actual.
 * «Editar» lleva al formulario de Payload (no se reimplementa el guardado). Lee con la Local API
 * y el usuario de la petición; sin sesión redirige a entrar.
 */
export async function EditorView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req } = initPageResult;
  const { payload, user } = req;
  const admin = payload.config.routes.admin;
  if (!user) redirect(`${admin}/login?redirect=${encodeURIComponent(`${admin}/editor`)}`);

  const global = payload.config.globals.find((g) => g.slug === "page-content");
  const sections: Section[] = (global?.fields ?? [])
    .filter((f): f is typeof f & { name: string; type: "group" } => f.type === "group" && "name" in f && Boolean(f.name))
    .map((f) => ({ name: f.name, label: typeof (f as { label?: unknown }).label === "string" ? (f as { label: string }).label : f.name }));

  const data = (await payload.findGlobal({ slug: "page-content", user, overrideAccess: false, depth: 0 }).catch(() => ({}))) as Record<string, Block>;

  const more = [
    { label: "Diapositivas del inicio", text: "Las fotos grandes que rotan en la portada.", href: `${admin}/collections/hero-slides`, Icon: Images },
    { label: "Información del negocio", text: "Teléfono, correo, dirección, horario y redes.", href: `${admin}/globals/business`, Icon: Store },
    { label: "Logo y ajustes", text: "El logo que se ve en el sitio.", href: `${admin}/globals/settings`, Icon: Settings },
  ];

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={payload}
      permissions={initPageResult.permissions}
      req={req}
      searchParams={searchParams}
      user={user}
      viewType="editor"
      visibleEntities={{ collections: [...initPageResult.visibleEntities.collections], globals: [...initPageResult.visibleEntities.globals] }}
    >
      <Gutter>
        <div className="ag-dash ag-editor">
          <header className="ag-editor__head">
            <div className="ag-hello">
              <h1>Editor de página</h1>
              <p>Elige la parte del sitio que quieres cambiar. Aquí ves el texto que tiene ahora.</p>
            </div>
            <a className="ag-btn ag-btn--main" href="/" target="_blank" rel="noopener noreferrer">
              <ExternalLink size={18} aria-hidden /> Ver en el sitio<span className="ag-sr"> (se abre en otra pestaña)</span>
            </a>
          </header>

          <NoDraftBanner />

          <section aria-labelledby="ag-sections">
            <h2 id="ag-sections">Textos de las páginas</h2>
            <ul className="ag-grid ag-grid--sections">
              {sections.map((s) => {
                const { title, body } = summary(data[s.name]);
                return (
                  <li key={s.name} className="ag-card ag-section">
                    <h3>{s.label}</h3>
                    {title ? <p className="ag-section__title">{title}</p> : <p className="ag-muted">Sin texto todavía.</p>}
                    {body ? <p className="ag-section__body">{body}</p> : null}
                    <a className="ag-btn ag-btn--main" href={`${admin}/globals/page-content#field-${s.name}`}>
                      <PencilLine size={18} aria-hidden /> Editar<span className="ag-sr"> {s.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="ag-more">
            <h2 id="ag-more">Otras partes del sitio</h2>
            <ul className="ag-grid ag-grid--sections">
              {more.map(({ Icon, ...m }) => (
                <li key={m.label} className="ag-card ag-section">
                  <h3>
                    <Icon size={20} aria-hidden /> {m.label}
                  </h3>
                  <p className="ag-section__body">{m.text}</p>
                  <a className="ag-btn" href={m.href}>
                    <PencilLine size={18} aria-hidden /> Abrir<span className="ag-sr"> {m.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Gutter>
    </DefaultTemplate>
  );
}
