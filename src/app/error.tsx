"use client";

import { useEffect } from "react";

type ErrorPageProps = { error: unknown; retry: () => void };

/** Tela para falhas inesperadas, no lugar do aviso em inglês do Next.js. */
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight">
        Algo deu errado
      </h1>
      <p className="mt-2 text-muted">
        Não foi possível mostrar esta página. Suas metas continuam salvas.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="btn mt-6 rounded-md bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark"
      >
        Tentar de novo
      </button>
    </main>
  );
}
