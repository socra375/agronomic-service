import { describe, expect, it } from "vitest";
import { content } from "@/lib/content";
import { homeGallery, toBusiness, toContent, toGalleryImage, toHeroSlide, toParagraphs, toProperty, toService, toZone } from "@/lib/data/map";
import { formatServicePrice } from "@/lib/format";
import { isListed } from "@/lib/filters";
import { businessDefaults } from "@/lib/site-config";
import type { Media, Property as PropertyDoc } from "@/payload-types";

const media = (id: number, alt = `foto ${id}`): Media => ({ id, alt, url: `/api/cms/media/file/${id}.jpg`, updatedAt: "", createdAt: "" });
const zone = { id: 1, name: "Punta Cana", updatedAt: "", createdAt: "" };
const doc = (patch: Partial<PropertyDoc> = {}): PropertyDoc => ({
  id: 7,
  title: "Villa Palmeras",
  slug: "villa-palmeras",
  price: 100,
  zone,
  updatedAt: "",
  createdAt: "2026-01-02T00:00:00.000Z",
  ...patch,
});

describe("toParagraphs", () => {
  it("separa por línea en blanco y descarta vacíos", () => {
    expect(toParagraphs("Uno\ncontinúa.\n\n\nDos.\n \nTres.")).toEqual(["Uno\ncontinúa.", "Dos.", "Tres."]);
    expect(toParagraphs(null)).toEqual([]);
  });
});

describe("toProperty", () => {
  it("mapea zona, imágenes y párrafos", () => {
    const p = toProperty(doc({ description: "A\n\nB", images: [media(1), media(2, "")], features: ["piscina"] }));
    expect(p).toMatchObject({ id: "7", location: "Punta Cana", description: ["A", "B"], features: ["piscina"] });
    expect(p.images).toEqual([
      { src: "/api/cms/media/file/1.jpg", alt: "foto 1" },
      { src: "/api/cms/media/file/2.jpg", alt: "Villa Palmeras" },
    ]);
  });

  it("sin imágenes (o con IDs sin poblar) devuelve lista vacía", () => {
    expect(toProperty(doc()).images).toEqual([]);
    expect(toProperty(doc({ images: [5, 6] })).images).toEqual([]);
  });

  it("con la zona borrada no se rompe", () => {
    expect(toProperty(doc({ zone: null as unknown as number })).location).toBe("República Dominicana");
    expect(toProperty(doc({ zone: 3 })).location).toBe("República Dominicana");
  });

  it("rellena los campos opcionales", () => {
    const p = toProperty(doc());
    expect(p).toMatchObject({ operation: "venta", type: "casa", bedrooms: 0, featured: false, features: [], summary: "" });
    expect(p.lotM2).toBeUndefined();
  });
});

describe("otros mapeos", () => {
  it("zona sin imagen", () => {
    expect(toZone({ ...zone, tagline: "x" }).image).toBeUndefined();
    expect(toZone({ ...zone, image: media(3) }).image?.src).toContain("3.jpg");
  });

  it("servicio", () => {
    const s = toService({ id: 2, title: "Jardinería", includes: [{ text: "Diseño" }], mode: "portafolio", updatedAt: "", createdAt: "" });
    expect(s).toMatchObject({ id: "2", includes: ["Diseño"], mode: "portafolio", icon: "sprout" });
  });

  it("galería descarta fotos sin archivo", () => {
    const base = { id: 1, category: "jardines" as const, updatedAt: "", createdAt: "" };
    expect(toGalleryImage({ ...base, image: media(1, "Jardín") })).toMatchObject({ src: "/api/cms/media/file/1.jpg", alt: "Jardín", shape: "square" });
    expect(toGalleryImage({ ...base, image: 9 })).toBeNull();
  });

  it("diapositiva con propiedad toma el detalle de la propiedad", () => {
    const d = { id: 1, title: "T", image: media(1), label: "L", href: "/x", updatedAt: "", createdAt: "" };
    const p = toProperty(doc());
    const s = toHeroSlide(d, p, () => "RD$100");
    expect(s).toMatchObject({ propertySlug: "villa-palmeras", href: "/propiedades/villa-palmeras", detail: "Villa Palmeras, Punta Cana · RD$100" });
    expect(toHeroSlide(d)).toMatchObject({ href: "/x", detail: undefined });
    expect(toHeroSlide({ ...d, image: 4 })).toBeNull();
  });
});

describe("toBusiness", () => {
  const defaults = { ...businessDefaults, ...businessDefaults.contact, social: [...businessDefaults.social] };

  it("sin documento usa los valores por defecto", () => {
    const b = toBusiness(null, defaults);
    expect(b.phone).toBe(businessDefaults.contact.phone);
    expect(b.phoneHref).toBe("tel:+18090000000");
  });

  it("el documento manda y los campos vacíos caen al valor por defecto", () => {
    const b = toBusiness({ phone: "809 555 1234", email: "", whatsapp: "+1 (809) 555-1234", social: [{ name: "X", url: "https://x.com", icon: "facebook" }] }, defaults);
    expect(b).toMatchObject({ phone: "809 555 1234", phoneHref: "tel:8095551234", email: businessDefaults.contact.email, whatsapp: "18095551234" });
    expect(b.social).toEqual([{ name: "X", href: "https://x.com", icon: "facebook" }]);
  });
});

describe("toContent", () => {
  it("sin documento devuelve los textos por defecto", () => {
    expect(toContent(null, content)).toEqual(content);
  });

  it("mezcla campos, ignora los vacíos y usa la imagen subida", () => {
    const merged = toContent(
      {
        id: 1,
        hero: { title: "Nuevo título", subtitle: "  " },
        about: { values: [{ title: "V", text: "T" }], image: media(8, "Nosotros") },
        cta: { image: null },
      },
      content,
    );
    expect(merged.hero).toEqual({ title: "Nuevo título", subtitle: content.hero.subtitle });
    expect(merged.about.values).toEqual([{ title: "V", text: "T" }]);
    expect(merged.about.image).toEqual({ src: "/api/cms/media/file/8.jpg", alt: "Nosotros" });
    expect(merged.about.title).toBe(content.about.title);
    expect(merged.cta.image).toEqual(content.cta.image);
  });
});

describe("disponibilidad, precio de servicio y galería destacada", () => {
  it("la propiedad es «disponible» por defecto y respeta el valor guardado", () => {
    expect(toProperty(doc()).availability).toBe("disponible");
    expect(toProperty(doc({ availability: "vendida" })).availability).toBe("vendida");
  });

  it("solo las vendidas y alquiladas salen del catálogo", () => {
    expect(["disponible", "reservada", "vendida", "alquilada"].map((availability) => isListed({ availability } as never))).toEqual([true, true, false, false]);
  });

  it("servicio con y sin precio", () => {
    const base = { id: 2, title: "Jardinería", updatedAt: "", createdAt: "" };
    const s = toService({ ...base, priceFrom: 1500, priceNote: " por visita " });
    expect(s).toMatchObject({ priceFrom: 1500, priceNote: "por visita" });
    expect(formatServicePrice(s)).toMatch(/^Desde RD\$\s?1,500 por visita$/);
    const none = toService(base);
    expect(none.priceFrom).toBeUndefined();
    expect(formatServicePrice(none)).toBe("");
  });

  it("galería: featured y selección de la portada", () => {
    const base = { id: 1, category: "jardines" as const, image: media(1), updatedAt: "", createdAt: "" };
    const a = toGalleryImage(base)!;
    const b = toGalleryImage({ ...base, id: 2, featured: true })!;
    expect([a.featured, b.featured]).toEqual([false, true]);
    expect(homeGallery([a, b])).toEqual([b]);
    expect(homeGallery([a])).toEqual([a]);
  });
});
