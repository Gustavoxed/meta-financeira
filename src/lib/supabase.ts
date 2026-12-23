import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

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
