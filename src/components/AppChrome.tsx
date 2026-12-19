"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mascot } from "./Mascot";

const KIDS_LINKS = [
  { href: "/", label: "Início" },
  { href: "/explorar", label: "Explorar" },
  { href: "/guardados", label: "Guardados" },
  { href: "/pais", label: "Pais" },
];

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const parentArea = pathname.startsWith("/pais") || pathname.startsWith("/como-funciona") || pathname.startsWith("/privacidade");

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-32 pt-4 sm:px-6">
      <header className="mb-6 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3">
          <Mascot size={58} />
          <div>
            <p className="display text-2xl leading-none text-ink">ShortsKids</p>
            <p className="text-sm text-muted">Shorts escolhidos com cuidado</p>
          </div>
        </Link>
        <nav className="hidden items-center gap-2 md:flex">
          {(parentArea
            ? [
                { href: "/pais", label: "Painel" },
                { href: "/como-funciona", label: "Como funciona" },
                { href: "/privacidade", label: "Privacidade" },
                { href: "/", label: "Voltar ao feed" },
              ]
            : KIDS_LINKS
          ).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-2 text-sm font-bold ${
                pathname === link.href ? "bg-ink text-white" : "bg-white/80 text-ink"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-black/5 bg-white/90 px-3 py-2 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-6xl grid-cols-4 gap-2">
          {KIDS_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-2xl px-2 py-3 text-center text-sm font-extrabold ${
                pathname === link.href ? "bg-sun text-ink" : "text-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
      <footer className="mt-10 hidden pb-4 text-center text-xs text-muted md:block">
        Os vídeos tocam pelo player oficial do YouTube. ShortsKids não hospeda os arquivos.{" "}
        <a className="underline" href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">
          Termos do YouTube
        </a>
      </footer>
    </div>
  );
}
