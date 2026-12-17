import localFont from "next/font/local";

// Mismos archivos de @fontsource (autoalojados), pero con next/font: precarga las fuentes y usa una
// fuente de respaldo con las mismas métricas, así el texto no salta de tamaño al cargarlas.

export const serif = localFont({
  src: [
    { path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2", weight: "500", style: "italic" },
    { path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-cormorant",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const sans = localFont({
  src: [
    { path: "../../node_modules/@fontsource/nunito-sans/files/nunito-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/nunito-sans/files/nunito-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../node_modules/@fontsource/nunito-sans/files/nunito-sans-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-nunito",
  display: "swap",
  adjustFontFallback: "Arial",
});
