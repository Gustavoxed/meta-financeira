"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAccount } from "@/lib/account";

/** Botão de começar: leva ao cadastro ou, para quem já entrou, às metas. */
export function StartLink({ children }: { children: ReactNode }) {
  const account = useAccount();
  return (
    <Link
      href={account.status === "member" ? "/metas" : "/criar-conta"}
      className="btn mt-8 inline-block rounded-md bg-brand px-6 py-3.5 font-semibold text-white hover:bg-brand-dark"
    >
      {children}
    </Link>
  );
}
