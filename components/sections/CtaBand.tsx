import type { PropertyImage } from "@/lib/types";
import { ButtonLink } from "../ui/Button";
import { SmartImage } from "../ui/SmartImage";

export function CtaBand({ content }: { content: { eyebrow: string; title: string; image: PropertyImage } }) {
  return (
    <section aria-labelledby="cta-titulo" className="relative isolate overflow-hidden bg-bosque py-28 sm:py-36">
      {/* Capa más alta que la sección para el paralaje */}
      <div className="parallax-img absolute inset-x-0 -inset-y-[8%] -z-10" aria-hidden>
        <SmartImage src={content.image.src} alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div className="absolute inset-0 -z-10 bg-noche/65" aria-hidden />
      <div className="container-site text-center">
        <p className="eyebrow eyebrow-light justify-center">{content.eyebrow}</p>
        <h2 id="cta-titulo" className="mx-auto mt-5 max-w-3xl text-4xl !text-marfil sm:text-6xl">
          {content.title}
        </h2>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/#solicitar" size="lg">
            Solicitar servicio
          </ButtonLink>
          <ButtonLink href="/propiedades" size="lg" variant="outline-light">
            Ver propiedades
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
