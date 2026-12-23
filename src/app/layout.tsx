import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import Link from "next/link";
import { AccountNav } from "@/components/account-nav";
import { ClickEffect } from "@/components/click-effect";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const title = "Meta Financeira";
const description =
  "Descubra quanto guardar por mês para alcançar seu objetivo e acompanhe seu progresso.";

export const metadata: Metadata = {
  title,
  description,
  // Texto que aparece ao compartilhar o link em redes sociais e mensagens.
  openGraph: { title, description, type: "website", locale: "pt_BR" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ClickEffect />
        <header className="bg-ink text-white">
          <nav
            aria-label="Principal"
            className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-6 py-4"
          >
            <Link href="/" className="font-display text-lg font-bold">
              Meta Financeira
            </Link>
            <div className="flex items-center gap-5">
              <Link
                href="/metas"
                className="font-medium transition-colors hover:text-accent"
              >
                Minhas metas
              </Link>
              <AccountNav />
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
