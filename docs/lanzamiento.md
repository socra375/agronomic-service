# Guía del día del lanzamiento

Lista de pasos para publicar el sitio. Está pensada para seguirla **desde el teléfono**, de arriba abajo, marcando cada casilla. Donde un paso necesita computadora, se avisa.

> Convenciones: `tu-correo@dominio` y `tu-dominio.com` son marcadores: sustitúyelos por los reales. **Nunca pegues claves ni contraseñas en el chat, en correos ni en este archivo.** Las claves solo se escriben en los formularios de Vercel, Neon o GitHub.

Los nombres de los menús de Vercel, Neon y GitHub pueden cambiar un poco con el tiempo; si algo no coincide, busca el equivalente. Lo que sale de nuestro código (variables, rutas, textos del panel) está comprobado contra el repositorio.

**Antes de empezar, ten a mano:**

- [ ] Acceso a la cuenta de Vercel y a la de GitHub del proyecto.
- [ ] El correo que será el administrador (el mismo que irá en `ADMIN_EMAIL`).
- [ ] Un gestor de contraseñas abierto, para guardar lo que se genere.

---

## 1. Conectar la base de datos (Neon desde Vercel)

El sitio guarda todo en Postgres. En producción se usa Neon, conectado desde Vercel. Sin base de datos el despliegue falla, porque la app no arranca sin `DATABASE_URL`.

1. En Vercel, entra al proyecto y abre la pestaña **Storage**.
2. Elige **Create Database** y luego **Neon** (Postgres).
3. Región: **iad1 (Washington, D.C.)**. Plan: **Free**.
4. Cuando pregunte en qué entornos usarla, marca los tres: **Production**, **Preview** y **Development**.
5. Confirma y conecta la base al proyecto.

**Qué crea:** la variable de entorno `DATABASE_URL` en el proyecto (es la que lee `payload.config.ts`). Compruébalo en **Settings → Environment Variables**: debe aparecer `DATABASE_URL` en los tres entornos. Vercel no te muestra el valor completo: no hace falta copiarlo.

**Otras variables obligatorias** (el README las marca como obligatorias; sin ellas el despliegue falla con «Falta PAYLOAD_SECRET»):

- [ ] `PAYLOAD_SECRET`: una frase larga y aleatoria. En computadora: `openssl rand -hex 32`. Guárdala en el gestor de contraseñas.
- [ ] `ADMIN_EMAIL`: `tu-correo@dominio` (el único correo que podrá crear la primera cuenta; ver sección 2).
- [ ] `BLOB_READ_WRITE_TOKEN`: para las fotos. Sin este token las imágenes se guardan en disco local (`/media`), que **no sirve en Vercel**. Se crea en Storage → Blob del mismo proyecto.

**Comprobar que el despliegue pasa:**

1. Ve a **Deployments** y lanza un despliegue nuevo (los tres puntos del último → **Redeploy**), o haz un cambio en `main`.
2. El comando de compilación es `vercel-build`: aplica las migraciones (`payload migrate`) y después compila. La primera vez crea las tablas en la base vacía.
3. [ ] El despliegue termina en **Ready** (verde). Si falla, abre el registro (**Build Logs**) y mira la última línea roja.
4. [ ] Abre la dirección `*.vercel.app` que da Vercel: el inicio carga (con la base vacía se ve una sola imagen fija; es normal).

---

## 2. Crear la cuenta de administrador

Solo el correo que pusiste en `ADMIN_EMAIL` puede crear la primera cuenta. Con cualquier otro correo el panel responde «Solo el correo autorizado puede crear la primera cuenta». Hazlo cuanto antes: el registro es público hasta que existe un usuario.

1. [ ] Abre `https://tu-dominio.com/admin` (mientras no haya dominio propio, la dirección `*.vercel.app` + `/admin`).
2. [ ] Escribe `tu-correo@dominio` (idéntico a `ADMIN_EMAIL`), una contraseña larga y repítela.
3. [ ] Escribe tu nombre y pulsa **Crear**.
4. [ ] Guarda la contraseña en el gestor.

Detalles y capturas: [manual del panel, «Crear la primera cuenta»](manual-del-panel.md#crear-la-primera-cuenta). Para que entre otra persona: **Ajustes → Usuarios → Crear**.

> Importante: el panel solo acepta el inicio de sesión desde los dominios permitidos. Si entras desde un dominio propio sin haber definido `NEXT_PUBLIC_SITE_URL` (sección 4), dará error.

---

## 3. Borrar la demostración y cargar el contenido real

Si en el panel aparece el botón **Cargar datos de demostración** y lo pulsaste, hay que borrar todo lo de ejemplo antes de publicar. Así nadie ve casas que no existen. Si nunca lo pulsaste, empieza en el paso 3 de esta lista.

1. [ ] Borra cada sección con ejemplos: **Propiedades, Zonas, Servicios, Galería y Diapositivas**. Marca los elementos, elimínalos y **vacía la papelera** de cada una.
2. [ ] Borra las imágenes de ejemplo en **Archivos → Imágenes**.
3. [ ] Carga el contenido real: propiedades, zonas, servicios, galería, diapositivas.
4. [ ] Completa **Ajustes → Información del negocio** (teléfono, correo, dirección, horario, coordenadas, redes, WhatsApp) y sube el logo en **Ajustes → Configuración**.
5. [ ] Revisa **Ajustes → Textos de las páginas**.
6. [ ] Abre el sitio y recorre inicio y `/propiedades`: no debe quedar nada de ejemplo.

Paso a paso con capturas: [docs/manual-del-panel.md](manual-del-panel.md) (la sección [10. Datos de demostración](manual-del-panel.md#10-datos-de-demostración) explica cómo borrarlos; la sección [11](manual-del-panel.md#11-desde-el-teléfono) explica cómo usar el panel desde el teléfono).

---

## 4. Variables pendientes

Se agregan en Vercel → **Settings → Environment Variables**. Después de cambiar una variable hay que **redesplegar** (Deployments → Redeploy) para que se aplique.

### Correo de avisos de solicitudes (Resend)

Cada solicitud del formulario se guarda siempre en el panel (**Solicitudes**); el correo es solo un aviso.

| Variable | Qué poner |
| --- | --- |
| `RESEND_API_KEY` | La clave de API de Resend (`re_…`). Sin ella no se envía ningún correo. |
| `LEADS_NOTIFY_FROM` | Remitente, con el formato `Agronomic Service <notificaciones@tu-dominio.com>`. El dominio debe estar **verificado en Resend**. Si falta, el código usa `onboarding@resend.dev`. |
| `LEADS_NOTIFY_TO` | A quién avisar: `tu-correo@dominio` (se pueden poner varios separados por coma). Si falta, usa el correo de «Información del negocio». |

- [ ] Las tres variables creadas en Production.

### Dirección pública del sitio

- [ ] `NEXT_PUBLIC_SITE_URL` = `https://tu-dominio.com` (sin barra final). Se usa para el sitemap, `robots.txt`, los enlaces y las redes.

> **Aviso (CSRF):** el panel solo acepta sesiones desde `NEXT_PUBLIC_SITE_URL` y los dominios de Vercel. Si conectas un dominio propio y no defines esta variable con ese dominio, **el panel rechazará el inicio de sesión (error 403) desde él**. Defínela antes de probar el login en el dominio nuevo, y redespliega.

### WhatsApp

No es una variable de entorno: se escribe en el panel.

- [ ] **Ajustes → Información del negocio → WhatsApp**: número en formato internacional, **sin «+» ni espacios** (por ejemplo `18095551234`). Mientras esté vacío, el botón abre el selector de contacto de WhatsApp en lugar de un chat.

### Secretos del respaldo (GitHub)

El respaldo diario necesita dos secretos en GitHub: repositorio → **Settings → Secrets and variables → Actions → New repository secret**.

- [ ] `DATABASE_URL_BACKUP`: en Neon, crea un rol de solo lectura (**Roles → New role**, con `SELECT` sobre el esquema `public`) y copia su cadena de conexión.
- [ ] `BACKUP_PASSPHRASE`: frase larga y aleatoria (en computadora: `openssl rand -base64 32`). **Guárdala también en el gestor de contraseñas: sin ella los respaldos no se pueden recuperar.**

Si falta alguno, el flujo termina en verde pero con un aviso y no respalda nada. Detalles: [README, «Respaldo diario»](../README.md#respaldo-diario).

---

## 5. Dominio propio en Vercel

1. [ ] Vercel → proyecto → **Settings → Domains → Add**. Escribe `tu-dominio.com` (y, si quieres, `www.tu-dominio.com`).
2. [ ] Vercel muestra los registros DNS que faltan. Créalos en el proveedor donde está comprado el dominio (o cambia los nombres de servidor si Vercel lo indica).
3. [ ] Espera a que el dominio pase a **Valid Configuration** (puede tardar desde minutos hasta unas horas). El certificado HTTPS se crea solo.
4. [ ] Define `NEXT_PUBLIC_SITE_URL` con ese dominio (sección 4) y **redespliega**.
5. [ ] Abre `https://tu-dominio.com` y `https://tu-dominio.com/admin`: ambos cargan y el candado HTTPS aparece.

---

## 6. Vercel Pro: antes de lanzar

El plan **Hobby** de Vercel es solo para **uso personal y no comercial**. Un sitio de una empresa que busca clientes es uso comercial, así que antes de publicarlo con el dominio real hay que pasar el equipo a **Pro**.

- [ ] Vercel → **Settings → Billing** (o el menú del equipo) → cambiar a **Pro**.
- [ ] Confirma que el proyecto sigue en el equipo que ahora es Pro.

Hazlo **antes** del lanzamiento: no esperes a que Vercel lo exija.

---

## 7. Lista de comprobación final

Con el sitio ya en `https://tu-dominio.com`:

- [ ] **Formulario:** en el inicio, envía una solicitud de prueba. Debe mostrar el mensaje de éxito, aparecer en el panel en **Solicitudes** y (si configuraste Resend) llegar el correo de aviso a `LEADS_NOTIFY_TO`. Después bórrala del panel.
- [ ] **WhatsApp:** pulsa el botón flotante de WhatsApp en el teléfono. Debe abrir un chat con tu número y el mensaje «Hola, quiero información sobre sus servicios.».
- [ ] **Inicio de sesión:** entra a `https://tu-dominio.com/admin` con tu cuenta, cambia algo pequeño, guarda y comprueba que se ve en el sitio. Cierra sesión.
- [ ] **Respaldo a mano, una vez:** GitHub → **Actions → Respaldo → Run workflow**. Cuando termine, abre la ejecución:
  - No basta con que esté en verde: **busca que no tenga el aviso** «Faltan los secretos…».
  - Debe aparecer un artifact `respaldo-AAAA-MM-DD` con el archivo cifrado `respaldo-AAAA-MM-DD.dump.gpg` dentro.
- [ ] **Sitemap:** abre `https://tu-dominio.com/sitemap.xml`. Las direcciones deben empezar por tu dominio (no por `vercel.app`) y estar el inicio, `/propiedades` y las fichas publicadas.
- [ ] **Robots:** abre `https://tu-dominio.com/robots.txt`. Debe permitir `/`, bloquear `/api/` y `/admin`, y apuntar al sitemap.
- [ ] **Repositorio privado:** el repositorio hoy es público, por eso los respaldos van cifrados. Cuando todo lo anterior esté bien: GitHub → repo → **Settings → General → Danger Zone → Change visibility → Make private**. Después comprueba que el siguiente cambio en `main` sigue desplegándose en Vercel.

---

## 8. Plan de vuelta atrás

### Si el sitio nuevo falla (código)

1. Vercel → proyecto → **Deployments**.
2. Busca el último despliegue que funcionaba (el anterior marcado **Ready**).
3. Abre sus tres puntos y elige **Instant Rollback**. Confirma.
4. Comprueba que el sitio vuelve a cargar.

Esto cambia el **código**, no los datos: lo que se haya guardado en la base (propiedades, solicitudes) se conserva. Mientras el rollback esté activo, los despliegues nuevos no pasan a producción automáticamente; cuando esté corregido, despliega de nuevo.

### Si se dañan o se pierden los datos (base)

Se restaura un respaldo. Necesitas **computadora**, el artifact `respaldo-AAAA-MM-DD.dump.gpg` y la `BACKUP_PASSPHRASE`. Los comandos exactos están en el README: [Respaldo diario → Descifrar y restaurar](../README.md#respaldo-diario). Dos advertencias que el README también hace:

- La restauración se hace en una **base vacía** (o una base nueva), no sobre una con datos que quieras conservar.
- Las **imágenes no están en el respaldo**: viven en Vercel Blob. Restaurar la base no las recupera.

Si alguien con experiencia técnica puede ayudar, avísale antes de restaurar.
