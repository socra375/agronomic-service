import { MessageCircle, Phone } from "lucide-react";
import type { ServerProps } from "payload";
import { LiveStatusBadge } from "./LiveStatusBadge";
import { timeAgo, waNumber } from "./Dashboard";

// Etiquetas y color de cada estado: salen de las opciones de `status` en collections/Leads.ts.
const statuses: Record<string, string> = { nueva: "Nueva", atendida: "Atendida", descartada: "Descartada" };

export function StatusBadge({ status }: { status?: string | null }) {
  const key = status && statuses[status] ? status : "nueva";
  return <span className={`ag-badge ag-badge--${key}`}>{statuses[key]}</span>;
}

/** Botones Llamar y WhatsApp. Sin teléfono no muestra nada. */
export function ContactButtons({ phone, name }: { phone?: string | null; name?: string | null }) {
  const tel = phone?.replace(/[^\d+]/g, "");
  const wa = phone ? waNumber(phone) : "";
  if (!tel) return null;
  const who = name ? ` a ${name}` : "";
  return (
    <span className="ag-contact">
      <a className="ag-btn" href={`tel:${tel}`}>
        <Phone size={18} aria-hidden /> Llamar<span className="ag-sr">{who}</span>
      </a>
      {wa ? (
        <a className="ag-btn ag-btn--main" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={18} aria-hidden /> WhatsApp<span className="ag-sr">{who} (se abre en otra pestaña)</span>
        </a>
      ) : null}
    </span>
  );
}

type Cell = { cellData?: unknown; rowData?: { createdAt?: string; name?: string } };

/** Celda «Estado» de la lista: insignia de color y cuánto hace que llegó. */
export function StatusCell({ cellData, rowData }: Cell) {
  return (
    <span className="ag-statuscell">
      <StatusBadge status={typeof cellData === "string" ? cellData : null} />
      {rowData?.createdAt ? <span className="ag-muted">{timeAgo(rowData.createdAt)}</span> : null}
    </span>
  );
}

/** Celda «Teléfono» de la lista: el número y los botones para contactar. */
export function PhoneCell({ cellData, rowData }: Cell) {
  const phone = typeof cellData === "string" ? cellData : null;
  if (!phone) return <span className="ag-muted">—</span>;
  return (
    <span className="ag-phonecell">
      <span>{phone}</span>
      <ContactButtons phone={phone} name={rowData?.name} />
    </span>
  );
}

/**
 * Descripción de Solicitudes. En la lista, el texto de siempre; en la ficha, una barra con la
 * insignia, cuánto hace que llegó y los botones Llamar y WhatsApp. Lee con el usuario de la petición.
 */
export async function LeadDescription({ payload, user, id, description }: ServerProps & { id?: number | string; description?: unknown }) {
  const text = typeof description === "string" ? description : "";
  const lead = id && user ? await payload.findByID({ collection: "leads", id, user, overrideAccess: false, depth: 0 }).catch(() => null) : null;
  return (
    <div className="ag-desc">
      {text ? <p className="view-description">{text}</p> : null}
      {lead ? (
        <div className="ag-leadbar">
          <div className="ag-leadbar__info">
            <LiveStatusBadge initial={lead.status} />
            <span className="ag-muted">Llegó {timeAgo(lead.createdAt)}</span>
          </div>
          <ContactButtons phone={lead.phone} name={lead.name} />
        </div>
      ) : null}
    </div>
  );
}
