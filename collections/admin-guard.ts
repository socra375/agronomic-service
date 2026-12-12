import { APIError } from "payload";

type Args = { operation: string; data?: { email?: unknown }; req: { user?: unknown } };

/**
 * El registro del primer usuario (`/api/cms/users/first-register`) es público hasta que existe
 * un usuario: sin este control, cualquiera que llegue antes podría quedarse con el panel.
 */
export function assertFirstUserAllowed({ operation, data, req }: Args) {
  if (operation !== "create" || req.user) return;
  const allowed = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const email = typeof data?.email === "string" ? data.email.trim().toLowerCase() : "";
  if (!allowed || email !== allowed) throw new APIError("Solo el correo autorizado puede crear la primera cuenta.", 403);
}
