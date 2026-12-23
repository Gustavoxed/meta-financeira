"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { isAdmin, signOut, useAccount } from "@/lib/account";

const LINK = "font-medium transition-colors hover:text-accent";

/** Links do cabeçalho que dependem de quem está usando o site. */
export function AccountNav() {
  const account = useAccount();
  const [adminId, setAdminId] = useState<string>();
  const id = account.status === "member" ? account.id : undefined;

  useEffect(() => {
    if (!id) return;
    let active = true;
    isAdmin().then((admin) => active && admin && setAdminId(id));
    return () => {
      active = false;
    };
  }, [id]);

  const goalsLink = (
    <Link href="/metas" className={LINK}>
      Minhas metas
    </Link>
  );

  if (account.status !== "member") {
    return (
      <>
        {/* Quem cadastrou uma meta sem conta precisa conseguir voltar a ela. */}
        {account.status === "guest" && account.hasSession && goalsLink}
        <Link
          href="/entrar"
          className={`${LINK} ${account.status === "loading" ? "invisible" : ""}`}
        >
          Entrar
        </Link>
      </>
    );
  }

  return (
    <>
      {goalsLink}
      {adminId === id && (
        <Link href="/resultados" className={LINK}>
          Resultados
        </Link>
      )}
      <button
        type="button"
        title={account.email}
        onClick={async () => {
          await signOut();
          // Recarrega tudo, para nenhuma meta da conta continuar na memória.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign("/");
        }}
        className={LINK}
      >
        Sair
      </button>
    </>
  );
}
