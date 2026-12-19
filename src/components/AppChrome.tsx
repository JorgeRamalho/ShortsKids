"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mascot } from "./Mascot";
import { NavIcon, type NavIconId } from "./NavIcon";

const KIDS_LINKS: { href: string; label: string; icon: NavIconId }[] = [
  { href: "/", label: "Início", icon: "home" },
  { href: "/explorar", label: "Explorar", icon: "explore" },
  { href: "/curtidos", label: "Curti", icon: "heart" },
  { href: "/guardados", label: "Favoritos", icon: "star" },
  { href: "/pais", label: "Pais", icon: "lock" },
];

function linkActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavTab({
  href,
  label,
  icon,
  active,
  compact,
}: {
  href: string;
  label: string;
  icon: NavIconId;
  active: boolean;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`flex min-h-[4.25rem] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-center transition ${
          active ? "bg-sun text-ink shadow-[0_3px_0_#24304718]" : "text-muted"
        }`}
      >
        <NavIcon id={icon} active={active} className="h-6 w-6 shrink-0" />
        <span className="max-w-[4.5rem] text-[0.68rem] font-extrabold leading-tight tracking-tight sm:text-xs">
          {label}
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold ${
        active ? "bg-ink text-white" : "bg-white/80 text-ink"
      }`}
    >
      <NavIcon id={icon} active={active} className="h-4 w-4 shrink-0" />
      {label}
    </Link>
  );
}

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const parentArea =
    pathname.startsWith("/pais") ||
    pathname.startsWith("/como-funciona") ||
    pathname.startsWith("/privacidade");

  const desktopLinks = parentArea
    ? [
        { href: "/pais", label: "Painel", icon: "lock" as const },
        { href: "/como-funciona", label: "Como funciona", icon: "explore" as const },
        { href: "/privacidade", label: "Privacidade", icon: "lock" as const },
        { href: "/", label: "Voltar ao feed", icon: "home" as const },
      ]
    : KIDS_LINKS;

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
          {desktopLinks.map((link) => (
            <NavTab
              key={link.href}
              href={link.href}
              label={link.label}
              icon={link.icon}
              active={linkActive(pathname, link.href)}
            />
          ))}
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-black/5 bg-white/92 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden"
        aria-label="Menu principal"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-stretch gap-0.5 sm:max-w-6xl sm:gap-1">
          {KIDS_LINKS.map((link) => (
            <NavTab
              key={link.href}
              href={link.href}
              label={link.label}
              icon={link.icon}
              active={linkActive(pathname, link.href)}
              compact
            />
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