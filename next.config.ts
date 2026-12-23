import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const requiredEnv = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
];

export default function config(phase: string): NextConfig {
  // Interrompe a publicação se faltar uma chave, em vez de publicar um site quebrado.
  if (phase === PHASE_PRODUCTION_BUILD) {
    const missing = requiredEnv.filter((name) => !process.env[name]);
    if (missing.length > 0) {
      throw new Error(`Variáveis de ambiente ausentes: ${missing.join(", ")}`);
    }
  }
  return nextConfig;
}
