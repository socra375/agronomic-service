"use client";

import { Button, ButtonLink } from "@/components/ui/Button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="flex min-h-[80svh] items-center pb-20 pt-36">
      <div className="container-site text-center">
        <p className="eyebrow justify-center">Error</p>
        <h1 className="mx-auto mt-5 max-w-2xl text-5xl sm:text-7xl">Algo salió mal</h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-gris">
          Ocurrió un problema inesperado. Inténtalo de nuevo o vuelve al inicio.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button variant="forest" size="lg" onClick={reset}>
            Intentar de nuevo
          </Button>
          <ButtonLink href="/" variant="outline" size="lg">
            Volver al inicio
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
