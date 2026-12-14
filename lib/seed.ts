/**
 * Datos de demostración: lo que el dueño ve en el sitio mientras llega el contenido real.
 * Se cargan una sola vez, desde el botón del panel, y se borran antes del lanzamiento.
 */
import type { Payload } from "payload";
import sharp from "sharp";
import { gallery, heroSlides, properties, services, zones } from "./sample-data";

const FETCH_TIMEOUT_MS = 10_000;
const MAX_BYTES = 8_000_000; // el mismo tope que la colección media

// Degradado de la paleta (bosque → salvia → arena) para cuando la foto no se puede descargar.
const placeholder = () =>
  sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1F3A2B"/><stop offset="0.55" stop-color="#5E8C61"/><stop offset="1" stop-color="#ECE6D4"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#g)"/></svg>`,
    ),
  )
    .jpeg({ quality: 82 })
    .toBuffer();

type SeedResult = { seeded: boolean; counts?: Record<string, number> };

// shortcut: candado en memoria, vale por instancia; con varias instancias serverless un doble clic simultáneo aún podría duplicar.
let running: Promise<SeedResult> | null = null;

export function seedDemo(payload: Payload): Promise<SeedResult> {
  if (running) return running.then(() => ({ seeded: false }));
  running = run(payload).finally(() => {
    running = null;
  });
  return running;
}

async function run(payload: Payload): Promise<SeedResult> {
  // Nunca pisa contenido real.
  const existing = await payload.count({ collection: "properties", overrideAccess: true });
  if (existing.totalDocs > 0) return { seeded: false };

  const byUrl = new Map<string, number>();
  let offline = process.env.SEED_OFFLINE === "1"; // SEED_OFFLINE=1 (pruebas) no descarga nada; tras una descarga fallida tampoco se insiste: evita esperar 10 s por foto
  let fallback: Buffer | undefined;

  const download = async (url: string) => {
    if (offline) return null;
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
      const type = res.headers.get("content-type")?.split(";")[0] ?? "";
      const data = Buffer.from(await res.arrayBuffer());
      if (!res.ok || !/^image\/(jpeg|png|webp|avif)$/.test(type) || data.length > MAX_BYTES) throw new Error("respuesta no válida");
      return { data, type };
    } catch {
      offline = true;
      return null;
    }
  };

  const image = async ({ src, alt }: { src: string; alt: string }) => {
    const cached = byUrl.get(src);
    if (cached) return cached;
    const file = (await download(src)) ?? { data: (fallback ??= await placeholder()), type: "image/jpeg" };
    const ext = file.type.split("/")[1];
    const doc = await payload.create({
      collection: "media",
      data: { alt },
      file: { data: file.data, mimetype: file.type, name: `demo-${byUrl.size + 1}.${ext}`, size: file.data.length },
      overrideAccess: true,
    });
    byUrl.set(src, doc.id);
    return doc.id;
  };

  // En serie: dos subidas a la vez repetirían el nombre de archivo.
  const inOrder = async (list: { src: string; alt: string }[]) => {
    const ids: number[] = [];
    for (const img of list) ids.push(await image(img));
    return ids;
  };

  const published = { _status: "published" as const };
  const make = { overrideAccess: true, draft: false } as const;

  const zoneIds = new Map<string, number>();
  for (const [order, z] of zones.entries()) {
    const doc = await payload.create({
      collection: "zones",
      data: { name: z.name, province: z.province, tagline: z.tagline, image: z.image && (await image(z.image)), order },
      overrideAccess: true,
    });
    zoneIds.set(z.name, doc.id);
  }

  for (const [order, s] of services.entries()) {
    await payload.create({
      collection: "services",
      data: {
        title: s.title,
        description: s.description,
        icon: s.icon,
        mode: s.mode,
        includes: s.includes.map((text) => ({ text })),
        image: s.image && (await image(s.image)),
        order,
        ...published,
      },
      ...make,
    });
  }

  const propertyIds = new Map<string, number>();
  for (const p of properties) {
    const { id: _id, location, description, images, createdAt, ...rest } = p;
    void _id;
    const doc = await payload.create({
      collection: "properties",
      data: {
        ...rest,
        description: description.join("\n\n"),
        zone: zoneIds.get(location)!,
        images: await inOrder(images),
        createdAt,
        ...published,
      },
      ...make,
    });
    propertyIds.set(p.slug, doc.id);
  }

  for (const [order, g] of gallery.entries()) {
    await payload.create({
      collection: "gallery",
      data: { image: await image(g), category: g.category, shape: g.shape, order },
      overrideAccess: true,
    });
  }

  for (const [order, h] of heroSlides.entries()) {
    await payload.create({
      collection: "hero-slides",
      data: {
        title: h.title,
        image: await image(h.image),
        label: h.label,
        detail: h.detail,
        href: h.href,
        property: h.propertySlug ? propertyIds.get(h.propertySlug) : undefined,
        order,
      },
      overrideAccess: true,
    });
  }

  return {
    seeded: true,
    counts: {
      zonas: zones.length,
      servicios: services.length,
      propiedades: properties.length,
      galeria: gallery.length,
      diapositivas: heroSlides.length,
      imagenes: byUrl.size,
    },
  };
}
