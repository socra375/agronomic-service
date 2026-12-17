import type { Property, Service } from "./types";

const pesos = new Intl.NumberFormat("es-DO", { style: "currency", currency: "DOP", maximumFractionDigits: 0 });

export function formatPrice(property: Pick<Property, "price" | "operation">): string {
  const base = pesos.format(property.price);
  return property.operation === "alquiler" ? `${base} /mes` : base;
}

/** «Desde RD$1,500 por visita»; vacío si el servicio no tiene precio. */
export function formatServicePrice(s: Pick<Service, "priceFrom" | "priceNote">): string {
  if (s.priceFrom == null) return "";
  return ["Desde", pesos.format(s.priceFrom), s.priceNote].filter(Boolean).join(" ");
}

/** Etiqueta corta para selectores de precio: 150000 → "RD$150 mil". */
export function formatCompact(value: number): string {
  if (value >= 1_000_000) {
    return `RD$${(value / 1_000_000).toLocaleString("es-DO", { maximumFractionDigits: 1 })} M`;
  }
  if (value >= 1_000) return `RD$${Math.round(value / 1_000)} mil`;
  return `RD$${value}`;
}

export function formatArea(m2: number): string {
  return `${m2.toLocaleString("es-DO")} m²`;
}
