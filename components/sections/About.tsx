import { Handshake, Leaf, MapPinned } from "lucide-react";
import type { Heading, PropertyImage } from "@/lib/types";
import { SectionHeading } from "../ui/SectionHeading";
import { SmartImage } from "../ui/SmartImage";

const valueIcons = [Leaf, MapPinned, Handshake];

export function About({
  content,
  stats,
}: {
  content: Heading & { values: { title: string; text: string }[]; image: PropertyImage };
  stats: { value: string; label: string }[];
}) {
  return (
    <section id="nosotros" aria-labelledby="nosotros-titulo" className="py-24 sm:py-32">
      <div className="container-site grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-6">
          <SectionHeading id="nosotros-titulo" eyebrow={content.eyebrow} title={content.title} intro={content.intro} />
          <ul className="reveal mt-12 space-y-8">
            {content.values.map((v, i) => {
              const Icon = valueIcons[i % valueIcons.length];
              return (
              <li key={v.title} className="flex gap-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-dorado/50 text-dorado-oscuro">
                  <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
                </span>
                <div>
                  <h3 className="text-2xl">{v.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-gris">{v.text}</p>
                </div>
              </li>
              );
            })}
          </ul>
        </div>

        <div className="reveal relative lg:col-span-6">
          <div className="relative aspect-[5/6] overflow-hidden rounded-[2rem] bg-arena sm:aspect-[4/3] lg:aspect-[5/6]">
            {/* Capa más alta que el marco para el paralaje */}
            <div className="parallax-img absolute inset-x-0 -inset-y-[8%]">
              <SmartImage src={content.image.src} alt={content.image.alt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
          </div>
          <dl className="relative -mt-16 mx-4 grid grid-cols-1 gap-px overflow-hidden rounded-2xl bg-arena-borde shadow-[0_30px_60px_-30px_rgb(31_58_43_/_0.5)] sm:mx-8 sm:grid-cols-3 lg:-ml-12 lg:mr-8">
            {stats.map((s) => (
              <div key={s.label} className="bg-papel p-5 sm:p-6">
                <dt className="text-xs font-bold uppercase tracking-[0.14em] text-gris">{s.label}</dt>
                <dd className="mt-1 font-serif text-4xl font-semibold leading-none text-bosque">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
