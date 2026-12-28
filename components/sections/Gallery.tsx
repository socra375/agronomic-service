"use client";

import { Expand } from "lucide-react";
import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import type { GalleryCategory, GalleryImage, Heading } from "@/lib/types";
import { SectionHeading } from "../ui/SectionHeading";
import { SmartImage } from "../ui/SmartImage";

const Lightbox = dynamic(() => import("../ui/Lightbox"), { ssr: false });

const allTabs: { value: GalleryCategory | "todas"; label: string }[] = [
  { value: "todas", label: "Todo" },
  { value: "jardines", label: "Jardines" },
  { value: "propiedades", label: "Propiedades" },
];

const shapeClass = {
  tall: "row-span-2",
  wide: "md:col-span-2",
  square: "",
};

export function Gallery({ content, images }: { content: Heading; images: GalleryImage[] }) {
  const [tab, setTab] = useState<GalleryCategory | "todas">("todas");
  const [open, setOpen] = useState<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // Solo las pestañas con fotos: sin fotos de propiedades no se muestra una pestaña vacía.
  const tabs = useMemo(() => allTabs.filter((t) => t.value === "todas" || images.some((i) => i.category === t.value)), [images]);
  const list = useMemo(() => (tab === "todas" ? images : images.filter((i) => i.category === tab)), [images, tab]);
  if (!images.length) return null;

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next == null) return;
    e.preventDefault();
    const n = (next + tabs.length) % tabs.length;
    setTab(tabs[n].value);
    tabRefs.current[n]?.focus();
  };

  return (
    <section id="galeria" aria-labelledby="galeria-titulo" className="bg-bosque py-24 text-marfil sm:py-32">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading id="galeria-titulo" tone="light" {...content} />
          <div role="tablist" aria-label="Filtrar galería" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {tabs.map((t, i) => (
              <button
                key={t.value}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`galeria-tab-${t.value}`}
                type="button"
                role="tab"
                aria-selected={tab === t.value}
                aria-controls="galeria-panel"
                tabIndex={tab === t.value ? 0 : -1}
                onClick={() => setTab(t.value)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={`min-h-11 shrink-0 rounded-full border px-5 text-sm font-bold tracking-[0.04em] transition ${
                  tab === t.value
                    ? "border-dorado bg-dorado text-noche"
                    : "border-marfil/25 text-marfil hover:border-marfil/60"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div id="galeria-panel" role="tabpanel" aria-labelledby={`galeria-tab-${tab}`}>
          {/* Móvil: fila horizontal con snap; md+: cuadrícula */}
          <div
            tabIndex={0}
            role="region"
            aria-label="Galería de proyectos: desliza para ver más"
            className="no-scrollbar -mx-4 mt-14 snap-x snap-mandatory scroll-px-4 overflow-x-auto px-4 pb-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dorado md:mx-0 md:snap-none md:overflow-visible md:px-0 md:pb-0"
          >
          <ul className="flex gap-4 md:grid md:auto-rows-[15rem] md:grid-cols-2 lg:auto-rows-[14rem] lg:grid-cols-4">
            {list.map((img, i) => (
              <li key={img.id} className={`reveal h-64 w-[80%] shrink-0 snap-start md:h-auto md:w-auto ${shapeClass[img.shape ?? "square"]}`}>
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className="group relative block h-full w-full overflow-hidden rounded-[1.25rem] bg-bosque-medio"
                  aria-label={`Ampliar imagen: ${img.alt}`}
                >
                  <SmartImage
                    src={img.src}
                    alt="" /* el botón ya lleva el texto en aria-label */
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-[600ms] ease-(--ease-suave) group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-noche/75 via-transparent to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="text-left font-serif text-lg italic text-marfil">{img.alt}</span>
                    <Expand className="h-5 w-5 shrink-0 text-dorado-claro" aria-hidden />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          </div>
        </div>
      </div>

      {open != null && <Lightbox images={list} index={open} onClose={() => setOpen(null)} onIndexChange={setOpen} />}
    </section>
  );
}
