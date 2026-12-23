import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GoalDashboard } from "./goal-dashboard";

export const metadata: Metadata = {
  title: "Painel da meta | Meta Financeira",
};

export default function GoalPage({ params }: PageProps<"/metas/[id]">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <Link
        href="/metas"
        className="text-sm font-medium text-muted hover:text-brand"
      >
        ← Todas as metas
      </Link>
      <Suspense
        fallback={<p className="mt-8 text-muted">Carregando o painel…</p>}
      >
        {params.then(({ id }) => (
          <GoalDashboard key={id} id={id} />
        ))}
      </Suspense>
    </main>
  );
}
