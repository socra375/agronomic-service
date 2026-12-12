import { siteConfig } from "./site-config";

// Con número vacío queda wa.me/?text=…, que abre el selector de contacto (intencional).
export function waLink(text: string) {
  return `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(text)}`;
}
