# Manual del panel de Agronomic Service

Este manual te enseña a manejar el panel donde se cambia todo lo que se ve en el sitio web: propiedades, servicios, fotos, teléfono, textos y solicitudes. No necesitas saber de computación. Cada cambio que guardas se ve en el sitio en unos segundos, sin pedirle nada a nadie.

**Contenido**

1. [Entrar al panel](#1-entrar-al-panel)
2. [El inicio del panel](#2-el-inicio-del-panel)
3. [Propiedades](#3-propiedades)
4. [Servicios](#4-servicios)
5. [Galería](#5-galería)
6. [Diapositivas del inicio y zonas](#6-diapositivas-del-inicio-y-zonas)
7. [Textos, información del negocio y logo](#7-textos-información-del-negocio-y-logo)
8. [Solicitudes](#8-solicitudes)
9. [Fotos: formatos, tamaño y consejos](#9-fotos-formatos-tamaño-y-consejos)
10. [Datos de demostración](#10-datos-de-demostración)
11. [Desde el teléfono](#11-desde-el-teléfono)

---

## 1. Entrar al panel

### Crear la primera cuenta

Solo se hace una vez, al estrenar el panel. **Solo funciona con el correo autorizado** que dejó configurado el administrador técnico; con cualquier otro correo el panel lo rechaza.

1. Abre la dirección del sitio y añade `/admin` al final (por ejemplo `https://tusitio.com/admin`).
2. Escribe el correo autorizado, una contraseña (guárdala bien) y repítela.
3. Escribe tu nombre y pulsa **Crear**.

![Pantalla para crear la primera cuenta](img/01-primera-cuenta.png)

Después de esto, la pantalla de «crear cuenta» ya no vuelve a aparecer. Para que entre otra persona, créala en **Configuración → Usuarios** (botón **Crear**).

### Entrar cada día

1. Ve a `/admin`.
2. Escribe tu correo y tu contraseña.
3. Pulsa **Iniciar sesión**.

![Pantalla de entrada](img/04-entrar.png)

### Cerrar sesión

1. Abre el menú (las tres rayitas arriba a la izquierda).
2. Pulsa el icono de salida, abajo del todo.

Hazlo siempre que uses una computadora o un teléfono que no es tuyo.

### Si olvidas la contraseña

1. En la pantalla de entrada pulsa **¿Olvidaste tu contraseña?**
2. Escribe tu correo y envía el formulario.

![Pantalla para recuperar la contraseña](img/05-olvide-contrasena.png)

**Hoy el panel no tiene servicio de correo conectado, así que este formulario no envía ningún correo.** Si olvidas la contraseña, escribe al administrador técnico y pídele que la restablezca. (Si algún día se conecta un servicio de correo, el enlace llegará a tu bandeja.)

---

## 2. El inicio del panel

Al entrar ves un resumen de tu sitio.

![Inicio del panel](img/03-inicio.png)

**Los cinco números de arriba** (cada uno es un botón que lleva a la lista):

| Número | Qué significa |
| --- | --- |
| Propiedades publicadas | Las que están publicadas. Incluye las marcadas **Vendida** o **Alquilada**, que el catálogo y la portada ya no muestran (la propiedad sigue abierta si alguien tiene su enlace) |
| Propiedades en borrador | Las que empezaste pero aún no publicas; el público no las ve |
| Servicios activos | Los servicios publicados |
| Fotos en galería | Cuántas fotos tiene la galería |
| Solicitudes nuevas | Personas que escribieron y todavía no has atendido |

**Accesos rápidos:** botones para lo que más se hace: nueva propiedad, subir fotos a la galería, ver solicitudes nuevas, editar la información del negocio y ver el sitio (se abre en otra pestaña).

**Últimos cambios** y **Últimas solicitudes:** lo más reciente, para retomar rápido donde lo dejaste.

**El menú de la izquierda** tiene estas secciones: **Inicio**, **Editor de página**, **Propiedades**, **Servicios**, **Galería** (con **Diapositivas del inicio** debajo), **Zonas**, **Solicitudes** (con un número cuando hay nuevas), **Archivos** y **Configuración** (con **Información del negocio**, **Logo y ajustes** y **Usuarios**). Abajo del todo están **Ver el sitio** y salir. En pantallas pequeñas el menú se abre con las tres rayitas de arriba a la izquierda.

---

## 3. Propiedades

### Ver la lista

En el menú, entra a **Propiedades**. Puedes buscar por título y ordenar con las flechitas de cada columna.

La lista se puede ver como **Tarjetas** (con la foto, el título y si está en **Borrador** o **Publicado**) o como **Tabla**. Elige con los botones **Tarjetas / Tabla** de arriba; el panel recuerda tu elección. Las tarjetas respetan la búsqueda, los filtros y las páginas. Las acciones sobre varias filas a la vez (seleccionar y borrar) están en la vista **Tabla**. Lo mismo vale para Servicios, Galería, Diapositivas del inicio y Zonas.

![Propiedades en tarjetas](img/33-propiedades-tarjetas.png)

![Lista de propiedades](img/10-propiedades-lista.png)

### Crear una propiedad

1. Pulsa **Crear** (o **Nueva propiedad** en el inicio).
2. Escribe el **Título** y el **Precio** (ver más abajo).
3. Rellena el resto de los datos.
4. Sube las fotos.
5. Pulsa **Publicar cambios**.

![Crear una propiedad](img/11-propiedad-nueva.png)

**Campos que debes llenar** (los marcados con asterisco son obligatorios): título, dirección web, precio, zona y al menos una foto.

![Datos de una propiedad](img/12-propiedad-editar.png)

- **Dirección web (slug):** déjala vacía y se crea sola a partir del título.
- **Resumen** y **Descripción:** para separar párrafos deja una línea en blanco.
- **Precio:** siempre en pesos dominicanos (**RD$**), solo números y sin puntos ni comas. Escribe `7500000` para RD$ 7,500,000.
  - Si la **Operación** es **Venta**, es el precio total.
  - Si es **Alquiler**, es el precio **por mes**.
- **Zona:** elige de la lista. Si la zona no existe, créala antes en **Zonas** (ver [sección 6](#6-diapositivas-del-inicio-y-zonas)).
- **Tipo, habitaciones, baños, metros, parqueos y características** (piscina, jardín, etc.): ayudan a que la gente filtre y encuentre la propiedad.

![Operación, tipo, zona y datos](img/12b-propiedad-detalles.png)

### Subir y ordenar las fotos

1. En el campo **Imágenes** pulsa **Crear** para subir una foto nueva (o **Elegir de los existentes** para usar una que ya subiste). También puedes arrastrar el archivo encima.
2. Elige el archivo y escribe el **Texto alternativo**: una frase corta que diga qué se ve (por ejemplo «Sala con ventanales y jardín»). Ayuda a las personas que usan lector de pantalla y a Google.
3. Pulsa **Guardar** en la ventana que se abre.

![Campo de imágenes](img/13-propiedad-fotos.png)

![Ventana para subir una foto](img/15-subir-foto.png)

**La primera foto es la portada.** Para cambiar el orden, arrastra cada foto por el asa de la izquierda (los puntitos) y suéltala donde quieras. Mínimo hace falta una foto. Mira los [consejos de fotos](#9-fotos-formatos-tamaño-y-consejos).

### Disponibilidad: qué ve el público

A la derecha de la propiedad está **Disponibilidad**.

![Disponibilidad](img/14-propiedad-disponibilidad.png)

| Opción | Qué ve el público |
| --- | --- |
| **Disponible** | Se ve normal en el catálogo y la portada |
| **Reservada** | Sigue visible, con una etiqueta «Reservada» |
| **Vendida** | Desaparece del catálogo y de la portada |
| **Alquilada** | Desaparece del catálogo y de la portada |

Marca la casilla **Destacada** si quieres una etiqueta «Destacada» en la tarjeta.

### Borrador, vista previa, publicar y despublicar

- **Borrador.** Mientras escribes, el panel guarda tu trabajo solo, como **borrador**. Un borrador **no se ve en el sitio**. Arriba verás «Estado: Borrador».
- **Vista previa.** El botón con el icono de flecha, a la izquierda de **Publicar cambios**, abre la propiedad en el sitio tal como quedaría, aunque aún sea borrador. Solo la ves tú.
- **Publicar.** Pulsa **Publicar cambios**. Aparece el aviso «Se actualizó con éxito» y el sitio se actualiza en unos segundos.
- **Despublicar.** Pulsa los tres puntos (⋮) junto a **Publicar cambios** y elige **Despublicar**. La propiedad deja de verse, pero no se pierde: sigue en el panel.

![Después de publicar](img/16-propiedad-publicar.png)

![Menú de los tres puntos](img/17-propiedad-menu.png)

### Papelera y restaurar

1. Abre la propiedad, pulsa los tres puntos (⋮) y elige **Eliminar**.
2. Confirma con **Confirmar**. La propiedad **no se borra para siempre**: pasa a la **Papelera** y deja de verse en el sitio.

![Confirmar el envío a la papelera](img/19a-eliminar-confirmar.png)

3. Para recuperarla, entra a **Propiedades** y pulsa **Papelera** (arriba a la derecha). Marca la propiedad y pulsa **Restaurar**.
4. Solo si vacías la papelera (**Vaciar la papelera de Propiedades**) se elimina para siempre.

![Papelera de propiedades](img/19-propiedades-papelera.png)

### Historial de versiones

Cada vez que publicas se guarda una versión. Si te equivocas, puedes volver atrás.

1. Dentro de la propiedad pulsa **Versiones** (arriba a la derecha).
2. Abre la fecha de la versión que quieres ver.
3. Pulsa **Restaurar** para volver a ella.

![Historial de versiones](img/18-propiedad-versiones.png)

---

## 4. Servicios

Son los servicios que ofreces. Entra a **Servicios** en el menú.

![Lista de servicios](img/20-servicios-lista.png)

**Editar el texto y el precio «Desde»**

1. Abre el servicio.
2. Cambia el **Título** y la **Descripción**.
3. En **Precio desde** escribe el precio en pesos dominicanos (RD$). Si no quieres mostrar precio, déjalo vacío. En **Nota del precio** puedes aclarar, por ejemplo «por visita» o «por m²».
4. **Orden:** el número más bajo aparece primero.
5. Pulsa **Publicar cambios**.

![Editar un servicio](img/21-servicio-editar.png)

**Ocultar un servicio:** ábrelo, pulsa los tres puntos (⋮) junto a **Publicar cambios** y elige **Despublicar**. El servicio deja de verse en el sitio y lo puedes volver a publicar cuando quieras.

La **Modalidad** decide cómo se muestra: **Portafolio** (con foto y botón de solicitud) o **Consulta** (se atiende por WhatsApp).

---

## 5. Galería

Son las fotos de trabajos realizados. Entra a **Galería** en el menú.

![Lista de la galería](img/22-galeria-lista.png)

**Subir una foto**

1. Pulsa **Crear** (o **Subir fotos a la galería** en el inicio).
2. En **Imagen**, sube la foto (con su texto alternativo) o elige una ya subida.
3. Elige la **Categoría**: **Jardines** o **Propiedades**. Define en qué pestaña de la galería aparece.
4. Pulsa **Guardar**.

**Destacar en la portada:** marca **Destacar en la portada**. Si marcas alguna, la portada muestra **solo las destacadas**; si no marcas ninguna, muestra todas.

**Ordenar:** en **Orden** escribe un número. **El número más bajo aparece primero.** (0 va antes que 5.)

![Editar una foto de la galería](img/23-galeria-editar.png)

---

## 6. Diapositivas del inicio y zonas

### Diapositivas del inicio

Son las fotos grandes que cambian solas al principio del sitio. Entra a **Diapositivas del inicio**.

1. Abre una diapositiva o pulsa **Crear**.
2. Escribe el **Título** (una frase grande: qué es y dónde), elige la **Imagen** y una **Categoría corta** (por ejemplo «Jardinería»).
3. En **Enlace** escribe a dónde lleva: `/propiedades` para una página del sitio, o una dirección que empiece por `https://`. Si eliges una **Propiedad**, la diapositiva lleva a esa propiedad.
4. **Orden:** el número más bajo sale primero.

![Diapositivas del inicio](img/24-diapositivas.png)

### Zonas

Son los lugares donde tienes propiedades. Cada propiedad pertenece a una zona. Entra a **Zonas**; ahí puedes crear una nueva, con su provincia, una frase corta y una foto.

![Zonas](img/25-zonas.png)

---

## 7. Textos, información del negocio y logo

### Editor de página

En el menú, **Editor de página** muestra cada parte del sitio (Inicio, Servicios, Asesoría, Catálogo, Zonas, Galería, Quiénes somos, Llamada a la acción y Solicitud de servicio) como una tarjeta con el texto que tiene ahora. Pulsa **Editar** en la tarjeta que quieras y se abre el formulario justo en esa sección. Más abajo hay accesos a **Diapositivas del inicio**, **Información del negocio** y **Logo y ajustes**, y arriba el botón **Ver en el sitio** (se abre en otra pestaña).

![Editor de página](img/32-editor-pagina.png)

**Importante:** estas secciones **no tienen borrador**. Lo que guardas se publica en el sitio de inmediato. Por eso el panel muestra un aviso amarillo arriba y, al pulsar **Guardar** sobre algo que ya existe, te pregunta «¿Guardar y publicar ahora?». Lo mismo ocurre en Galería, Diapositivas del inicio, Zonas, Información del negocio y Logo y ajustes. Si te equivocas, abre **Versiones** y vuelve a una anterior.

Los tres formularios están en el menú: **Editor de página** (textos), y **Configuración** (negocio y logo). Cada uno guarda un historial de versiones.

### Textos de las páginas

Los títulos y párrafos de cada parte del sitio (inicio, servicios, catálogo, zonas, galería, «Quiénes somos», etc.). Abre la sección que quieras, cambia el texto y guarda. Si dejas un campo vacío, el sitio usa el texto original.

![Textos de las páginas](img/26-textos.png)

### Información del negocio

Aquí se cambian los datos que salen en todo el sitio: **teléfono**, **correo**, **dirección**, **horario**, **WhatsApp**, descripción y **redes sociales**.

- **WhatsApp:** número en formato internacional, sin «+» ni espacios (por ejemplo `18095551234`). El botón de WhatsApp del sitio usa este número.
- **Redes sociales:** pulsa para añadir una; escribe el nombre, el enlace (debe empezar por `https://`) y elige el icono.

![Información del negocio](img/27-negocio.png)

### Logo

Entra a **Configuración**. En **Logo** sube la imagen de tu logo y guarda. Mientras no haya logo, el sitio muestra el nombre escrito en letras.

![Configuración y logo](img/28-logo.png)

---

## 8. Solicitudes

Cuando alguien llena el formulario del sitio, su mensaje llega a **Solicitudes**. Entra desde el menú (el número naranja indica cuántas son nuevas) o con **Ver todas las solicitudes nuevas** en el inicio.

En la lista, el **estado** tiene un color: **Nueva** (amarillo), **Atendida** (verde) y **Descartada** (gris), con cuánto hace que llegó («hace 2 horas»). Junto al teléfono hay dos botones: **Llamar** (abre el teléfono) y **WhatsApp** (abre una conversación en otra pestaña).

![Lista de solicitudes](img/29-solicitudes-lista.png)

1. Abre la solicitud para ver el nombre, el teléfono, el correo, el servicio y el mensaje. Estos datos **no se pueden cambiar**.
2. Contacta a la persona con los botones **Llamar** o **WhatsApp** de arriba, o por el correo.
3. Baja hasta **Estado** y elige:
   - **Nueva:** todavía no la has atendido.
   - **Atendida:** ya respondiste.
   - **Descartada:** no necesita respuesta (por ejemplo, un mensaje de prueba).
4. Pulsa **Guardar**.

![Una solicitud y su estado](img/30-solicitud-estado.png)

El número de «Solicitudes nuevas» del inicio baja cuando cambias el estado.

---

## 9. Fotos: formatos, tamaño y consejos

- **Formatos permitidos:** JPG, PNG, WebP o AVIF.
- **Tamaño máximo:** 8 MB por foto. Si pasa de ahí, el panel avisa «La imagen supera 8 MB»; reduce la foto e inténtalo otra vez.
- **Todas las fotos subidas** quedan en **Archivos** y se pueden volver a elegir desde propiedades, servicios y galería.

![Archivos subidos](img/31-imagenes.png)

**Consejos para que se vean bien:**

- Usa fotos **horizontales** (más anchas que altas): el sitio las muestra mejor.
- Fotografía con **buena luz**, de día y con la cámara a la altura de los ojos.
- Que la foto esté **enfocada** y sin cosas innecesarias (cables, carros, ropa tendida).
- La primera foto de cada propiedad es la portada: elige la más atractiva.
- Escribe siempre el **texto alternativo**.

---

## 10. Datos de demostración

Son propiedades, zonas, servicios, fotos de galería y diapositivas **de ejemplo**, con fotos de relleno. Sirven para ver el sitio completo mientras llega el contenido real.

- Aparecen solo si pulsas **Cargar datos de demostración** en el inicio (el botón solo se muestra cuando aún no hay ninguna propiedad).

![Inicio vacío con el botón de demostración](img/02-inicio-vacio.png)

> **Antes del lanzamiento hay que borrarlos todos:** las propiedades, zonas, servicios, fotos de galería, diapositivas y las imágenes de ejemplo. Después se cargan los datos reales. Así nadie ve casas que no existen.

Para borrarlos: entra a cada sección, marca los elementos de ejemplo y elimínalos; luego vacía la papelera de cada una.

---

## 11. Desde el teléfono

El panel funciona igual en el teléfono. Entra a `/admin` desde el navegador. Los botones y formularios se acomodan en una sola columna.

| Inicio | Menú | Editar una propiedad |
| --- | --- | --- |
| ![Inicio en el teléfono](img/movil-1-inicio.png) | ![Menú en el teléfono](img/movil-2-menu.png) | ![Propiedad en el teléfono](img/movil-3-propiedad.png) |

- El menú se abre con las tres rayitas de arriba a la izquierda.
- Para subir una foto, pulsa **Crear** en el campo de imágenes: el teléfono te deja tomar una foto nueva o elegir una de la galería.
- Para ordenar fotos o escribir con calma, a veces es más cómodo usar una computadora.

---

*Las capturas se generan con `npx tsx scripts/capturas-manual.ts` (ver las instrucciones al inicio del script).*
