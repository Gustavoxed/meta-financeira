"use client";

import Link from "next/link";
import { useAccount } from "@/lib/account";

/** Convite para quem já tem metas, mas ainda não tem conta. */
export function AccountInvite() {
  const account = useAccount();
  if (account.status !== "guest") return null;

  return (
    <aside
      aria-label="Guardar suas metas"
      className="mt-8 flex animate-enter flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-lg bg-ink p-5 text-white"
    >
      <div>
        <p className="font-semibold">Crie sua conta para não perder suas metas</p>
        <p className="mt-1 text-sm text-on-ink">
          Por enquanto, elas só existem neste navegador.
        </p>
      </div>
      <Link
        href="/criar-conta"
        className="btn rounded-md bg-brand px-5 py-2.5 font-semibold hover:bg-brand-dark"
      >
        Criar conta
      </Link>
    </aside>
  );
}
