import { ArrowUpRight, ClipboardCheck, Flower2, Lightbulb, Sprout, Trees, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { formatServicePrice } from "@/lib/format";
import { gardenServiceFallback } from "@/lib/lead-schema";
import type { Heading } from "@/lib/types";
import type { Service, ServiceIcon } from "@/lib/types";
import { ButtonLink } from "../ui/Button";
import { SectionHeading } from "../ui/SectionHeading";
import { SmartImage } from "../ui/SmartImage";

export const serviceIcons: Record<ServiceIcon, LucideIcon> = {
  trees: Trees,
  flower: Flower2,
  sprout: Sprout,
  clipboard: ClipboardCheck,
  lightbulb: Lightbulb,
};

/** Servicios con portafolio de fotos: Jardinería y Diseños Ornamentales. */
export function Services({ content, services }: { content: Heading; services: Service[] }) {
  const portfolio = services.filter((s) => s.mode === "portafolio");
  if (!portfolio.length) return <ServicesFallback content={content} />;

  return (
    <section id="servicios" aria-labelledby="servicios-titulo" className="py-24 sm:py-32">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading id="servicios-titulo" {...content} />
          <ButtonLink href="/#galeria" variant="outline" size="lg" className="self-start lg:self-auto">
            Ver proyectos realizados
          </ButtonLink>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Servicios de jardinería y diseño: desliza para ver más"
          className="no-scrollbar -mx-4 mt-16 snap-x snap-mandatory scroll-px-4 overflow-x-auto px-4 pb-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dorado md:mx-0 md:snap-none md:overflow-visible md:px-0 md:pb-0"
        >
          <ul className="flex gap-5 md:grid md:gap-8 lg:grid-cols-2">
            {portfolio.map((s) => {
              const Icon = serviceIcons[s.icon];
              return (
                <li key={s.id} className="reveal w-[85%] shrink-0 snap-start md:w-auto">
                  <article className="group flex h-full flex-col overflow-hidden rounded-[2rem] bg-papel ring-1 ring-arena-borde">
                    <div className="relative aspect-[16/10] overflow-hidden bg-arena">
                      {s.image && (
                        <SmartImage
                          src={s.image.src}
                          alt={s.image.alt}
                          fill
                          sizes="(min-width: 1024px) 45vw, 100vw"
                          className="object-cover transition-transform duration-[600ms] ease-(--ease-suave) group-hover:scale-[1.03]"
                        />
                      )}
                      <span className="absolute left-5 top-5 flex h-14 w-14 items-center justify-center rounded-full bg-marfil/95 text-bosque">
                        <Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden />
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-8 sm:p-10">
                      <h3 className="text-4xl">{s.title}</h3>
                      <p className="mt-3 text-lg leading-relaxed text-gris">{s.description}</p>
                      {s.priceFrom != null && <p className="mt-3 font-serif text-2xl font-semibold text-bosque">{formatServicePrice(s)}</p>}
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {s.includes.map((item) => (
                          <li key={item} className="rounded-full bg-arena px-3.5 py-1.5 text-sm font-semibold text-bosque">
                            {item}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-8">
                        <ButtonLink href="/#solicitar" variant="forest">
                          Solicitar {s.title.toLowerCase()}
                        </ButtonLink>
                        <Link href="/#galeria" className="group/link inline-flex items-center gap-1.5 font-bold text-bosque">
                          Ver fotos
                          <ArrowUpRight className="h-4 w-4 transition group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" aria-hidden />
                        </Link>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

const fallbackIcons: LucideIcon[] = [Sprout, Trees, Flower2];

/**
 * Mientras no haya servicios de portafolio publicados en el panel, la sección sigue existiendo
 * (el menú enlaza a «#servicios») con los servicios generales y un botón de solicitud.
 * En cuanto se publique un servicio en el panel, se usa la vista completa de arriba.
 */
function ServicesFallback({ content }: { content: Heading }) {
  return (
    <section id="servicios" aria-labelledby="servicios-titulo" className="py-24 sm:py-32">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading id="servicios-titulo" {...content} />
          <ButtonLink href="/#galeria" variant="outline" size="lg" className="self-start lg:self-auto">
            Ver proyectos realizados
          </ButtonLink>
        </div>
        <ul className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-8">
          {gardenServiceFallback.map((title, i) => {
            const Icon = fallbackIcons[i % fallbackIcons.length];
            return (
              <li key={title} className="reveal">
                <article className="flex h-full flex-col gap-6 rounded-[2rem] bg-papel p-8 ring-1 ring-arena-borde sm:p-10">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-arena text-bosque">
                    <Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden />
                  </span>
                  <h3 className="text-3xl">{title}</h3>
                  <ButtonLink href="/#solicitar" variant="forest" className="mt-auto self-start">
                    Solicitar
                  </ButtonLink>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
