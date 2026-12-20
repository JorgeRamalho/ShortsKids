"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { onHomeIconClick } from "@/lib/navigateHome";
import { BackToTop } from "./BackToTop";
import { Mascot } from "./Mascot";
import { NavIcon, type NavIconId } from "./NavIcon";

const KIDS_LINKS: { href: string; label: string; icon: NavIconId }[] = [
  { href: "/", label: "Início", icon: "home" },
  { href: "/explorar", label: "Explorar", icon: "explore" },
  { href: "/curtidos", label: "Curti", icon: "heart" },
  { href: "/guardados", label: "Favoritos", icon: "star" },
  { href: "/pais", label: "Pais", icon: "lock" },
];

function firstNameFromFullName(fullName: string) {
  const trimmed = fullName.trim();
  if (!trimmed) return null;
  return trimmed.split(/\s+/)[0] ?? null;
}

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
  isAlreadyHome,
}: {
  href: string;
  label: string;
  icon: NavIconId;
  active: boolean;
  compact?: boolean;
  isAlreadyHome: boolean;
}) {
  const homeRefresh =
    href === "/" ? (e: React.MouseEvent<HTMLAnchorElement>) => onHomeIconClick(e, !!isAlreadyHome) : undefined;

  if (compact) {
    return (
      <Link
        href={href}
        onClick={homeRefresh}
        aria-current={active ? "page" : undefined}
        className="nav-link-compact"
      >
        <span className="flex h-7 w-7 items-center justify-center">
          <NavIcon id={icon} active={active} className="h-6 w-6" />
        </span>
        <span className="w-full truncate text-[0.68rem] font-extrabold leading-none tracking-tight sm:text-xs">
          {label}
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      onClick={homeRefresh}
      aria-current={active ? "page" : undefined}
      className="nav-link"
    >
      <NavIcon id={icon} active={active} className="h-4 w-4 shrink-0" />
      {label}
    </Link>
  );
}

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const watchPage = pathname.startsWith("/assistir");
  const parentArea =
    pathname.startsWith("/pais") ||
    pathname.startsWith("/como-funciona") ||
    pathname.startsWith("/privacidade");

  const [parentNavLabel, setParentNavLabel] = useState("Pais");

  useEffect(() => {
    if (parentArea) return;
    let cancelled = false;
    fetch("/api/parent")
      .then((res) => res.json())
      .then((data: { unlocked?: boolean; account?: { fullName?: string } }) => {
        if (cancelled) return;
        if (data.unlocked && data.account?.fullName) {
          const first = firstNameFromFullName(data.account.fullName);
          setParentNavLabel(first ?? "Pais");
        } else {
          setParentNavLabel("Pais");
        }
      })
      .catch(() => {
        if (!cancelled) setParentNavLabel("Pais");
      });
    return () => {
      cancelled = true;
    };
  }, [pathname, parentArea]);

  const kidsLinks = useMemo(
    () =>
      KIDS_LINKS.map((link) =>
        link.href === "/pais" ? { ...link, label: parentNavLabel } : link,
      ),
    [parentNavLabel],
  );

  const desktopLinks = parentArea
    ? [
        { href: "/pais", label: "Login", icon: "user" as const },
        { href: "/como-funciona", label: "Como funciona", icon: "pc" as const },
        { href: "/privacidade", label: "Privacidade", icon: "lock" as const },
        { href: "/", label: "Voltar", icon: "home" as const },
      ]
    : kidsLinks;

  return (
    <div
      className={`relative mx-auto flex w-full flex-col ${
        watchPage
          ? "assistir-shell shorts-immersive h-dvh max-h-dvh min-h-0 max-w-none overflow-hidden px-0 pb-0 pt-0"
          : "min-h-screen max-w-6xl px-4 pb-[max(5.75rem,env(safe-area-inset-bottom)+4.5rem)] pt-4 sm:px-6 md:pb-8"
      }`}
    >
      {!watchPage ? (
        <a href="#main-content" className="skip-link">
          Ir para o conteúdo
        </a>
      ) : null}
      {!watchPage ? (
      <header className="mb-6 flex shrink-0 items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3">
          <Mascot size={58} />
          <div>
            <p className="display text-2xl leading-none text-ink">ShortsKids</p>
            <p className="text-sm text-muted">Shorts escolhidos com cuidado</p>
          </div>
        </Link>
        <nav className="hidden flex-wrap items-center justify-end gap-2 md:flex">
          {desktopLinks.map((link) => (
            <NavTab
              key={link.href}
              href={link.href}
              label={link.label}
              icon={link.icon}
              active={linkActive(pathname, link.href)}
              isAlreadyHome={pathname === "/"}
            />
          ))}
        </nav>
      </header>
      ) : null}
      <main
        id="main-content"
        tabIndex={-1}
        className={watchPage ? "flex min-h-0 flex-1 flex-col overflow-hidden" : "flex-1 outline-none"}
      >
        {children}
      </main>
      {!watchPage ? (
      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-black/5 bg-white/95 px-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur md:hidden"
        aria-label="Menu principal"
      >
        <div className="mx-auto flex w-full max-w-lg items-stretch justify-between gap-0 sm:max-w-6xl sm:gap-1">
          {kidsLinks.map((link) => (
            <NavTab
              key={link.href}
              href={link.href}
              label={link.label}
              icon={link.icon}
              active={linkActive(pathname, link.href)}
              isAlreadyHome={pathname === "/"}
              compact
            />
          ))}
        </div>
      </nav>
      ) : null}
      {!watchPage ? <BackToTop /> : null}
      {!watchPage ? (
      <footer className="mt-6 hidden pb-4 text-center text-xs text-muted md:block">
        Os vídeos tocam pelo player oficial do YouTube. ShortsKids não hospeda os arquivos.{" "}
        <a className="underline" href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">
          Termos do YouTube
        </a>
      </footer>
      ) : null}
    </div>
  );
}