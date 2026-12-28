"use client";

import { useEffect } from "react";

/**
 * Respaldo del efecto `.reveal` en navegadores sin `animation-timeline: view()`
 * (Safari < 26, Firefox). Si el CSS ya lo soporta, o se pidió reducir movimiento, no hace nada.
 */
export function RevealObserver() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (CSS.supports("animation-timeline: view()")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );

    const watch = (el: Element) => {
      if (el.classList.contains("is-visible")) return;
      // Lo que ya está en pantalla se muestra sin ocultarlo antes
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-visible");
      else io.observe(el);
    };
    const scan = (node: ParentNode) => node.querySelectorAll(".reveal").forEach(watch);

    scan(document);
    root.classList.add("reveal-js");

    // Elementos añadidos después (cambio de pestaña en la galería, navegación)
    const mo = new MutationObserver((muts) => {
      for (const m of muts)
        m.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (n.classList.contains("reveal")) watch(n);
          scan(n);
        });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      root.classList.remove("reveal-js");
    };
  }, []);

  return null;
}
