# Agronomic Service, S.A. · Sitio web

Sitio web de una empresa dominicana de **diseño de jardines y bienes raíces**. Está hecho con Next.js 16 (App Router), Tailwind CSS 4 y TypeScript.

> El contenido (propiedades, zonas, servicios, galería, textos e información del negocio) se edita en el panel `/admin` y vive en Postgres con Payload CMS. El sitio público lo lee de la base de datos.

## Ejecutar en local

Requisitos: Node.js 22 y npm.

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

El sitio queda disponible en http://localhost:3000. Necesita un Postgres y las variables de entorno de abajo; después aplica las migraciones con `npx payload migrate`.

> **Guía del día del lanzamiento** (Neon, administrador, variables, dominio, comprobaciones y vuelta atrás): [docs/lanzamiento.md](docs/lanzamiento.md).

> **Manual para quien administra el sitio:** [docs/manual-del-panel.md](docs/manual-del-panel.md) (paso a paso, con capturas; se regeneran con `npx tsx scripts/capturas-manual.ts`).

## Cómo funciona el contenido

```
Panel (/admin)  →  base de datos Postgres  →  sitio público
```

- Todo lo que el dueño edita en el panel se guarda en la base y el sitio lo muestra sin redesplegar: cada cambio refresca la caché del sitio (`revalidatePath`). Las fichas de propiedades nuevas se generan al primer acceso.
- Solo se muestran los elementos **publicados**; los borradores solo los ve quien inició sesión.
- «Información del negocio» (teléfono, correo, dirección, horario, coordenadas, redes, nombre, WhatsApp) y «Textos de las páginas» tienen respaldo: un campo vacío usa el valor de `lib/site-config.ts` / `lib/content.ts`, que quedan como valores por defecto. En «Configuración» se sube el logo; sin logo se ve el logotipo tipográfico.
- Con la base vacía el sitio funciona: las secciones sin contenido se ocultan y el inicio muestra una sola imagen fija.
- Las solicitudes del formulario se guardan en «Solicitudes» (con una huella de la IP, nunca la IP) y se limitan a 5 cada 10 minutos por IP.

### Datos de demostración

Mientras llega el contenido real, en el inicio del panel aparece el botón **«Cargar datos de demostración»** (solo si no hay ninguna propiedad). Crea zonas, servicios, 10 propiedades publicadas, galería y diapositivas a partir de `lib/sample-data.ts`. Si no puede descargar las fotos de ejemplo, usa un degradado con los colores de la marca. También se puede llamar con sesión: `POST /api/cms/seed-demo`.

> **Antes del lanzamiento hay que borrar los datos de demostración** (propiedades, zonas, servicios, galería, diapositivas e imágenes) y cargar los reales.

### Variables de entorno

| Variable | Para qué |
| --- | --- |
| `DATABASE_URL` | Conexión a Postgres (obligatoria: sin ella la app no arranca) |
| `PAYLOAD_SECRET` | Secreto de Payload y sal de la huella de IP (obligatoria) |
| `ADMIN_EMAIL` | Único correo que puede crear la primera cuenta del panel |
| `BLOB_READ_WRITE_TOKEN` | Imágenes en Vercel Blob; sin él se guardan en `/media` (solo local) |
| `NEXT_PUBLIC_SITE_URL` | URL pública del sitio |
| `RESEND_API_KEY`, `LEADS_NOTIFY_TO`, `LEADS_NOTIFY_FROM` | Aviso por correo de cada solicitud (opcional) |

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` y `npm start` | Compilación y servidor de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Comprobación de tipos de TypeScript |
| `npm run test:e2e` | Pruebas de punta a punta (Playwright); necesita `npm run build` antes |
| `npm test` | Pruebas (vitest): filtros, mapeo de datos, validación del formulario, WhatsApp y API de solicitudes |

## Revisión automática (CI)

`.github/workflows/ci.yml` corre en cada PR y en cada push a `main`. Ejecuta `npm ci`, lint, tipos, pruebas y build con Node 22; después, el trabajo `e2e` corre las pruebas de punta a punta. Un PR está **en verde** cuando pasan este flujo y el despliegue de Vercel.

## Seguridad y respaldos

**Cabeceras** (`next.config.ts`, todas las rutas): `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy` (sin cámara, micrófono ni geolocalización) y `Strict-Transport-Security` (solo actúa por HTTPS).

**CSP** (solo el sitio público; `/admin` y `/api/cms` quedan fuera porque el panel necesita scripts y estilos en línea): está activa, no en modo «solo informe». Permite únicamente el propio sitio, las imágenes de Unsplash y Vercel Blob, y el mapa de OpenStreetMap en un marco. Usa `'unsafe-inline'` para scripts y estilos porque Next inyecta scripts en línea y las páginas son estáticas; un nonce por petición las volvería dinámicas. La prueba de punta a punta «política de seguridad» falla si el navegador registra una infracción.

**CSRF y CORS del panel** (`payload.config.ts`): la sesión solo se acepta desde `NEXT_PUBLIC_SITE_URL`, los dominios de Vercel (`VERCEL_URL`, `VERCEL_BRANCH_URL`, `VERCEL_PROJECT_PRODUCTION_URL`) y, fuera de Vercel, `localhost:3000` y `3200`. Una petición con cookie y otro `Origin` se trata como no autenticada (403). Si no hay ningún origen configurado, Payload no aplica la comprobación. **Al conectar un dominio propio hay que definir `NEXT_PUBLIC_SITE_URL` en Vercel con ese dominio, o el panel rechazará el inicio de sesión desde ese dominio.**

### Respaldo diario

`.github/workflows/backup.yml` corre cada día a las 06:17 UTC (y a mano desde Actions → Respaldo → Run workflow). Hace `pg_dump --format=custom --no-owner --schema=public` con el cliente de Postgres 18, lo valida con `pg_restore --list`, lo **cifra con GPG (AES256)** y guarda solo el archivo cifrado `respaldo-AAAA-MM-DD.dump.gpg`, dentro del artifact `respaldo-AAAA-MM-DD`, durante 30 días. El repositorio es público y los artifacts los puede bajar cualquiera: por eso nunca se sube un volcado sin cifrar.

Se necesitan **dos secretos** (GitHub: Settings → Secrets and variables → Actions → New repository secret):

1. `DATABASE_URL_BACKUP`: en Neon, crea un rol de solo lectura (Roles → New role, con `SELECT` sobre el esquema `public`) y copia su cadena de conexión.
2. `BACKUP_PASSPHRASE`: una frase larga y aleatoria (`openssl rand -base64 32`). Guárdala además en un gestor de contraseñas.

Si falta cualquiera, el flujo termina en verde con un aviso y no vuelca nada.

> **Sin `BACKUP_PASSPHRASE` el respaldo no se puede recuperar.** Si se pierde la frase, los archivos cifrados son inservibles.

**Descifrar y restaurar** (en una base vacía; descarga el artifact y descomprímelo):

```bash
gpg --decrypt --output respaldo.dump respaldo-AAAA-MM-DD.dump.gpg   # pide la frase
pg_restore --no-owner --clean --if-exists --dbname "$DATABASE_URL" respaldo.dump
```

Las imágenes no están en la base: viven en Vercel Blob y no entran en este respaldo.

## Pruebas de punta a punta

Están en `e2e/` (Playwright, Chromium): sitio público, accesibilidad (axe-core, WCAG 2.1 A/AA: falla con violaciones graves o críticas), panel (crear, publicar, cambiar precio y mandar a la papelera), acceso sin sesión y móvil.

```bash
npx playwright install chromium   # una sola vez
npm run build
npm run test:e2e
```

**Protección:** `playwright.config.ts` y `scripts/capturas-manual.ts` se niegan a correr (antes de migrar) si `DATABASE_URL` no apunta a localhost, 127.0.0.1 o ::1; para saltarla a propósito, define `E2E_PERMITIR_BASE_REMOTA=1`. Necesitan Postgres y las variables `DATABASE_URL`, `PAYLOAD_SECRET` y `ADMIN_EMAIL`. Arrancan el sitio en el puerto 3200 con `npm start` **sobre una base recién migrada: borran los datos de la base a la que apunte `DATABASE_URL`**, así que usa una de pruebas. La preparación (`e2e/global-setup.ts`) crea el primer usuario y carga los datos de demostración con `SEED_OFFLINE=1` (fotos de degradado, sin descargar nada). Si Chromium ya está instalado en otra ruta, exporta `PW_CHROMIUM_PATH`. En CI corre el trabajo `e2e` y, si falla, sube el reporte HTML como artifact.

## Estructura

```
app/
  layout.tsx                  Fuentes, metadatos, JSON-LD de la empresa, header y footer
  page.tsx                    Portada: Hero · Servicios · Asesoría (WhatsApp) · Catálogo · Zonas · Galería · Quiénes somos · CTA · Solicitar/Contacto
  propiedades/page.tsx        Catálogo completo: barra lateral de filtros, cajón en móvil y estado en la URL
  propiedades/[slug]/page.tsx Ficha: fotos con lightbox, datos, características, mapa, formulario y similares
  api/solicitudes/route.ts    POST del formulario: valida con zod, filtra bots con honeypot y avisa por correo con Resend
  sitemap.ts · robots.ts · opengraph-image.tsx · not-found.tsx
components/
  layout/      Header, Footer, MapEmbed (OpenStreetMap, sin API key)
  sections/    Hero, Services, ConsultSection, ExploreByZone, Gallery, About, CtaBand, RequestSection, RequestForm
  properties/  PropertyCard, PropertyCatalog (variantes compacta y completa), FilterControls, PropertyGallery
  ui/          Button, SectionHeading, Logo, Lightbox, SmartImage, SocialIcon
lib/
  site-config.ts   Valores por defecto de la información del negocio y lo estructural (url, menú)
  sample-data.ts   Datos de ejemplo: solo para el sembrado de demostración y las pruebas
  seed.ts          seedDemo: carga los datos de demostración
  data/index.ts    Lectura de la base con la Local API de Payload
  data/map.ts      Funciones puras documento → tipos del sitio (probadas)
  filters.ts       Búsqueda, filtros, orden y sincronización con la URL (funciones puras y probadas)
  lead-schema.ts   Validación del formulario, compartida entre cliente y servidor
  seo.ts · format.ts · normalize.ts · types.ts
tests/  filters, map, lead-schema, whatsapp y solicitudes (.test.ts)
```

## Diseño

Se toma de la presentación del proyecto («Plan de proyecto web»):

| Token | Color | Uso |
| --- | --- | --- |
| `bosque` | `#1F3A2B` | Color principal, títulos, footer |
| `salvia` | `#5E8C61` | Acentos e íconos (no se usa como texto sobre fondo claro) |
| `dorado` | `#B8935A` | Botones de acción, con texto `noche` `#13261B` (contraste 5.6:1) |
| `dorado-oscuro` | `#7A5C2E` | Etiquetas en versalitas sobre fondos claros |
| `arena` | `#ECE6D4` | Fondos de sección |
| `marfil` | `#F6F3EA` | Fondo general |

- **Tipografía:** Cormorant Garamond para títulos y Nunito Sans para texto, autoalojadas con `@fontsource` (no dependen de Google Fonts).
- **Referencias:** sitios de resort como Playa Dorada y Bahía Príncipe. Se nota en el hero a sangre con buscador flotante, las tarjetas «Explora por zona», los bloques editoriales y la navegación mínima.

## Hero y movimiento

- **Hero con fotos que se alternan** (`components/sections/HeroSlideshow.tsx`, datos en `heroSlides` de `lib/sample-data.ts`):
  - Fotos de jardines y propiedades que cambian cada 6,5 s con un fundido y un acercamiento suave.
  - El título entra letra por letra en cada cambio.
  - Controles: barra de progreso por foto, anterior y siguiente, y pausa. Se detiene si la pestaña no está visible.
  - Con «reducir movimiento» no avanza solo ni anima letras.
  - El h1 («Jardinería y bienes raíces en República Dominicana») no cambia con las fotos, así el SEO no depende de ellas.
- **Resto del sitio:** sigue la guía *taste-skill*.
  - Sin apariciones al hacer scroll ni parallax.
  - Solo reacciones al pasar el cursor: las tarjetas suben 2 px y las fotos se acercan un 3 %.
  - Títulos y botones en lenguaje llano, que nombran el servicio o el lugar.

## Catálogo: buscador y filtros

- La búsqueda de texto no distingue acentos ni mayúsculas («samana» encuentra «Samaná») y revisa título, zona, dirección, tipo y características.
- Filtros: operación (venta o alquiler), ubicación, tipo, precio mínimo y máximo, habitaciones y características. Se ordena por fecha, precio o superficie.
- En `/propiedades` el estado vive en la URL, así que los resultados se pueden compartir: `?q=&loc=&tipo=&op=&min=&max=&hab=&car=piscina,jardin&orden=`.
- El buscador del hero es un formulario GET normal: funciona aunque JavaScript no haya cargado.

## Servicios

Son los servicios de la tarjeta del cliente, divididos según si se muestran con fotos o no (`mode` en `lib/types.ts`):

| Servicio | Modo | Dónde aparece |
| --- | --- | --- |
| Jardinería | `portafolio` | Tarjeta con foto en «Servicios» y fotos en la galería («Jardines») |
| Diseños Ornamentales | `portafolio` | Tarjeta con foto en «Servicios» y fotos en la galería («Jardines») |
| Mantenimiento | `consulta` | Sección «Asesoría por WhatsApp» (`#asesoria`) |
| Supervisión | `consulta` | Enlace a WhatsApp |
| Asesoría Técnica | `consulta` | Enlace a WhatsApp |

La galería tiene solo dos categorías con imágenes: **jardines** y **propiedades**. En la fase 2 el administrador subirá las fotos a una de las dos. Las descripciones de los servicios son propuestas y hay que validarlas con el cliente.

**WhatsApp:** el botón flotante y las consultas de servicios abren `wa.me` con un mensaje listo. El número se escribe en el panel («Información del negocio»); mientras esté vacío WhatsApp abre el selector de contacto.

## Formulario de solicitud

`POST /api/solicitudes` valida los datos e ignora las solicitudes de bots (campo honeypot y envíos en menos de 3 s) y rechaza cuerpos de más de 10 000 caracteres (413). Después guarda la solicitud en la colección `leads` (429 si la misma IP hizo 5 en los últimos 10 minutos; 500 si no se pudo guardar).

- **Con** `RESEND_API_KEY`: envía un correo a `LEADS_NOTIFY_TO`. El dominio remitente de `LEADS_NOTIFY_FROM` debe estar verificado en Resend.
- **Sin** `RESEND_API_KEY`: registra en la consola solo el servicio y el origen; los logs no guardan datos personales.

Las solicitudes quedan guardadas aunque no haya Resend; el correo es solo un aviso.

## Desplegar en Vercel

1. Importa el repositorio en Vercel; detecta Next.js automáticamente.
2. Configura las variables de entorno de la tabla de arriba. `vercel-build` aplica las migraciones antes de compilar.
3. Despliega. Las páginas se generan desde la base y se refrescan al editar en el panel.

## Antes de publicar

- [ ] Borrar los datos de demostración y cargar propiedades, zonas, servicios y fotos reales desde el panel.
- [ ] Completar «Información del negocio» (teléfono, correo, dirección, horario, coordenadas, redes, WhatsApp) y subir el logo en «Configuración».
- [ ] Revisar los textos en «Textos de las páginas».
