import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página não encontrada | Meta Financeira",
};

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight">
        Página não encontrada
      </h1>
      <p className="mt-2 text-muted">
        O endereço pode estar errado ou a página não existe mais.
      </p>
      <Link
        href="/"
        className="btn mt-6 inline-block rounded-md bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark"
      >
        Voltar ao início
      </Link>
    </main>
  );
}
