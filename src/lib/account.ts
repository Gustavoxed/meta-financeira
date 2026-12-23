import { useEffect, useState } from "react";
import type { Credentials } from "./account-form.ts";
import { createTemporaryClient, getSupabase } from "./supabase.ts";

export type Account =
  | { status: "loading" }
  /**
   * Sem conta. A sessão existe para quem cadastrou metas quando o site ainda
   * não exigia conta: essa pessoa mantém o acesso a elas.
   */
  | { status: "guest"; hasSession: boolean }
  | { status: "member"; id: string; email: string };

/** Acompanha quem está usando o site, inclusive ao entrar ou sair. */
export function useAccount(): Account {
  const [account, setAccount] = useState<Account>({ status: "loading" });

  useEffect(() => {
    const { data } = getSupabase().auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      setAccount(
        user && !user.is_anonymous
          ? { status: "member", id: user.id, email: user.email ?? "" }
          : { status: "guest", hasSession: user !== undefined },
      );
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return account;
}

async function hasAnonymousSession(): Promise<boolean> {
  const { data, error } = await getSupabase().auth.getSession();
  if (error) throw error;
  return data.session?.user.is_anonymous === true;
}

/**
 * Cria a conta. Quem já cadastrou metas neste navegador continua com elas,
 * porque a sessão anônima é que se transforma em conta.
 */
export async function signUp(credentials: Credentials): Promise<void> {
  const { auth } = getSupabase();

  if (await hasAnonymousSession()) {
    const { data, error } = await auth.updateUser(credentials);
    if (error) throw error;
    if (!data.user.email) throw new Error("O e-mail precisa ser confirmado.");
    // A credencial em uso ainda diz "sem conta" até ser renovada.
    await auth.refreshSession();
    return;
  }

  const { data, error } = await auth.signUp(credentials);
  if (error) throw error;
  if (!data.session) throw new Error("O e-mail precisa ser confirmado.");
}

/**
 * Entra em uma conta existente e leva junto as metas cadastradas sem conta.
 * Usa uma conexão à parte até a transferência terminar: se algo falhar, a
 * sessão atual e as metas dela continuam no navegador.
 */
export async function signIn(credentials: Credentials): Promise<void> {
  const supabase = getSupabase();

  let token: string | undefined;
  if (await hasAnonymousSession()) {
    const { data, error } = await supabase.rpc("start_goal_transfer");
    if (error) throw error;
    token = data as string;
  }

  const temporary = createTemporaryClient();
  const { data, error } = await temporary.auth.signInWithPassword(credentials);
  if (error) throw error;

  if (token) {
    const { error: transferError } = await temporary.rpc(
      "finish_goal_transfer",
      { transfer_token: token },
    );
    if (transferError) throw transferError;
  }

  const { error: sessionError } = await supabase.auth.setSession(data.session);
  if (sessionError) throw sessionError;
}

/** Sai da conta somente neste navegador. */
export async function signOut(): Promise<void> {
  const { error } = await getSupabase().auth.signOut({ scope: "local" });
  if (error) throw error;
}

/** Serve só para mostrar o link: quem protege os resultados é o banco. */
export async function isAdmin(): Promise<boolean> {
  const { data, error } = await getSupabase().rpc("is_admin");
  return !error && data === true;
}
