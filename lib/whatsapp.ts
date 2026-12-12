// Con número vacío queda wa.me/?text=…, que abre el selector de contacto (intencional).
export function waLink(number: string, text: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
