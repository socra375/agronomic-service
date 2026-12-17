import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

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
};

export default withPayload(nextConfig);
