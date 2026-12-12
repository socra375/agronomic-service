/**
 * Valores por defecto de la información del negocio. El sitio lee lo que el dueño guarda en el
 * panel (global «Información del negocio», ver `getBusiness`); esto solo cubre lo que esté vacío.
 * ⚠️ Lo marcado REEMPLAZAR es un marcador de posición.
 */
export const businessDefaults = {
  name: "Agronomic Service, S.A.",
  shortName: "Agronomic Service",
  tagline: "Diseño de jardines y bienes raíces",
  description:
    "Empresa dominicana de diseño de jardines y bienes raíces. Encuentra villas, casas y solares en República Dominicana y transforma tus exteriores con un jardín a medida.",
  // REEMPLAZAR: número en formato internacional sin "+" ni espacios (ej. 18095551234). Vacío: WhatsApp abre el selector de contacto.
  whatsapp: "",
  contact: {
    phone: "+1 (809) 000-0000", // REEMPLAZAR
    email: "info@agronomicservice.com.do", // REEMPLAZAR
    address: "Santo Domingo, República Dominicana", // REEMPLAZAR: zona del cliente no indicada
    hours: "Lunes a sábado · 8:00 a. m. – 6:00 p. m.", // REEMPLAZAR
    lat: 18.4861, // REEMPLAZAR
    lng: -69.9312, // REEMPLAZAR
  },
  social: [
    { name: "Instagram", href: "https://instagram.com/", icon: "instagram" }, // REEMPLAZAR
    { name: "Facebook", href: "https://facebook.com/", icon: "facebook" }, // REEMPLAZAR
  ] as const,
};

/** Solo lo estructural del sitio: lo editable vive en el panel. */
export const siteConfig = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://agronomicservice.com.do", // REEMPLAZAR
  locale: "es_DO",
  nav: [
    { label: "Servicios", href: "/#servicios" },
    { label: "Asesoría", href: "/#asesoria" },
    { label: "Propiedades", href: "/propiedades" },
    { label: "Galería", href: "/#galeria" },
    { label: "Quiénes somos", href: "/#nosotros" },
    { label: "Contacto", href: "/#contacto" },
  ],
  cta: { label: "Solicitar servicio", href: "/#solicitar" },
};
