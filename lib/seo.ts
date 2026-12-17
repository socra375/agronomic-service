import { propertyTypeLabels } from "./filters";
import { siteConfig } from "./site-config";
import type { Business, Property } from "./types";

export function absoluteUrl(path = "/") {
  return new URL(path, siteConfig.url).toString();
}

export function localBusinessJsonLd(business: Business) {
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "RealEstateAgent"],
    name: business.name,
    description: business.description,
    url: siteConfig.url,
    telephone: business.phone,
    email: business.email,
    areaServed: { "@type": "Country", name: "República Dominicana" },
    address: { "@type": "PostalAddress", addressLocality: business.address, addressCountry: "DO" },
    geo: { "@type": "GeoCoordinates", latitude: business.lat, longitude: business.lng },
    sameAs: business.social.map((s) => s.href),
    knowsAbout: ["Diseño de jardines", "Paisajismo", "Bienes raíces"],
  };
}

export function propertyJsonLd(p: Property, businessName: string) {
  return {
    "@context": "https://schema.org",
    "@type": p.type === "apartamento" ? "Apartment" : p.type === "solar" || p.type === "finca" ? "Place" : "House",
    name: `${p.title} · ${propertyTypeLabels[p.type]} en ${p.location}`,
    description: p.summary,
    url: absoluteUrl(`/propiedades/${p.slug}`),
    image: p.images.map((i) => i.src),
    ...(p.bedrooms ? { numberOfRooms: p.bedrooms } : {}),
    floorSize: { "@type": "QuantitativeValue", value: p.areaM2, unitCode: "MTK" },
    address: { "@type": "PostalAddress", streetAddress: p.address, addressLocality: p.location, addressCountry: "DO" },
    geo: { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng },
    offers: {
      "@type": "Offer",
      price: p.price,
      priceCurrency: "DOP",
      availability: p.availability === "disponible" ? "https://schema.org/InStock" : p.availability === "reservada" ? "https://schema.org/LimitedAvailability" : "https://schema.org/SoldOut",
      businessFunction: p.operation === "venta" ? "http://purl.org/goodrelations/v1#Sell" : "http://purl.org/goodrelations/v1#LeaseOut",
      seller: { "@type": "Organization", name: businessName },
    },
  };
}

/** Serializa JSON-LD de forma segura para incrustarlo en <script>. */
export function jsonLdScript(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
