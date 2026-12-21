"use client";

import { Link } from "@payloadcms/ui";
import { usePathname } from "next/navigation";
import { Building2, FolderOpen, House, Images, Inbox, MapPin, PencilLine, Settings, Sprout, type LucideIcon } from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon | string; badge?: number; children?: { label: string; href: string }[]; match?: string[] };

// Los iconos viajan como nombre (los componentes no cruzan de servidor a cliente).
const icons: Record<string, LucideIcon> = { inicio: House, editor: PencilLine, propiedades: Building2, servicios: Sprout, galeria: Images, zonas: MapPin, solicitudes: Inbox, archivos: FolderOpen, config: Settings };

/** Enlaces del menú con el activo resaltado. */
export function NavLinks({ items }: { items: NavItem[] }) {
  const path = usePathname();
  const isActive = (href: string, exact = false) => (exact ? path === href : path === href || path.startsWith(`${href}/`));
  return (
    <ul className="ag-nav__list">
      {items.map((it, i) => {
        const Icon = typeof it.icon === "string" ? icons[it.icon] : it.icon;
        const exact = i === 0; // «Inicio» solo en /admin exacto
        const active = isActive(it.href, exact) || Boolean(it.match?.some((m) => isActive(m))) || Boolean(it.children?.some((c) => isActive(c.href)));
        return (
          <li key={it.href}>
            <Link href={it.href} prefetch={false} className="ag-nav__link" aria-current={active ? "page" : undefined} data-active={active || undefined}>
              <Icon size={20} aria-hidden />
              <span className="ag-nav__label">{it.label}</span>
              {it.badge ? <span className="ag-nav__badge" aria-label={`${it.badge} nuevas`}>{it.badge}</span> : null}
            </Link>
            {it.children && active ? (
              <ul className="ag-nav__sub">
                {it.children.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} prefetch={false} className="ag-nav__sublink" aria-current={isActive(c.href) ? "page" : undefined} data-active={isActive(c.href) || undefined}>
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
