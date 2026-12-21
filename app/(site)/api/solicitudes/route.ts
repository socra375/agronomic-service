import config from "@payload-config";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getPayload } from "payload";
import { getBusiness } from "@/lib/data";
import { leadSchema } from "@/lib/lead-schema";

const MAX_PER_WINDOW = 5;
const WINDOW_MS = 10 * 60 * 1000;

/**
 * POST /api/solicitudes
 * Valida, limita por IP (5 cada 10 minutos), guarda la solicitud en `leads` y avisa por correo
 * con Resend si hay API key. De la IP solo se guarda un hash con sal: nunca en claro.
 */
export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return NextResponse.json({ ok: false, error: "Formato no admitido." }, { status: 415 });
  }
  const text = await request.text();
  if (text.length > 10_000) {
    return NextResponse.json({ ok: false, error: "Solicitud demasiado grande." }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }

  // Honeypot: se responde OK para no darle pistas al bot, pero no se procesa.
  if (body && typeof body === "object" && "website" in body && (body as { website?: unknown }).website) {
    return NextResponse.json({ ok: true });
  }

  // Filtro barato contra bots: tiempo medido en el cliente, sin comparar relojes.
  const elapsedMs = (body as { elapsedMs?: unknown } | null)?.elapsedMs;
  if (typeof elapsedMs === "number" && elapsedMs < 3000) {
    return NextResponse.json({ ok: true });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return NextResponse.json({ ok: false, error: "Revisa los campos marcados.", fieldErrors }, { status: 400 });
  }

  const { website: _honeypot, ...lead } = parsed.data;
  void _honeypot;

  // Vercel fija x-real-ip; el último valor de XFF lo añade el proxy, el primero lo puede falsificar el cliente.
  const ip = request.headers.get("x-real-ip")?.trim() || request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "desconocida";
  const ipHash = createHash("sha256").update(ip + process.env.PAYLOAD_SECRET).digest("hex");

  try {
    const payload = await getPayload({ config });
    const recent = await payload.count({
      collection: "leads",
      overrideAccess: true,
      where: { ipHash: { equals: ipHash }, createdAt: { greater_than: new Date(Date.now() - WINDOW_MS).toISOString() } },
    });
    if (recent.totalDocs >= MAX_PER_WINDOW) {
      return NextResponse.json({ ok: false, error: "Demasiadas solicitudes. Intenta de nuevo en unos minutos." }, { status: 429 });
    }
    await payload.create({
      collection: "leads",
      overrideAccess: true,
      data: {
        name: lead.name,
        phone: lead.phone,
        email: lead.email || undefined,
        service: lead.service,
        message: lead.message || undefined,
        source: lead.source || undefined,
        ipHash,
      },
    });
  } catch (err) {
    // Solo el tipo de error: el mensaje podría incluir datos personales.
    console.error("[solicitudes] No se pudo guardar la solicitud:", err instanceof Error ? err.name : "error");
    return NextResponse.json({ ok: false, error: "No pudimos guardar tu solicitud. Inténtalo de nuevo o llámanos." }, { status: 500 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info("[solicitudes] Nueva solicitud (sin RESEND_API_KEY, no se envió correo):", { servicio: lead.service, source: lead.source });
    return NextResponse.json({ ok: true });
  }

  const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const rows: [string, string][] = [
    ["Nombre", lead.name],
    ["Teléfono", lead.phone],
    ["Correo", lead.email || "—"],
    ["Servicio", lead.service],
    ["Mensaje", lead.message || "—"],
    ["Origen", lead.source || "Sitio web"],
  ];

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.LEADS_NOTIFY_FROM ?? "Agronomic Service <onboarding@resend.dev>",
        to: (process.env.LEADS_NOTIFY_TO ?? (await getBusiness()).email).split(",").map((s) => s.trim()),
        ...(lead.email ? { reply_to: lead.email } : {}),
        subject: `Nueva solicitud: ${lead.service} · ${lead.name}`,
        html: `<h2 style="font-family:Georgia,serif;color:#1F3A2B">Nueva solicitud desde el sitio web</h2>
<table cellpadding="8" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;color:#3F5448">
${rows.map(([k, v]) => `<tr><td style="font-weight:bold;border-bottom:1px solid #ECE6D4">${k}</td><td style="border-bottom:1px solid #ECE6D4">${escape(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}
</table>`,
      }),
    });
    if (!res.ok) console.error("[solicitudes] Resend respondió", res.status);
  } catch (err) {
    console.error("[solicitudes] Error al enviar el correo:", err instanceof Error ? err.name : "error");
  }
  // Ya está guardada: un fallo del aviso no debe hacer que el cliente reenvíe (duplicaría la solicitud).

  return NextResponse.json({ ok: true });
}
