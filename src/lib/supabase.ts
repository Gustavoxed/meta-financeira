import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;
let pendingSession: Promise<string> | undefined;

function readConfig(): [url: string, key: string] {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Configure as variáveis do Supabase descritas em .env.example.");
  }
  return [url, key];
}

/** Conexão usada no navegador. O acesso aos dados é protegido por RLS no banco. */
export function getSupabase(): SupabaseClient {
  client ??= createClient(...readConfig());
  return client;
}

/** Conexão à parte, que não altera a sessão guardada no navegador. */
export function createTemporaryClient(): SupabaseClient {
  return createClient(...readConfig(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      storageKey: "meta-financeira:entrada",
    },
  });
}

async function openSession(): Promise<string> {
  const { auth } = getSupabase();

  const { data: current, error: currentError } = await auth.getSession();
  if (currentError) throw currentError;
  if (current.session) return current.session.user.id;

  const { data, error } = await auth.signInAnonymously();
  if (error) throw error;
  if (!data.user) throw new Error("Não foi possível iniciar a sessão.");
  return data.user.id;
}

/**
 * Retorna o id da pessoa, criando uma sessão anônima na primeira vez.
 * Chamadas simultâneas compartilham a mesma tentativa, para não criar duas sessões.
 */
export function ensureSession(): Promise<string> {
  pendingSession ??= openSession().finally(() => {
    pendingSession = undefined;
  });
  return pendingSession;
}
