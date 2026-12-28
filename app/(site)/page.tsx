import { CatalogCompact } from "@/components/properties/PropertyCatalog";
import { About } from "@/components/sections/About";
import { ConsultSection } from "@/components/sections/ConsultSection";
import { CtaBand } from "@/components/sections/CtaBand";
import { ExploreByZone } from "@/components/sections/ExploreByZone";
import { Gallery } from "@/components/sections/Gallery";
import { Hero } from "@/components/sections/Hero";
import { RequestSection } from "@/components/sections/RequestSection";
import { Services } from "@/components/sections/Services";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getContent, getGallery, getHeroSlides, getListedProperties, getServices, getZones } from "@/lib/data";
import { homeGallery } from "@/lib/data/map";
import { extraServiceOptions, gardenServiceFallback } from "@/lib/lead-schema";

export default async function HomePage() {
  const [properties, services, gallery, zones, heroSlides, content] = await Promise.all([
    getListedProperties(),
    getServices(),
    getGallery().then(homeGallery),
    getZones(),
    getHeroSlides(),
    getContent(),
  ]);

  const locations = zones.filter((z) => z.count > 0).map((z) => z.name);

  // Cifras calculadas a partir de los datos, no inventadas.
  const stats = [
    { value: String(properties.length), label: "Propiedades" },
    { value: String(locations.length), label: "Zonas con propiedades" },
    { value: String(services.length), label: "Servicios" },
  ].filter((s) => s.value !== "0"); // con la base vacía no se muestran ceros

  return (
    <>
      <Hero content={content.hero} slides={heroSlides} locations={locations} />
      <Services content={content.services} services={services} />
      <ConsultSection content={content.consult} services={services} />

      {properties.length > 0 && (
        <section id="propiedades" aria-labelledby="propiedades-titulo" className="py-24 sm:py-32">
          <div className="container-site">
            <SectionHeading id="propiedades-titulo" {...content.catalog} />
            <div className="mt-12">
              <CatalogCompact properties={properties} locations={locations} />
            </div>
          </div>
        </section>
      )}

      <ExploreByZone content={content.zones} zones={zones} />
      <Gallery content={content.gallery} images={gallery} />
      <About content={content.about} stats={stats} />
      <CtaBand content={content.cta} />
      <RequestSection content={content.request} serviceOptions={[...(services.length ? services.map((s) => s.title) : gardenServiceFallback), ...extraServiceOptions]} />
    </>
  );
}
