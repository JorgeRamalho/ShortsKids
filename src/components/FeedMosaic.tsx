import type { ReactNode } from "react";

/** Grade do feed: 1 card por “tela” no celular; mais colunas a partir de md. */
export function FeedMosaic({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`feed-mosaic grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-4 lg:grid-cols-3 xl:grid-cols-4 ${className}`}
    >
      {children}
    </section>
  );
}