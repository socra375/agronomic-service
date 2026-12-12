import type { Metadata } from "next";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/nunito-sans/latin-400.css";
import "@fontsource/nunito-sans/latin-600.css";
import "@fontsource/nunito-sans/latin-700.css";
import "./(site)/globals.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getBusiness, getSettings } from "@/lib/data";
import NotFound from "./(site)/not-found";

export const metadata: Metadata = { title: "Página no encontrada" };

// Sin root layout, Next renderiza esta página para cualquier URL desconocida: necesita su propio <html>.
export default async function GlobalNotFound() {
  const [business, { logo }] = await Promise.all([getBusiness(), getSettings()]);
  return (
    <html lang="es-DO">
      <body>
        <Header business={business} logo={logo} />
        <main id="contenido">
          <NotFound />
        </main>
        <Footer />
      </body>
    </html>
  );
}
