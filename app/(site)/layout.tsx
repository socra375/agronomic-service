import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/nunito-sans/latin-400.css";
import "@fontsource/nunito-sans/latin-600.css";
import "@fontsource/nunito-sans/latin-700.css";
import "./globals.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PreviewBar } from "@/components/layout/PreviewBar";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { getBusiness, getSettings } from "@/lib/data";
import { jsonLdScript, localBusinessJsonLd } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export async function generateMetadata(): Promise<Metadata> {
  const business = await getBusiness();
  return {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${business.name} · ${business.tagline}`,
    template: `%s · ${business.shortName}`,
  },
  description: business.description,
  keywords: [
    "diseño de jardines",
    "paisajismo República Dominicana",
    "bienes raíces",
    "villas en venta",
    "casas en venta",
    "Punta Cana",
    "Santo Domingo",
    "Playa Dorada",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: business.name,
    title: `${business.name} · ${business.tagline}`,
    description: business.description,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#1F3A2B",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [business, { logo }] = await Promise.all([getBusiness(), getSettings()]);
  return (
    <html lang="es-DO" suppressHydrationWarning>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(localBusinessJsonLd(business))} />
      </head>
      <body>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-bosque focus:px-5 focus:py-3 focus:text-marfil"
        >
          Saltar al contenido
        </a>
        <Header business={business} logo={logo} />
        <main id="contenido">{children}</main>
        <Footer />
        <WhatsAppButton />
        <PreviewBar />
      </body>
    </html>
  );
}
