import { getBusiness } from "@/lib/data";
import { formatServicePrice } from "@/lib/format";
import type { Heading, Service } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";
import { buttonClasses } from "../ui/Button";
import { SectionHeading } from "../ui/SectionHeading";
import { serviceIcons } from "./Services";

/** Servicios sin portafolio de fotos (Mantenimiento, Supervisión y Asesoría Técnica): se atienden por WhatsApp. */
export async function ConsultSection({ content, services }: { content: Heading; services: Service[] }) {
  const consult = services.filter((s) => s.mode === "consulta");
  const { whatsapp } = await getBusiness();
  if (!consult.length) return <ConsultFallback content={content} whatsapp={whatsapp} />;

  return (
    <section id="asesoria" aria-labelledby="asesoria-titulo" className="bg-bosque py-24 text-marfil sm:py-32">
      <div className="container-site">
        <SectionHeading id="asesoria-titulo" tone="light" {...content} />
        <ul className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {consult.map((s) => {
            const Icon = serviceIcons[s.icon];
            return (
              <li key={s.id} className="flex flex-col gap-5 rounded-2xl border border-marfil/10 bg-bosque-medio/60 p-5 sm:p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-dorado text-noche">
                  <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden />
                </span>
                <div>
                  <h3 className="text-2xl !text-marfil">{s.title}</h3>
                  <p className="mt-1 leading-relaxed text-salvia-claro">{s.description}</p>
                  {s.priceFrom != null && <p className="mt-3 font-serif text-xl font-semibold text-dorado-claro">{formatServicePrice(s)}</p>}
                </div>
                <a
                  href={waLink(whatsapp, `Hola, quiero consultar sobre ${s.title}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({ variant: "gold", className: "mt-auto self-start" })}
                >
                  Consultar por WhatsApp
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/**
 * Sin servicios de consulta publicados en el panel, la sección sigue existiendo (el menú enlaza a
 * «#asesoria») con un solo acceso a WhatsApp. Con servicios publicados se usa la vista de arriba.
 */
function ConsultFallback({ content, whatsapp }: { content: Heading; whatsapp: string }) {
  return (
    <section id="asesoria" aria-labelledby="asesoria-titulo" className="bg-bosque py-24 text-marfil sm:py-32">
      <div className="container-site">
        <SectionHeading id="asesoria-titulo" tone="light" {...content} />
        <a
          href={waLink(whatsapp, "Hola, quiero una asesoría sobre mi jardín o terreno.")}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses({ variant: "gold", className: "mt-12 inline-flex" })}
        >
          Consultar por WhatsApp
        </a>
      </div>
    </section>
  );
}
