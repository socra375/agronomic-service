import config from "@payload-config";
import { draftMode, headers } from "next/headers";
import { NextResponse } from "next/server";
import { getPayload } from "payload";
import { safePreviewPath } from "@/lib/preview";

/**
 * GET /api/preview?path=/propiedades/mi-casa
 * Activa el modo borrador solo para quien tiene sesión en el panel y lo lleva a la página.
 */
export async function GET(request: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!user) return NextResponse.json({ error: "Inicia sesión en el panel para ver la vista previa." }, { status: 401 });

  const path = safePreviewPath(new URL(request.url).searchParams.get("path"));
  if (!path) return NextResponse.json({ error: "Dirección no válida." }, { status: 400 });

  (await draftMode()).enable();
  return NextResponse.redirect(new URL(path, request.url));
}
