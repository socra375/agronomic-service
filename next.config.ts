import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

// Next inyecta scripts en línea para hidratar y las páginas son estáticas (ISR), así que un
// nonce por petición obligaría a hacerlas dinámicas. Se usa 'unsafe-inline' en script/style
// y se restringe todo lo demás (orígenes, marcos, formularios, objetos, base).
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com https://*.public.blob.vercel-storage.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src https://www.openstreetmap.org",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Fotos de ejemplo. Se reemplazan por las del cliente (Supabase Storage en la fase 2).
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.supabase.co" },
      // Imágenes subidas desde el panel (Vercel Blob).
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  // Un 404 con la marca del sitio para cualquier URL, ya que no hay root layout común.
  experimental: { globalNotFound: true },
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // El panel y las APIs no deben indexarse.
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Sin CSP en el panel ni en su API: Payload necesita estilos y scripts en línea.
      { source: "/((?!admin(?:/|$)|api/cms(?:/|$)).*)", headers: [{ key: "Content-Security-Policy", value: csp }] },
    ];
  },
};

export default withPayload(nextConfig);
