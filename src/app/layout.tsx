import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { AppChrome } from "@/components/AppChrome";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
});

export const metadata: Metadata = {
  title: "ShortsKids — Shorts com curadoria para crianças",
  description:
    "Plataforma de curadoria de YouTube Shorts com conteúdo educativo, lúdico e seguro para o público infantil.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${nunito.variable} ${fredoka.variable} h-full`}>
      <body className="min-h-full">
        <AppChrome>{children}</AppChrome>
      </body>
    </html>
  );
}
